// Helpers สำหรับ Route Handlers: จัดการ error, parse/validate body, ตรวจสอบสิทธิ์
import { unstable_rethrow } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { prisma } from "./prisma";
import { getCurrentUser } from "./session";
import { firstIssue } from "./validation";
import type { PublicUser } from "./types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

type Handler<C> = (req: NextRequest, ctx: C) => Promise<Response>;

/** ห่อ handler เพื่อแปลง ApiError / error อื่น ๆ เป็น JSON response */
export function withErrors<C>(handler: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      unstable_rethrow(err);
      if (err instanceof ApiError) return json({ error: err.message }, err.status);
      console.error("[api] unexpected error", err);
      return json({ error: "เกิดข้อผิดพลาดภายในระบบ กรุณาลองใหม่อีกครั้ง" }, 500);
    }
  };
}

export async function parseBody<S extends z.ZodType>(req: NextRequest, schema: S): Promise<z.infer<S>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new ApiError(400, "รูปแบบข้อมูลไม่ถูกต้อง");
  }
  const result = schema.safeParse(raw);
  if (!result.success) throw new ApiError(400, firstIssue(result.error));
  return result.data;
}

export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "กรุณาเข้าสู่ระบบก่อน");
  return user;
}

/** ตรวจว่าผู้ใช้เป็นสมาชิกกลุ่ม (และเป็น LEADER ถ้า requireLeader) */
export async function requireMembership(groupId: string, userId: string, opts: { requireLeader?: boolean } = {}) {
  const membership = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
    include: { group: true },
  });
  if (!membership) {
    const exists = await prisma.group.count({ where: { id: groupId } });
    if (!exists) throw new ApiError(404, "ไม่พบกลุ่มนี้");
    throw new ApiError(403, "คุณไม่ได้เป็นสมาชิกของกลุ่มนี้");
  }
  if (opts.requireLeader && membership.role !== "LEADER") {
    throw new ApiError(403, "เฉพาะหัวหน้ากลุ่มเท่านั้นที่ทำรายการนี้ได้");
  }
  return membership;
}

export function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}
