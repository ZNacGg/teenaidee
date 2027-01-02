"use client";

import { Check, CircleHelp, RotateCcw, X } from "lucide-react";
import { useMemo, useState } from "react";
import { nextStatus } from "@/lib/constants";
import type { Status } from "@/lib/types";

interface DemoDay {
  id: string;
  weekday: string;
  day: number;
  label: string;
  friendsAvailable: number;
  friendsMaybe: number;
  friendsUnavailable: number;
}

const TOTAL_MEMBERS = 5;

const DEMO_DAYS: DemoDay[] = [
  { id: "d16", weekday: "พฤ.", day: 16, label: "พฤ. 16 ม.ค.", friendsAvailable: 2, friendsMaybe: 1, friendsUnavailable: 1 },
  { id: "d17", weekday: "ศ.", day: 17, label: "ศ. 17 ม.ค.", friendsAvailable: 3, friendsMaybe: 1, friendsUnavailable: 0 },
  { id: "d18", weekday: "ส.", day: 18, label: "ส. 18 ม.ค.", friendsAvailable: 4, friendsMaybe: 0, friendsUnavailable: 0 },
  { id: "d19", weekday: "อา.", day: 19, label: "อา. 19 ม.ค.", friendsAvailable: 4, friendsMaybe: 0, friendsUnavailable: 0 },
  { id: "d20", weekday: "จ.", day: 20, label: "จ. 20 ม.ค.", friendsAvailable: 1, friendsMaybe: 1, friendsUnavailable: 2 },
  { id: "d21", weekday: "อ.", day: 21, label: "อ. 21 ม.ค.", friendsAvailable: 2, friendsMaybe: 0, friendsUnavailable: 2 },
];

const INITIAL_VOTES: Record<string, Status | null> = {
  d16: null,
  d17: "MAYBE",
  d18: "AVAILABLE",
  d19: null,
  d20: "UNAVAILABLE",
  d21: null,
};

const FRIENDS = [
  { name: "ต้น", color: "#10b981" },
  { name: "มายด์", color: "#ff5310" },
  { name: "บอม", color: "#0085ff" },
  { name: "แพรว", color: "#ec4899" },
];

const STATUS_STYLE: Record<Status, { cell: string; label: string; icon: typeof Check }> = {
  AVAILABLE: {
    cell: "border-emerald-500 bg-emerald-500 text-white",
    label: "ว่าง",
    icon: Check,
  },
  MAYBE: {
    cell: "border-yellow-400 bg-yellow-300 text-[#171717] dark:bg-yellow-400 dark:text-[#171717]",
    label: "อาจจะ",
    icon: CircleHelp,
  },
  UNAVAILABLE: {
    cell: "border-rose-500 bg-rose-500 text-white",
    label: "ไม่ว่าง",
    icon: X,
  },
};

export function LandingPreview() {
  const [votes, setVotes] = useState<Record<string, Status | null>>(INITIAL_VOTES);

  const days = useMemo(
    () =>
      DEMO_DAYS.map((d) => {
        const mine = votes[d.id] ?? null;
        return {
          ...d,
          mine,
          available: d.friendsAvailable + (mine === "AVAILABLE" ? 1 : 0),
          maybe: d.friendsMaybe + (mine === "MAYBE" ? 1 : 0),
          unavailable: d.friendsUnavailable + (mine === "UNAVAILABLE" ? 1 : 0),
        };
      }),
    [votes],
  );

  const bestDay = useMemo(
    () =>
      [...days].sort(
        (a, b) =>
          b.available - a.available ||
          b.maybe - a.maybe ||
          a.unavailable - b.unavailable ||
          a.day - b.day,
      )[0],
    [days],
  );

  const isDirty = useMemo(
    () => DEMO_DAYS.some((d) => (votes[d.id] ?? null) !== INITIAL_VOTES[d.id]),
    [votes],
  );

  const toggleDay = (id: string) => {
    setVotes((prev) => ({ ...prev, [id]: nextStatus(prev[id] ?? null) }));
  };

  const summaryLine =
    bestDay.available === TOTAL_MEMBERS
      ? `${bestDay.label} · ว่างครบ ${bestDay.available}/${TOTAL_MEMBERS} คน`
      : `${bestDay.label} · ว่างมากสุด ${bestDay.available}/${TOTAL_MEMBERS} คน`;

  return (
    <div className="family-shadow rounded-[22px] border border-[#efeeeb] bg-white p-4 sm:p-6 dark:border-[#262523] dark:bg-[#161514]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold tracking-[-0.015em] text-[#171717] dark:text-[#f5f4f1]">
            หมูกระทะแก๊งมหาลัย
          </p>
          <p className="text-xs text-[#848281] dark:text-[#8c8a85]">
            แตะวันด้านล่างเพื่อสลับสถานะของคุณ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5" aria-hidden="true">
            {FRIENDS.map((f) => (
              <span
                key={f.name}
                title={f.name}
                className="inline-flex size-6 items-center justify-center rounded-full text-[10px] font-semibold text-white ring-2 ring-white dark:ring-[#161514]"
                style={{ backgroundColor: f.color }}
              >
                {f.name[0]}
              </span>
            ))}
          </div>
          {isDirty && (
            <button
              type="button"
              onClick={() => setVotes(INITIAL_VOTES)}
              className="inline-flex items-center gap-1 rounded-full bg-[#f6f4f0] px-2.5 py-1 text-xs font-medium text-[#474645] transition hover:bg-[#eeebe5] active:scale-95 dark:bg-[#242321] dark:text-[#c7c5c0] dark:hover:bg-[#2e2d2a]"
            >
              <RotateCcw className="size-3" /> รีเซ็ต
            </button>
          )}
        </div>
      </div>

      {/* แถบสรุปวันดีที่สุดแบบสด */}
      <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl bg-[#fbfaf9] px-3.5 py-2.5 dark:bg-[#1e1d1b]">
        <div
          key={`${bestDay.id}-${bestDay.available}`}
          aria-live="polite"
          className="animate-pop-in flex min-w-0 items-center gap-2 text-xs font-medium text-[#171717] sm:text-sm dark:text-[#f5f4f1]"
        >
          <span
            className={`size-2 shrink-0 rounded-full ${
              bestDay.available === TOTAL_MEMBERS ? "bg-emerald-500" : "bg-[#0085ff]"
            }`}
          />
          <span className="truncate">{summaryLine}</span>
        </div>
        <span className="shrink-0 text-[11px] font-medium text-[#848281]">Top 1</span>
      </div>

      {/* ปฏิทิน 6 วัน กดสลับได้จริง */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {days.map((d) => {
          const style = d.mine ? STATUS_STYLE[d.mine] : null;
          const Icon = style?.icon ?? null;
          const isBest = d.id === bestDay.id;

          return (
            <button
              key={d.id}
              type="button"
              onClick={() => toggleDay(d.id)}
              aria-label={`${d.label} สถานะของคุณ: ${style ? style.label : "ยังไม่เลือก"} ว่างรวม ${d.available} จาก ${TOTAL_MEMBERS} คน`}
              className={`relative flex flex-col items-center justify-between gap-1.5 rounded-2xl border px-2 py-3 text-center transition duration-150 select-none active:scale-[0.95] ${
                style
                  ? style.cell
                  : "border-dashed border-[#dedbd5] bg-[#fbfaf9] text-[#343433] hover:border-[#171717] hover:bg-white dark:border-[#32302d] dark:bg-[#141413] dark:text-[#e5e3de] dark:hover:border-[#a3a19d]"
              } ${
                isBest
                  ? "ring-2 ring-[#171717] ring-offset-2 ring-offset-white dark:ring-[#f5f4f1] dark:ring-offset-[#161514]"
                  : ""
              }`}
            >
              <span className={`text-[11px] font-medium ${style ? "opacity-90" : "text-[#848281]"}`}>
                {d.weekday}
              </span>
              <span className="text-lg leading-none font-semibold">{d.day}</span>
              <span className="inline-flex h-4 items-center gap-0.5 text-[11px] leading-none font-medium">
                {Icon ? (
                  <>
                    <Icon className="size-3" strokeWidth={2.5} />
                    <span>{style!.label}</span>
                  </>
                ) : (
                  <span className="text-[#9c9994]">แตะ</span>
                )}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold ${
                  style
                    ? "bg-black/15 text-current"
                    : "bg-[#efeeeb] text-[#474645] dark:bg-[#242321] dark:text-[#c7c5c0]"
                }`}
              >
                {d.available}/{TOTAL_MEMBERS}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#f2f0ed] pt-3 text-xs text-[#848281] dark:border-[#242321] dark:text-[#8c8a85]">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-500" /> ว่าง
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-yellow-400" /> อาจจะ
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-rose-500" /> ไม่ว่าง
          </span>
        </div>
        <span>รวมเพื่อน 4 คน + คุณ</span>
      </div>
    </div>
  );
}
