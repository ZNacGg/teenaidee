import { CalendarHeart } from "lucide-react";
import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2">
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-md shadow-indigo-500/25 transition group-hover:rotate-[-6deg]">
        <CalendarHeart className="size-5" />
      </span>
      <span className="text-lg font-extrabold tracking-tight">
        ตี้ไหนดี
        <span className="ml-1.5 hidden text-xs font-medium text-slate-400 sm:inline">TeeNaiDee</span>
      </span>
    </Link>
  );
}
