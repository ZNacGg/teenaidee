// Zod schemas — ใช้ร่วมกันทั้งฝั่ง Client และ Server
import { z } from "zod";
import { MAX_RANGE_DAYS } from "./constants";
import { diffDays, isValidDateKey } from "./dates";

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร")
  .max(30, "ชื่อผู้ใช้ยาวได้ไม่เกิน 30 ตัวอักษร")
  .regex(/^[a-z0-9_.]+$/, "ชื่อผู้ใช้ใช้ได้เฉพาะ a-z, 0-9, _ และ .");

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, "กรุณากรอกชื่อเล่น")
  .max(30, "ชื่อเล่นยาวได้ไม่เกิน 30 ตัวอักษร");

export const avatarColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "รูปแบบสีไม่ถูกต้อง");

export const dateKeySchema = z.string().refine(isValidDateKey, "รูปแบบวันที่ไม่ถูกต้อง");

export const joinCodeSchema = z
  .string()
  .min(4, "รหัสเข้าร่วมต้องมีอย่างน้อย 4 ตัวอักษร")
  .max(64, "รหัสเข้าร่วมยาวได้ไม่เกิน 64 ตัวอักษร");

export const groupNameSchema = z
  .string()
  .trim()
  .min(1, "กรุณากรอกชื่อกลุ่ม")
  .max(60, "ชื่อกลุ่มยาวได้ไม่เกิน 60 ตัวอักษร");

export const descriptionSchema = z.string().trim().max(500, "รายละเอียดยาวได้ไม่เกิน 500 ตัวอักษร");

export const statusSchema = z.enum(["AVAILABLE", "UNAVAILABLE", "MAYBE"]);

export const noteSchema = z.string().trim().max(100, "หมายเหตุยาวได้ไม่เกิน 100 ตัวอักษร");

/** คืนข้อความ error ถ้าช่วงวันที่ไม่ถูกต้อง */
export function validateDateRange(start: string, end: string): string | null {
  const span = diffDays(start, end);
  if (span < 0) return "วันสิ้นสุดต้องไม่อยู่ก่อนวันเริ่มต้น";
  if (span + 1 > MAX_RANGE_DAYS) return `ช่วงวันที่ยาวได้ไม่เกิน ${MAX_RANGE_DAYS} วัน`;
  return null;
}

// ---------- Auth ----------
export const loginSchema = z.object({
  username: usernameSchema,
  displayName: displayNameSchema.optional(),
  avatarColor: avatarColorSchema.optional(),
});

export const updateProfileSchema = z
  .object({
    displayName: displayNameSchema.optional(),
    avatarColor: avatarColorSchema.optional(),
  })
  .refine((d) => d.displayName !== undefined || d.avatarColor !== undefined, {
    message: "ไม่มีข้อมูลที่ต้องแก้ไข",
  });

// ---------- Groups ----------
export const createGroupSchema = z
  .object({
    name: groupNameSchema,
    description: descriptionSchema.optional(),
    dateRangeStart: dateKeySchema,
    dateRangeEnd: dateKeySchema,
    joinCode: joinCodeSchema,
  })
  .superRefine((d, ctx) => {
    if (!isValidDateKey(d.dateRangeStart) || !isValidDateKey(d.dateRangeEnd)) return;
    const err = validateDateRange(d.dateRangeStart, d.dateRangeEnd);
    if (err) ctx.addIssue({ code: "custom", message: err, path: ["dateRangeEnd"] });
  });

export const joinGroupSchema = z
  .object({
    groupId: z.string().min(1).max(64).optional(),
    groupName: z.string().trim().min(1, "กรุณากรอกชื่อกลุ่ม").max(60).optional(),
    joinCode: z.string().min(1, "กรุณากรอกรหัสเข้าร่วม").max(64, "รหัสเข้าร่วมไม่ถูกต้อง"),
  })
  .refine((d) => Boolean(d.groupId || d.groupName), {
    message: "กรุณาระบุชื่อกลุ่ม",
    path: ["groupName"],
  });

export const updateGroupSchema = z
  .object({
    name: groupNameSchema.optional(),
    description: descriptionSchema.nullable().optional(),
    dateRangeStart: dateKeySchema.optional(),
    dateRangeEnd: dateKeySchema.optional(),
    joinCode: joinCodeSchema.optional(),
    confirmedDate: dateKeySchema.nullable().optional(),
    isLocked: z.boolean().optional(),
  })
  .refine((d) => Object.values(d).some((v) => v !== undefined), {
    message: "ไม่มีข้อมูลที่ต้องแก้ไข",
  });

export const availabilitySchema = z.object({
  entries: z
    .array(
      z.object({
        date: dateKeySchema,
        status: statusSchema.nullable(),
        note: noteSchema.nullable().optional(),
      }),
    )
    .min(1, "ไม่มีข้อมูลที่ต้องบันทึก")
    .max(200, "บันทึกได้ครั้งละไม่เกิน 200 วัน"),
});

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง";
}

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export type AvailabilityInput = z.infer<typeof availabilitySchema>;
