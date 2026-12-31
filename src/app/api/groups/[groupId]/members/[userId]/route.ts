import { ApiError, json, requireMembership, requireUser, withErrors } from "@/lib/api";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ groupId: string; userId: string }> };

/**
 * ลบสมาชิกออกจากกลุ่ม
 * - LEADER ลบสมาชิกคนอื่นได้ (ลบตัวเองไม่ได้)
 * - MEMBER ใช้ endpoint นี้กับ userId ของตัวเองเพื่อ "ออกจากกลุ่ม" ได้
 */
export const DELETE = withErrors<Ctx>(async (_req, { params }) => {
  const { groupId, userId } = await params;
  const user = await requireUser();
  const me = await requireMembership(groupId, user.id);
  const isSelf = userId === user.id;

  if (!isSelf && me.role !== "LEADER") {
    throw new ApiError(403, "เฉพาะหัวหน้ากลุ่มเท่านั้นที่ลบสมาชิกได้");
  }
  if (isSelf && me.role === "LEADER") {
    throw new ApiError(400, "หัวหน้ากลุ่มไม่สามารถออกจากกลุ่มของตัวเองได้");
  }

  const target = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  });
  if (!target) throw new ApiError(404, "ไม่พบสมาชิกคนนี้ในกลุ่ม");
  if (target.role === "LEADER") throw new ApiError(400, "ไม่สามารถลบหัวหน้ากลุ่มได้");

  await prisma.$transaction([
    prisma.availability.deleteMany({ where: { groupId, userId } }),
    prisma.groupMember.delete({ where: { id: target.id } }),
  ]);

  return json({ ok: true });
});
