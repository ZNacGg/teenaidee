import type { Status } from "./types";

export const APP_NAME = "ตี้ไหนดี";
export const MAX_RANGE_DAYS = 180;

export const AVATAR_COLORS = [
  "#ef4444", "#f97316", "#f59e0b", "#84cc16",
  "#10b981", "#14b8a6", "#06b6d4", "#3b82f6",
  "#6366f1", "#8b5cf6", "#d946ef", "#ec4899",
];

export const STATUS_CYCLE: (Status | null)[] = ["AVAILABLE", "MAYBE", "UNAVAILABLE", null];

export function nextStatus(current: Status | null): Status | null {
  const idx = STATUS_CYCLE.indexOf(current);
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
}

export const STATUS_META: Record<
  Status,
  { label: string; short: string; solid: string; soft: string; text: string; dot: string }
> = {
  AVAILABLE: {
    label: "ว่าง",
    short: "ว่าง",
    solid: "bg-emerald-500 text-white dark:bg-emerald-500",
    soft: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
    text: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  MAYBE: {
    label: "อาจจะว่าง",
    short: "อาจจะ",
    solid: "bg-amber-400 text-amber-950 dark:bg-amber-400",
    soft: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
    text: "text-amber-600 dark:text-amber-400",
    dot: "bg-amber-400",
  },
  UNAVAILABLE: {
    label: "ไม่ว่าง",
    short: "ไม่ว่าง",
    solid: "bg-rose-500 text-white dark:bg-rose-500",
    soft: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30",
    text: "text-rose-600 dark:text-rose-400",
    dot: "bg-rose-500",
  },
};
