import { json, withErrors } from "@/lib/api";
import { clearSessionCookie } from "@/lib/session";

export const POST = withErrors(async () => {
  await clearSessionCookie();
  return json({ ok: true });
});
