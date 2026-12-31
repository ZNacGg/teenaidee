import { SearchX } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <SearchX className="size-8" />
      </span>
      <h1 className="mt-4 text-2xl font-bold">ไม่พบหน้าที่คุณต้องการ</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">กลุ่มนี้อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง</p>
      <Link href="/dashboard" className={`${buttonClass("primary")} mt-6`}>
        กลับไปหน้ากลุ่มของฉัน
      </Link>
    </div>
  );
}
