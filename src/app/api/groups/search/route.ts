import { json, requireUser, withErrors } from "@/lib/api";
import { searchGroups } from "@/lib/group-data";

/** ค้นหากลุ่มตามชื่อ (สำหรับหน้าต่างเข้าร่วมกลุ่ม) — คืนเฉพาะข้อมูลสาธารณะ */
export const GET = withErrors(async (req) => {
  const user = await requireUser();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 1) return json({ groups: [] });
  const groups = await searchGroups(q, user.id);
  return json({ groups });
});
