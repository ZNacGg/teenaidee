// Date helpers — ทุกวันที่ในระบบใช้ "date key" รูปแบบ YYYY-MM-DD และเก็บใน DB เป็น UTC midnight
// ฟังก์ชันจัดรูปแบบภาษาไทยเขียนเองทั้งหมด เพื่อให้ผลลัพธ์ฝั่ง server/client ตรงกัน (ไม่เกิด hydration mismatch)

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

export const THAI_MONTHS_SHORT = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];
export const THAI_MONTHS_LONG = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];
export const THAI_WEEKDAYS_SHORT = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
export const THAI_WEEKDAYS_MIN = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
export const THAI_WEEKDAYS_LONG = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function dateKeyToUTC(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export function isValidDateKey(key: string): boolean {
  if (!DATE_KEY_RE.test(key)) return false;
  const d = dateKeyToUTC(key);
  return !Number.isNaN(d.getTime()) && toDateKey(d) === key;
}

export function addDays(key: string, days: number): string {
  return toDateKey(new Date(dateKeyToUTC(key).getTime() + days * DAY_MS));
}

/** จำนวนวันจาก a ถึง b (b - a) */
export function diffDays(a: string, b: string): number {
  return Math.round((dateKeyToUTC(b).getTime() - dateKeyToUTC(a).getTime()) / DAY_MS);
}

export function enumerateDates(start: string, end: string): string[] {
  const out: string[] = [];
  const total = diffDays(start, end);
  for (let i = 0; i <= total; i++) out.push(addDays(start, i));
  return out;
}

export function dateParts(key: string) {
  const d = dateKeyToUTC(key);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
  };
}

/** วันนี้ตามเวลาเครื่องผู้ใช้ */
export function localTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface FormatOptions {
  weekday?: "short" | "long" | false;
  month?: "short" | "long";
  year?: boolean;
}

/** เช่น "ส. 10 ม.ค." หรือ "วันเสาร์ที่ 10 มกราคม 2570" */
export function formatThaiDate(key: string, opts: FormatOptions = {}): string {
  const { weekday = "short", month = "short", year = false } = opts;
  const p = dateParts(key);
  const parts: string[] = [];
  if (weekday === "short") parts.push(THAI_WEEKDAYS_SHORT[p.weekday]);
  if (weekday === "long") parts.push(`วัน${THAI_WEEKDAYS_LONG[p.weekday]}ที่`);
  parts.push(String(p.day));
  parts.push(month === "long" ? THAI_MONTHS_LONG[p.month] : THAI_MONTHS_SHORT[p.month]);
  if (year) parts.push(String(p.year + 543));
  return parts.join(" ");
}

export function formatThaiRange(start: string, end: string): string {
  const s = dateParts(start);
  const e = dateParts(end);
  if (start === end) return formatThaiDate(start, { weekday: false, year: true });
  if (s.year === e.year) {
    if (s.month === e.month) {
      return `${s.day}–${e.day} ${THAI_MONTHS_SHORT[e.month]} ${e.year + 543}`;
    }
    return `${s.day} ${THAI_MONTHS_SHORT[s.month]} – ${e.day} ${THAI_MONTHS_SHORT[e.month]} ${e.year + 543}`;
  }
  return `${formatThaiDate(start, { weekday: false, year: true })} – ${formatThaiDate(end, { weekday: false, year: true })}`;
}

export interface CalendarMonth {
  key: string; // YYYY-MM
  label: string; // "มกราคม 2570"
  /** ช่องว่างก่อนวันที่ 1 (เริ่มสัปดาห์วันอาทิตย์) */
  leadingBlanks: number;
  days: string[];
}

/** สร้างรายการเดือนทั้งหมดที่ครอบคลุมช่วงวันที่ */
export function buildCalendarMonths(start: string, end: string): CalendarMonth[] {
  const months: CalendarMonth[] = [];
  const s = dateParts(start);
  const e = dateParts(end);
  let y = s.year;
  let m = s.month;
  while (y < e.year || (y === e.year && m <= e.month)) {
    const first = new Date(Date.UTC(y, m, 1));
    const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const days: string[] = [];
    for (let d = 1; d <= daysInMonth; d++) days.push(toDateKey(new Date(Date.UTC(y, m, d))));
    months.push({
      key: `${y}-${String(m + 1).padStart(2, "0")}`,
      label: `${THAI_MONTHS_LONG[m]} ${y + 543}`,
      leadingBlanks: first.getUTCDay(),
      days,
    });
    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
  }
  return months;
}
