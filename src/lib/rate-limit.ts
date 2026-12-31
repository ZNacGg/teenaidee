// Rate limiter แบบ in-memory (พอสำหรับ single instance) — กันการเดารหัสเข้าร่วมกลุ่ม
// หากรันหลาย instance ควรเปลี่ยนไปใช้ Redis หรือที่เก็บข้อมูลกลาง

interface Bucket {
  count: number;
  resetAt: number;
}

const globalForRL = globalThis as unknown as { __tndRateLimit?: Map<string, Bucket> };
const buckets = globalForRL.__tndRateLimit ?? new Map<string, Bucket>();
globalForRL.__tndRateLimit = buckets;

/** คืน true หากยังไม่เกินโควตา */
export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 10_000) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    }
    return true;
  }
  bucket.count++;
  return bucket.count <= limit;
}
