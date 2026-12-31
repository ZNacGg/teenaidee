import { ApiError, json, parseBody, requireMembership, requireUser, withErrors } from "@/lib/api";
import { dateKeyToUTC, toDateKey } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { availabilitySchema } from "@/lib/validation";

type Ctx = { params: Promise<{ groupId: string }> };

/**
 * เพิ่ม/อัปเดต/ลบ สถานะวันว่างของผู้ใช้ปัจจุบัน
 * body: { entries: [{ date: "YYYY-MM-DD", status: "AVAILABLE" | "MAYBE" | "UNAVAILABLE" | null, note?: string | null }] }
 * - status = null → ลบข้อมูลวันนั้น (เคลียร์ค่า)
 * - note ไม่ส่งมา (undefined) → คงหมายเหตุเดิมไว้
 */
export const PUT = withErrors<Ctx>(async (req, { params }) => {
  const { groupId } = await params;
  const user = await requireUser();
  const { group } = await requireMembership(groupId, user.id);
  if (group.isLocked) throw new ApiError(409, "กลุ่มนี้ปิดรับโหวตแล้ว");

  const { entries } = await parseBody(req, availabilitySchema);
  const start = toDateKey(group.dateRangeStart);
  const end = toDateKey(group.dateRangeEnd);

  // ใช้ entry สุดท้ายของแต่ละวัน
  const byDate = new Map(entries.map((e) => [e.date, e]));
  for (const date of byDate.keys()) {
    if (date < start || date > end) throw new ApiError(400, "มีวันที่อยู่นอกช่วงที่เปิดให้เลือก");
  }

  await prisma.$transaction(
    [...byDate.values()].map((e) => {
      const where = {
        groupId_userId_targetDate: { groupId, userId: user.id, targetDate: dateKeyToUTC(e.date) },
      };
      if (e.status === null) {
        return prisma.availability.deleteMany({
          where: { groupId, userId: user.id, targetDate: dateKeyToUTC(e.date) },
        });
      }
      const note = e.note === undefined ? undefined : e.note || null;
      return prisma.availability.upsert({
        where,
        create: {
          groupId,
          userId: user.id,
          targetDate: dateKeyToUTC(e.date),
          status: e.status,
          note: note ?? null,
        },
        update: { status: e.status, ...(note !== undefined ? { note } : {}) },
      });
    }),
  );

  const mine = await prisma.availability.findMany({
    where: { groupId, userId: user.id },
    orderBy: { targetDate: "asc" },
  });

  return json({
    availabilities: mine.map((a) => ({
      userId: a.userId,
      date: toDateKey(a.targetDate),
      status: a.status,
      note: a.note,
    })),
  });
});
