// UI primitives ที่ใช้ซ้ำ (ไม่มี state — ใช้ได้ทั้ง server/client)
import { Check, CircleHelp, Loader2, X } from "lucide-react";
import type { Status } from "@/lib/types";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-[#171717] text-white hover:bg-[#2c2c2b] focus-visible:outline-[#171717] dark:bg-[#f5f4f1] dark:text-[#171717] dark:hover:bg-[#e5e3de] dark:focus-visible:outline-[#f5f4f1]",
  secondary:
    "border border-[#efeeeb] bg-[#f6f4f0] text-[#171717] hover:bg-[#eeebe5] dark:border-[#2a2927] dark:bg-[#1e1d1b] dark:text-[#f5f4f1] dark:hover:bg-[#272624]",
  ghost:
    "text-[#474645] hover:bg-[#f6f4f0] hover:text-[#171717] dark:text-[#a3a19d] dark:hover:bg-[#1e1d1b] dark:hover:text-[#f5f4f1]",
  danger: "bg-rose-600 text-white hover:bg-rose-500 focus-visible:outline-rose-600",
  success: "bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:outline-emerald-600",
};

export function buttonClass(variant: Variant = "primary", size: "sm" | "md" = "md") {
  return `inline-flex items-center justify-center gap-2 rounded-full font-medium transition duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100 ${
    size === "sm" ? "h-9 px-4 text-sm" : "h-11 px-5 text-[15px]"
  } ${VARIANTS[variant]}`;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  children,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md"; loading?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      className={`${buttonClass(variant, size)} ${className}`}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export const inputClass =
  "block w-full rounded-2xl border border-[#e7e5e0] bg-[#fbfaf9] px-3.5 py-2.5 text-base text-[#171717] placeholder:text-[#9c9994] transition focus:border-[#171717] focus:bg-white focus:ring-4 focus:ring-[#171717]/8 focus:outline-none disabled:opacity-60 sm:text-sm dark:border-[#2a2927] dark:bg-[#141413] dark:text-[#f5f4f1] dark:placeholder:text-[#787672] dark:focus:border-[#a3a19d] dark:focus:bg-[#181816] dark:focus:ring-white/10";

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-[#343433] dark:text-[#d6d4cf]">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-[#848281] dark:text-[#8c8a85]">{hint}</p>}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30">
      {message}
    </p>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-[#f2f0ed] dark:bg-[#22211f] ${className}`} />;
}

export function Card({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={`family-shadow rounded-[24px] border border-[#efeeeb] bg-white dark:border-[#262523] dark:bg-[#161514] ${className}`}
    >
      {children}
    </div>
  );
}

/** เลือกสีตัวอักษร (ขาว/ดำ) ให้ตัดกับสีพื้นหลัง */
function readableText(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.68 ? "#0f172a" : "#ffffff";
}

export function Avatar({
  name,
  color,
  size = "md",
  className = "",
}: {
  name: string;
  color: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = { xs: "size-6 text-[10px]", sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-14 text-xl" };
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? "?";
  return (
    <span
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ring-2 ring-white select-none dark:ring-[#161514] ${sizes[size]} ${className}`}
      style={{ backgroundColor: color, color: readableText(color) }}
    >
      {initial}
    </span>
  );
}

export function Spinner({ className = "size-5" }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} />;
}

export function StatusIcon({ status, className = "size-4" }: { status: Status; className?: string }) {
  if (status === "AVAILABLE") return <Check className={className} strokeWidth={2.5} />;
  if (status === "MAYBE") return <CircleHelp className={className} strokeWidth={2.25} />;
  return <X className={className} strokeWidth={2.5} />;
}
