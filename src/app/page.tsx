import { CalendarCheck2, Copy, Flame, Users, Zap } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Card, Skeleton } from "@/components/ui";
import { getCurrentUser } from "@/lib/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** อนุญาตเฉพาะ path ภายในเว็บ ป้องกัน open redirect */
function safeNext(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\")) return null;
  return v;
}

const FEATURES = [
  { icon: Users, title: "สร้างตี้ ชวนเพื่อน", desc: "ตั้งรหัสเข้ากลุ่ม ส่งลิงก์ให้เพื่อนในไลน์" },
  { icon: CalendarCheck2, title: "ลงวันว่างในคลิกเดียว", desc: "แตะวันในปฏิทินเพื่อสลับ ว่าง / อาจจะ / ไม่ว่าง" },
  { icon: Flame, title: "เห็นวันที่ว่างตรงกัน", desc: "Heatmap + Top 3 วันที่ดีที่สุดแบบเรียลไทม์" },
  { icon: Copy, title: "คัดลอกสรุปไปแชท", desc: "กดทีเดียว วางใน LINE / Discord ได้ทันที" },
];

export default function HomePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[880px] -translate-x-1/2 rounded-full bg-gradient-to-br from-indigo-400/25 via-fuchsia-400/20 to-emerald-300/20 blur-3xl dark:from-indigo-600/20 dark:via-fuchsia-600/10 dark:to-emerald-500/10" />
      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pt-4 pb-16 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <section className="space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white/70 px-3 py-1 text-xs font-semibold text-indigo-700 backdrop-blur dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            <CalendarCheck2 className="size-3.5" /> นัดกินหมูกระทะ · ทริปเที่ยว · ปาร์ตี้
          </span>
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            นัดเพื่อนทั้งที
            <br />
            <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-rose-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-fuchsia-400 dark:to-rose-400">
              ตี้ไหนดี?
            </span>
          </h1>
          <p className="max-w-lg text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            เลิกไล่ถามทีละคนว่า &quot;ว่างวันไหน&quot; ให้ทุกคนลงวันว่างในปฏิทินเดียวกัน แล้วดูว่าวันไหนว่างตรงกันมากที่สุด
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex gap-3 rounded-2xl bg-white/60 p-3 backdrop-blur dark:bg-slate-900/50">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <Card className="mx-auto w-full max-w-md p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Zap className="size-5 text-indigo-500" /> เข้าสู่ระบบแบบด่วน
          </h2>
          <p className="mt-1 mb-6 text-sm text-slate-500 dark:text-slate-400">
            ไม่ต้องสมัคร ไม่ต้องจำรหัสผ่าน แค่กรอกชื่อผู้ใช้
          </p>
          <Suspense fallback={<LoginSkeleton />}>
            <LoginGate searchParams={searchParams} />
          </Suspense>
        </Card>
      </main>
    </div>
  );
}

async function LoginGate({ searchParams }: { searchParams: SearchParams }) {
  const [user, sp] = await Promise.all([getCurrentUser(), searchParams]);
  const next = safeNext(sp.next);
  if (user) redirect(next ?? "/dashboard");
  return <LoginForm next={next} />;
}

function LoginSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}
