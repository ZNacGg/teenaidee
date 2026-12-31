import bcrypt from "bcryptjs";
import { ApiError, json, parseBody, requireUser, withErrors } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { joinGroupSchema } from "@/lib/validation";

export const POST = withErrors(async (req) => {
  const user = await requireUser();
  if (!checkRateLimit(`join:${user.id}`, 10, 10 * 60_000)) {
    throw new ApiError(429, "ลองรหัสผิดบ่อยเกินไป กรุณารอประมาณ 10 นาทีแล้วลองใหม่");
  }
  const body = await parseBody(req, joinGroupSchema);

  // หา candidate groups: ระบุ groupId ตรง ๆ หรือค้นจากชื่อ (ชื่อกลุ่มซ้ำกันได้ → ตรวจรหัสทีละกลุ่ม)
  const candidates = body.groupId
    ? await prisma.group.findMany({ where: { id: body.groupId }, select: { id: true, joinCodeHash: true } })
    : await prisma.group.findMany({
        where: { name: body.groupName },
        select: { id: true, joinCodeHash: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      });

  if (candidates.length === 0) throw new ApiError(404, "ไม่พบกลุ่มนี้ กรุณาตรวจสอบชื่อกลุ่มอีกครั้ง");

  let matchedId: string | null = null;
  for (const g of candidates) {
    if (await bcrypt.compare(body.joinCode, g.joinCodeHash)) {
      matchedId = g.id;
      break;
    }
  }
  if (!matchedId) throw new ApiError(403, "รหัสเข้าร่วมไม่ถูกต้อง");

  const existing = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId: matchedId, userId: user.id } },
  });
  if (existing) return json({ groupId: matchedId, alreadyMember: true });

  await prisma.groupMember.create({ data: { groupId: matchedId, userId: user.id, role: "MEMBER" } });
  return json({ groupId: matchedId, alreadyMember: false }, 201);
});
