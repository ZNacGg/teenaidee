import bcrypt from "bcryptjs";
import { createHash } from "crypto";

export function normalizeJoinCode(code: string): string {
  return code.trim().toUpperCase();
}

export function joinCodeLookupKey(code: string): string {
  return createHash("sha256").update(normalizeJoinCode(code)).digest("hex");
}

export async function hashJoinCode(code: string): Promise<{ joinCodeHash: string; joinCodeLookup: string }> {
  const normalized = normalizeJoinCode(code);
  return {
    joinCodeHash: await bcrypt.hash(normalized, 10),
    joinCodeLookup: joinCodeLookupKey(normalized),
  };
}

export async function verifyJoinCode(rawCode: string, hash: string): Promise<boolean> {
  const normalized = normalizeJoinCode(rawCode);
  if (await bcrypt.compare(normalized, hash)) return true;
  // รองรับกลุ่มเดิมที่สร้างก่อนปรับเป็น case-insensitive
  if (rawCode !== normalized && (await bcrypt.compare(rawCode, hash))) return true;
  return false;
}
