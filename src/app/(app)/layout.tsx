import { Navbar } from "@/components/Navbar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <footer className="py-6 text-center text-xs text-slate-400 dark:text-slate-600">
        ตี้ไหนดี · นัดเพื่อนง่าย ๆ ไม่ต้องไล่ถาม
      </footer>
    </>
  );
}
