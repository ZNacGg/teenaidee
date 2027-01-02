import { CalendarHeart } from "lucide-react";
import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[#ff5310] text-white transition-transform duration-200 group-hover:-rotate-6 group-active:scale-95">
        <CalendarHeart className="size-4.5" />
      </span>
      <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#171717] dark:text-[#f5f4f1]">
        ตี้ไหนดี
      </span>
    </Link>
  );
}
