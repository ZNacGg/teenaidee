import { Prisma } from "@prisma/client";
import { ApiError, clientIp, json, parseBody, withErrors } from "@/lib/api";
import { AVATAR_COLORS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { publicUserSelect, setSessionCookie } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

/**
 * Quick Login: ถ้ามี username อยู่แล้ว → เข้าสู่ระบบทันที
 * ถ้ายังไม่มี → ต้องส่ง displayName (และ avatarColor) มาเพื่อสร้างบัญชีใหม่
 * หากยังไม่ได้ส่ง displayName จะตอบกลับ { needsProfile: true }
 */
export const POST = withErrors(async (req) => {
  if (!checkRateLimit(`login:${clientIp(req)}`, 30, 60_000)) {
    throw new ApiError(429, "พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่");
  }
  const body = await parseBody(req, loginSchema);

  let user = await prisma.user.findUnique({ where: { username: body.username }, select: publicUserSelect });
  let isNew = false;

  if (!user) {
    if (!body.displayName) return json({ needsProfile: true });
    try {
      user = await prisma.user.create({
        data: {
          username: body.username,
          displayName: body.displayName,
          avatarColor: body.avatarColor ?? AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        },
        select: publicUserSelect,
      });
      isNew = true;
    } catch (err) {
      // กรณีมีคนสมัคร username เดียวกันพร้อมกัน
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        user = await prisma.user.findUnique({ where: { username: body.username }, select: publicUserSelect });
      }
      if (!user) throw err;
    }
  }

  await setSessionCookie(user.id);
  return json({ user, isNew });
});
