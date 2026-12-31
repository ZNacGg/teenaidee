import { ApiError, json, parseBody, requireUser, withErrors } from "@/lib/api";
import { joinCodeLookupKey, verifyJoinCode } from "@/lib/join-code";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { joinGroupSchema } from "@/lib/validation";

export const POST = withErrors(async (req) => {
  const user = await requireUser();
  if (!checkRateLimit(`join:${user.id}`, 10, 10 * 60_000)) {
    throw new ApiError(429, "ลองรหัสผิดบ่อยเกินไป กรุณารอประมาณ 10 นาทีแล้วลองใหม่");
  }
  const body = await parseBody(req, joinGroupSchema);

  let matchedId: string | null = null;

  if (body.groupId) {
    // กรณีเปิดจากลิงก์เชิญโดยตรง
    const group = await prisma.group.findUnique({
      where: { id: body.groupId },
      select: { id: true, joinCodeHash: true },
    });
    if (!group) throw new ApiError(404, "ไม่พบกลุ่มนี้");
    if (await verifyJoinCode(body.joinCode, group.joinCodeHash)) {
      matchedId = group.id;
    }
  } else {
    // เข้าร่วมด้วยรหัสอย่างเดียว
    const lookup = joinCodeLookupKey(body.joinCode);
    const group = await prisma.group.findUnique({
      where: { joinCodeLookup: lookup },
      select: { id: true, joinCodeHash: true },
    });
    if (group && (await verifyJoinCode(body.joinCode, group.joinCodeHash))) {
      matchedId = group.id;
    } else {
      // fallback สำหรับกลุ่มเก่าที่ยังไม่มี joinCodeLookup
      const legacy = await prisma.group.findMany({
        where: { joinCodeLookup: null },
        select: { id: true, joinCodeHash: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      });
      for (const g of legacy) {
        if (await verifyJoinCode(body.joinCode, g.joinCodeHash)) {
          matchedId = g.id;
          break;
        }
      }
    }
  }

  if (!matchedId) throw new ApiError(403, "รหัสเข้าร่วมไม่ถูกต้องหรือไม่พบกลุ่มนี้");

  const existing = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId: matchedId, userId: user.id } },
  });
  if (existing) return json({ groupId: matchedId, alreadyMember: true });

  await prisma.groupMember.create({ data: { groupId: matchedId, userId: user.id, role: "MEMBER" } });
  return json({ groupId: matchedId, alreadyMember: false }, 201);
});
