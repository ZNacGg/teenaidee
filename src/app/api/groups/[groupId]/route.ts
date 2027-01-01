import { Prisma } from "@prisma/client";
import { ApiError, json, parseBody, requireMembership, requireUser, withErrors } from "@/lib/api";
import { dateKeyToUTC, toDateKey } from "@/lib/dates";
import { getGroupDetail } from "@/lib/group-data";
import { hashJoinCode, normalizeJoinCode } from "@/lib/join-code";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/session";
import { updateGroupSchema, validateDateRange } from "@/lib/validation";

type Ctx = { params: Promise<{ groupId: string }> };

export const GET = withErrors<Ctx>(async (_req, { params }) => {
  const { groupId } = await params;
  const userId = await getSessionUserId();
  if (!userId) throw new ApiError(401, "กรุณาเข้าสู่ระบบก่อน");
  const group = await getGroupDetail(groupId, userId);
  if (!group) {
    const exists = await prisma.group.count({ where: { id: groupId } });
    if (!exists) throw new ApiError(404, "ไม่พบกลุ่มนี้");
    throw new ApiError(403, "คุณไม่ได้เป็นสมาชิกของกลุ่มนี้");
  }
  return json({ group });
});

/** แก้ไขรายละเอียดกลุ่ม / ล็อกวันนัด — เฉพาะ LEADER */
export const PATCH = withErrors<Ctx>(async (req, { params }) => {
  const { groupId } = await params;
  const user = await requireUser();
  const { group } = await requireMembership(groupId, user.id, { requireLeader: true });
  const body = await parseBody(req, updateGroupSchema);

  const start = body.dateRangeStart ?? toDateKey(group.dateRangeStart);
  const end = body.dateRangeEnd ?? toDateKey(group.dateRangeEnd);
  const rangeChanged = body.dateRangeStart !== undefined || body.dateRangeEnd !== undefined;
  if (rangeChanged) {
    const err = validateDateRange(start, end);
    if (err) throw new ApiError(400, err);
  }

  const data: Prisma.GroupUpdateInput = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.description !== undefined) data.description = body.description || null;
  if (rangeChanged) {
    data.dateRangeStart = dateKeyToUTC(start);
    data.dateRangeEnd = dateKeyToUTC(end);
  }
  if (body.joinCode !== undefined) {
    const { joinCodeHash, joinCodeLookup } = await hashJoinCode(body.joinCode);
    data.joinCode = normalizeJoinCode(body.joinCode);
    data.joinCodeHash = joinCodeHash;
    data.joinCodeLookup = joinCodeLookup;
  }
  if (body.isLocked !== undefined) data.isLocked = body.isLocked;

  if (body.confirmedDate !== undefined) {
    if (body.confirmedDate !== null && (body.confirmedDate < start || body.confirmedDate > end)) {
      throw new ApiError(400, "วันนัดต้องอยู่ในช่วงวันที่ของกลุ่ม");
    }
    data.confirmedDate = body.confirmedDate ? dateKeyToUTC(body.confirmedDate) : null;
  } else if (rangeChanged && group.confirmedDate) {
    // ถ้าวันนัดเดิมหลุดออกจากช่วงใหม่ ให้ยกเลิกวันนัด
    const confirmed = toDateKey(group.confirmedDate);
    if (confirmed < start || confirmed > end) data.confirmedDate = null;
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.group.update({ where: { id: groupId }, data });
      if (rangeChanged) {
        // ลบข้อมูลวันว่างที่อยู่นอกช่วงวันที่ใหม่
        await tx.availability.deleteMany({
          where: {
            groupId,
            OR: [{ targetDate: { lt: dateKeyToUTC(start) } }, { targetDate: { gt: dateKeyToUTC(end) } }],
          },
        });
      }
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ApiError(409, "รหัสเข้าร่วมนี้ถูกใช้โดยกลุ่มอื่นแล้ว กรุณาเปลี่ยนรหัสใหม่");
    }
    throw err;
  }

  const updated = await getGroupDetail(groupId, user.id);
  return json({ group: updated });
});

/** ลบกลุ่ม — เฉพาะ LEADER (GroupMember และ Availability ถูกลบแบบ cascade) */
export const DELETE = withErrors<Ctx>(async (_req, { params }) => {
  const { groupId } = await params;
  const user = await requireUser();
  await requireMembership(groupId, user.id, { requireLeader: true });
  await prisma.group.delete({ where: { id: groupId } });
  return json({ ok: true });
});
