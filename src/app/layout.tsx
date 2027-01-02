import type { Metadata, Viewport } from "next";
import { Anuphan } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";

const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans-thai",
});

export const metadata: Metadata = {
  title: {
    default: "ตี้ไหนดี — นัดวันว่างกับเพื่อนง่าย ๆ",
    template: "%s · ตี้ไหนดี",
  },
  description: "นัดวันกับเพื่อนแบบไม่ต้องไล่ถามทีละคน ลงวันว่าง ดูว่าวันไหนว่างตรงกันมากที่สุด แล้วล็อกวันนัดได้เลย",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0d" },
  ],
};

// ตั้งค่า theme ก่อน render เพื่อไม่ให้หน้าจอกระพริบ
const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning className={`${anuphan.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-white text-[#171717] transition-colors dark:bg-[#0e0e0d] dark:text-[#f5f4f1]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
