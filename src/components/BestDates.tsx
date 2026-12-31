"use client";

import { Award, Trophy } from "lucide-react";
import { Avatar } from "./ui";
import { formatThaiDate } from "@/lib/dates";
import type { DayStats } from "@/lib/summary";

const RANK_STYLE = [
  {
    rank: "อันดับ 1",
    badge: "bg-amber-500/15 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300",
    cls: "from-amber-100 to-yellow-50 ring-amber-200 dark:from-amber-500/15 dark:to-amber-500/5 dark:ring-amber-500/30",
  },
  {
    rank: "อันดับ 2",
    badge: "bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    cls: "from-slate-100 to-white ring-slate-200 dark:from-slate-700/40 dark:to-slate-800/20 dark:ring-slate-700",
  },
  {
    rank: "อันดับ 3",
    badge: "bg-orange-500/15 text-orange-700 dark:bg-orange-400/20 dark:text-orange-300",
    cls: "from-orange-100 to-orange-50 ring-orange-200 dark:from-orange-500/15 dark:to-orange-500/5 dark:ring-orange-500/30",
  },
];

export function BestDates({
  top,
  memberCount,
  onSelect,
}: {
  top: DayStats[];
  memberCount: number;
  onSelect: (date: string) => void;
}) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
        <Trophy className="size-5 text-amber-500" /> Top 3 วันที่ว่างตรงกันมากที่สุด
      </h2>
      {top.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          ยังไม่มีใครลงวันว่าง — เริ่มลงวันของคุณก่อนเลย
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {top.map((s, i) => {
            const pct = memberCount ? Math.round((s.available.length / memberCount) * 100) : 0;
            return (
              <button
                key={s.date}
                type="button"
                onClick={() => onSelect(s.date)}
                className={`flex flex-col rounded-2xl bg-gradient-to-br p-4 text-left ring-1 transition hover:-translate-y-0.5 hover:shadow-md ${RANK_STYLE[i].cls}`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${RANK_STYLE[i].badge}`}
                  >
                    <Award className="size-3.5" /> {RANK_STYLE[i].rank}
                  </span>
                  <span className="text-right">
                    <span className="block text-2xl leading-none font-extrabold text-emerald-600 dark:text-emerald-400">
                      {s.available.length}
                      <span className="text-sm font-semibold text-slate-400">/{memberCount}</span>
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">คนว่าง</span>
                  </span>
                </div>
                <p className="mt-2 text-lg font-bold">{formatThaiDate(s.date, { year: false })}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/70 dark:bg-slate-900/60">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex -space-x-1.5">
                    {s.available.slice(0, 6).map(({ member }) => (
                      <Avatar key={member.userId} name={member.displayName} color={member.avatarColor} size="xs" />
                    ))}
                  </div>
                  {s.maybe.length > 0 && (
                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400">+ อาจจะ {s.maybe.length}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
