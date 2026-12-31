// คำนวณสถิติรายวัน, Top dates และข้อความสรุป — pure functions ใช้ได้ทั้ง client/server
import { enumerateDates, formatThaiDate, formatThaiRange } from "./dates";
import type { GroupDetail, GroupMemberInfo, Status } from "./types";

export interface DayPerson {
  member: GroupMemberInfo;
  note: string | null;
}

export interface DayStats {
  date: string;
  available: DayPerson[];
  maybe: DayPerson[];
  unavailable: DayPerson[];
  pending: DayPerson[];
}

export function computeDayStats(detail: GroupDetail): Map<string, DayStats> {
  const byKey = new Map<string, { status: Status; note: string | null }>();
  for (const a of detail.availabilities) byKey.set(`${a.date}|${a.userId}`, a);

  const result = new Map<string, DayStats>();
  for (const date of enumerateDates(detail.dateRangeStart, detail.dateRangeEnd)) {
    const stats: DayStats = { date, available: [], maybe: [], unavailable: [], pending: [] };
    for (const member of detail.members) {
      const entry = byKey.get(`${date}|${member.userId}`);
      const person = { member, note: entry?.note ?? null };
      if (!entry) stats.pending.push(person);
      else if (entry.status === "AVAILABLE") stats.available.push(person);
      else if (entry.status === "MAYBE") stats.maybe.push(person);
      else stats.unavailable.push(person);
    }
    result.set(date, stats);
  }
  return result;
}

/** เรียงตาม: ว่างมากสุด → อาจจะว่างมากสุด → ไม่ว่างน้อยสุด → วันที่เร็วสุด */
export function getTopDates(stats: Map<string, DayStats>, limit = 3): DayStats[] {
  return [...stats.values()]
    .filter((s) => s.available.length + s.maybe.length > 0)
    .sort(
      (a, b) =>
        b.available.length - a.available.length ||
        b.maybe.length - a.maybe.length ||
        a.unavailable.length - b.unavailable.length ||
        a.date.localeCompare(b.date),
    )
    .slice(0, limit);
}

const names = (people: DayPerson[]) => people.map((p) => p.member.displayName).join(", ");

export function buildSummaryText(detail: GroupDetail, stats: Map<string, DayStats>, url?: string): string {
  const total = detail.members.length;
  const responded = new Set(detail.availabilities.map((a) => a.userId)).size;
  const lines: string[] = [];

  lines.push(`สรุปนัด "${detail.name}"`);
  lines.push(`ช่วงวันที่: ${formatThaiRange(detail.dateRangeStart, detail.dateRangeEnd)}`);
  lines.push(`สมาชิก ${total} คน · ลงวันแล้ว ${responded} คน`);

  if (detail.confirmedDate) {
    const s = stats.get(detail.confirmedDate);
    lines.push("");
    lines.push(`วันนัดที่ยืนยันแล้ว: ${formatThaiDate(detail.confirmedDate, { weekday: "long", month: "long", year: true })}`);
    if (s) {
      lines.push(`- ว่าง ${s.available.length}/${total} คน${s.available.length ? `: ${names(s.available)}` : ""}`);
      if (s.maybe.length) lines.push(`- อาจจะว่าง: ${names(s.maybe)}`);
      if (s.unavailable.length) lines.push(`- ไม่ว่าง: ${names(s.unavailable)}`);
      if (s.pending.length) lines.push(`- ยังไม่ลงชื่อ: ${names(s.pending)}`);
    }
  } else {
    const top = getTopDates(stats, 3);
    lines.push("");
    if (top.length === 0) {
      lines.push("ยังไม่มีใครลงวันว่างเลย มาลงกันหน่อย");
    } else {
      lines.push("วันที่ว่างตรงกันมากที่สุด:");
      top.forEach((s, i) => {
        lines.push(
          `${i + 1}. ${formatThaiDate(s.date)} — ว่าง ${s.available.length}/${total} คน${
            s.available.length ? `: ${names(s.available)}` : ""
          }`,
        );
        if (s.maybe.length) lines.push(`   (อาจจะว่าง: ${names(s.maybe)})`);
      });
    }
    if (detail.isLocked) lines.push("", "สถานะ: ปิดรับโหวตแล้ว");
  }

  if (url) {
    lines.push("");
    lines.push(`ลงวันว่างได้ที่: ${url}`);
  }
  return lines.join("\n");
}
