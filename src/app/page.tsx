import { ArrowRight } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LandingFaq } from "@/components/LandingFaq";
import { LandingPreview } from "@/components/LandingPreview";
import { LoginForm } from "@/components/LoginForm";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Card, Skeleton } from "@/components/ui";
import { StickerBalloons } from "@/components/ui/sticker-balloons";
import { getCurrentUser } from "@/lib/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** อนุญาตเฉพาะ path ภายในเว็บ ป้องกัน open redirect */
function safeNext(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\")) return null;
  return v;
}

const CAPABILITIES = [
  {
    title: "สร้างตี้ในสิบวิ",
    desc: "ตั้งชื่อกลุ่ม เลือกช่วงวันที่ และรหัสเข้าร่วมสั้น ๆ แล้วส่งลิงก์ให้เพื่อนใน LINE หรือ Discord ได้ทันที",
  },
  {
    title: "แตะสลับวันว่างอัตโนมัติ",
    desc: "จิ้มวันบนปฏิทินเพื่อสลับ ว่าง อาจจะ หรือไม่ว่าง พร้อมบันทึกให้อัตโนมัติ ไม่ต้องคอยกดปุ่มเซฟทุกครั้ง",
  },
  {
    title: "สรุปวันตรงกันชัดเจน",
    desc: "จัดอันดับ Top 3 วันที่เพื่อนว่างตรงกันมากที่สุดแบบเรียลไทม์ พร้อมคัดลอกข้อความสรุปและล็อกวันนัดจบในที่เดียว",
  },
];

export default function HomePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="flex flex-1 flex-col">
      {/* Header สไตล์ Family.co */}
      <header className="mx-auto flex h-16 w-full max-w-[1072px] items-center justify-between gap-4 px-5 sm:h-[84px] sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="เมนูหน้าแรก" className="hidden items-center gap-6 text-[15px] font-medium text-[#474645] md:flex dark:text-[#a3a19d]">
            <a href="#demo" className="transition hover:text-[#171717] dark:hover:text-[#f5f4f1]">
              ลองเล่น
            </a>
            <a href="#how" className="transition hover:text-[#171717] dark:hover:text-[#f5f4f1]">
              วิธีใช้
            </a>
            <a href="#faq" className="transition hover:text-[#171717] dark:hover:text-[#f5f4f1]">
              คำถามที่พบบ่อย
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href="#login"
            className="hidden h-8 items-center rounded-full bg-[#171717] px-4 text-sm font-medium text-white transition hover:bg-[#2c2c2b] active:scale-[0.97] sm:inline-flex dark:bg-[#f5f4f1] dark:text-[#171717] dark:hover:bg-[#e5e3de]"
          >
            เข้าสู่ระบบ
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero + ฟอร์มเข้าสู่ระบบ (พื้นขาวสะอาด + StickerBalloons เฉพาะส่วน Hero เท่านั้น) */}
        <StickerBalloons
          size={0.95}
          speed={1.1}
          rate={1.8}
          spin={0.85}
          parallax={0.9}
          className="w-full"
        >
          <div className="mx-auto grid w-full max-w-[1072px] items-center gap-8 px-5 pt-4 pb-14 sm:px-6 sm:pt-10 sm:pb-20 lg:min-h-[min(76svh,760px)] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14 lg:py-28">
            <div className="space-y-6">
              <h1 className="text-[40px] leading-[1.22] font-semibold tracking-[-0.03em] text-[#171717] [text-shadow:0_0_20px_#ffffff,0_0_8px_#ffffff] sm:text-[60px] sm:leading-[1.2] dark:text-[#f5f4f1] dark:[text-shadow:0_0_20px_#0e0e0d,0_0_8px_#0e0e0d]">
                <span className="animate-word-in inline-block">นัดเพื่อนทั้งที</span>
                <br />
                <span className="animate-word-in inline-block [animation-delay:80ms]">
                  ตี้ไหนดี<span className="text-[#ff5310]">?</span>
                </span>
              </h1>
              <p className="max-w-md text-[16px] leading-[1.6] text-[#474645] [text-shadow:0_0_16px_#ffffff,0_0_6px_#ffffff] sm:text-[18px] dark:text-[#a3a19d] dark:[text-shadow:0_0_16px_#0e0e0d,0_0_6px_#0e0e0d]">
                เลิกไล่ถามทีละคนว่า &quot;ว่างวันไหน&quot; ให้ทุกคนลงวันว่างในปฏิทินเดียวกัน แล้วล็อกวันที่ลงตัวที่สุดได้ทันที
              </p>
              <div className="hidden items-center gap-3 pt-1 sm:flex">
                <a
                  href="#demo"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f6f4f0] px-5 text-[15px] font-medium text-[#171717] transition hover:bg-[#eeebe5] active:scale-[0.97] dark:bg-[#1e1d1b] dark:text-[#f5f4f1] dark:hover:bg-[#272624]"
                >
                  ลองเล่นปฏิทินตัวอย่าง
                </a>
              </div>
            </div>

            <Card
              id="login"
              data-balloons-ignore
              className="mx-auto w-full max-w-[430px] scroll-mt-6 p-6 sm:p-8 lg:mr-0"
            >
              <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#171717] dark:text-[#f5f4f1]">
                เข้าสู่ระบบแบบด่วน
              </h2>
              <p className="mt-1 mb-6 text-sm text-[#6b6966] dark:text-[#9c9a95]">
                ไม่ต้องสมัคร ไม่ต้องจำรหัสผ่าน แค่กรอกชื่อผู้ใช้
              </p>
              <Suspense fallback={<LoginSkeleton />}>
                <LoginGate searchParams={searchParams} />
              </Suspense>
            </Card>
          </div>
        </StickerBalloons>

        {/* แถบกระดาษอุ่น #fbfaf9 — Interactive Preview + Capabilities Grid สไตล์ Family.co */}
        <section
          id="demo"
          className="border-y border-[#f2f0ed] bg-[#fbfaf9] py-14 sm:py-24 dark:border-[#22211f] dark:bg-[#151513]"
        >
          <div className="mx-auto w-full max-w-[1072px] space-y-16 px-5 sm:px-6 sm:space-y-24">
            <div className="grid items-center gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
              <div className="space-y-3">
                <p className="text-sm font-semibold tracking-[-0.01em] text-[#0085ff] dark:text-[#52a3ff]">
                  ลองกดเล่นดูได้เลย
                </p>
                <h2 className="text-2xl leading-[1.2] font-semibold tracking-[-0.025em] text-[#171717] sm:text-[34px] dark:text-[#f5f4f1]">
                  เห็นวันที่ว่างตรงกัน
                  <br />
                  ทันทีที่ทุกคนแตะ
                </h2>
                <p className="text-[16px] leading-[1.6] text-[#474645] dark:text-[#a3a19d]">
                  ไม่ต้องคอยนับในแชทกลุ่ม ระบบจัดอันดับวันที่มีคนว่างเยอะที่สุดให้อัตโนมัติ พร้อมแสดงว่าใครว่าง อาจจะ หรือไม่ว่าง
                </p>
              </div>
              <LandingPreview />
            </div>

            {/* Capabilities Grid แบบ Editorial (ถอดจังหวะจาก Section 04 ของ Family.co) */}
            <div id="how" className="grid grid-cols-1 gap-8 pt-2 md:grid-cols-3 md:gap-12">
              {CAPABILITIES.map((item) => (
                <div key={item.title} className="space-y-2.5">
                  <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#0085ff] dark:text-[#52a3ff]">
                    {item.title}
                  </h3>
                  <p className="text-[16px] leading-[1.6] text-[#474645] dark:text-[#a3a19d]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Accordion สไตล์ Family.co */}
        <LandingFaq />

        {/* แถบ Callout สีเบจอุ่น #f6f4f0 (ถอดจังหวะจาก Section 17 ของ Family.co) */}
        <section className="bg-[#f6f4f0] py-14 sm:py-20 dark:bg-[#191816]">
          <div className="mx-auto flex w-full max-w-[1072px] flex-col items-start justify-between gap-6 px-5 sm:px-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <h2 className="text-2xl leading-[1.15] font-semibold tracking-[-0.03em] text-[#121212] sm:text-[36px] dark:text-[#f5f4f1]">
                พร้อมนัดตี้รอบหน้าหรือยัง?
              </h2>
              <p className="text-[16px] text-[#474645] dark:text-[#a3a19d]">
                กรอกชื่อผู้ใช้แล้วสร้างกลุ่มแรกของคุณได้เลย ฟรี และไม่ต้องลงแอป
              </p>
            </div>
            <a
              href="#login"
              className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-[16px] font-medium tracking-[-0.015em] text-[#ff5310] transition hover:scale-[1.02] hover:bg-[#ff5310]/10 active:scale-100 sm:-mr-3.5 dark:text-[#ff6b35] dark:hover:bg-[#ff6b35]/15"
            >
              เริ่มสร้างตี้เลย <ArrowRight className="size-4.5" />
            </a>
          </div>
        </section>
      </main>

      {/* Minimal Editorial Footer (ถอดจังหวะจาก Section 18 ของ Family.co) */}
      <footer className="border-t border-[#f2f0ed] bg-white py-10 sm:py-12 dark:border-[#22211f] dark:bg-[#0e0e0d]">
        <div className="mx-auto flex w-full max-w-[1072px] flex-col justify-between gap-6 px-5 text-sm text-[#848281] sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="text-xs text-[#9c9994]">นัดวันว่างกับเพื่อนง่าย ๆ</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[13px]">
            <a href="#demo" className="transition hover:text-[#171717] dark:hover:text-[#f5f4f1]">
              ลองเล่น
            </a>
            <a href="#how" className="transition hover:text-[#171717] dark:hover:text-[#f5f4f1]">
              วิธีใช้
            </a>
            <a href="#faq" className="transition hover:text-[#171717] dark:hover:text-[#f5f4f1]">
              คำถามที่พบบ่อย
            </a>
          </div>
        </div>
      </footer>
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
