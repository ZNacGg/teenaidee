"use client";

import { Check, CircleHelp, Star, Users, X } from "lucide-react";
import { STATUS_META } from "@/lib/constants";
import type { CalendarMonth } from "@/lib/dates";
import { THAI_WEEKDAYS_MIN, THAI_WEEKDAYS_SHORT } from "@/lib/dates";
import type { DayStats } from "@/lib/summary";
import type { Status } from "@/lib/types";

export type CalendarMode = "group" | "mine";

interface CalendarHeatmapProps {
  months: CalendarMonth[];
  rangeStart: string;
  rangeEnd: string;
  stats: Map<string, DayStats>;
  memberCount: number;
  myStatuses: Map<string, Status>;
  mode: CalendarMode;
  confirmedDate: string | null;
  today: string | null;
  disabled?: boolean;
  onDayClick: (date: string) => void;
  onViewDetail: (date: string) => void;
}

/** ระดับสีตามสัดส่วนคนที่ว่าง (เข้ม = ว่างมาก) */
function heatClass(ratio: number): string {
  if (ratio <= 0) return "bg-slate-100/80 text-slate-700 hover:bg-slate-200/70 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800";
  if (ratio <= 0.25) return "bg-emerald-100 text-emerald-950 hover:bg-emerald-200/80 dark:bg-emerald-950 dark:text-emerald-200";
  if (ratio <= 0.5) return "bg-emerald-200 text-emerald-950 hover:bg-emerald-300/80 dark:bg-emerald-900 dark:text-emerald-100";
  if (ratio <= 0.75) return "bg-emerald-400 text-emerald-950 hover:bg-emerald-400/90 dark:bg-emerald-700 dark:text-white";
  if (ratio < 1) return "bg-emerald-500 text-white hover:bg-emerald-500/90 dark:bg-emerald-600";
  return "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-emerald-950";
}

const MINE_CLASS: Record<Status, string> = {
  AVAILABLE: "bg-emerald-500 text-white shadow-sm shadow-emerald-500/25",
  MAYBE: "bg-amber-400 text-amber-950 shadow-sm shadow-amber-400/25",
  UNAVAILABLE: "bg-rose-500 text-white shadow-sm shadow-rose-500/25",
};

const MINE_ICON: Record<Status, typeof Check> = {
  AVAILABLE: Check,
  MAYBE: CircleHelp,
  UNAVAILABLE: X,
};

export const HEAT_LEGEND = [0, 0.25, 0.5, 0.75, 0.9, 1].map(heatClass);

export function CalendarHeatmap({
  months,
  rangeStart,
  rangeEnd,
  stats,
  memberCount,
  myStatuses,
  mode,
  confirmedDate,
  today,
  disabled,
  onDayClick,
  onViewDetail,
}: CalendarHeatmapProps) {
  return (
    <div className="space-y-8">
      {months.map((month) => (
        <div key={month.key}>
          <h3 className="mb-3 px-1 text-base font-bold text-slate-800 sm:text-lg dark:text-slate-200">{month.label}</h3>
          <div className="grid grid-cols-7 gap-1 sm:gap-2.5">
            {THAI_WEEKDAYS_MIN.map((d, i) => (
              <div
                key={d}
                className={`pb-1.5 text-center text-xs font-semibold sm:text-sm ${
                  i === 0 ? "text-rose-500" : i === 6 ? "text-indigo-500" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <span className="sm:hidden">{d}</span>
                <span className="hidden sm:inline">{THAI_WEEKDAYS_SHORT[i]}</span>
              </div>
            ))}
            {Array.from({ length: month.leadingBlanks }, (_, i) => (
              <div key={`b${i}`} />
            ))}
            {month.days.map((date) => {
              const day = Number(date.slice(8, 10));
              const inRange = date >= rangeStart && date <= rangeEnd;
              if (!inRange) {
                return (
                  <div
                    key={date}
                    className="flex min-h-[60px] items-center justify-center rounded-xl text-sm text-slate-300 sm:min-h-[92px] sm:rounded-2xl lg:min-h-[112px] dark:text-slate-700"
                  >
                    {day}
                  </div>
                );
              }
              const s = stats.get(date);
              const available = s?.available.length ?? 0;
              const maybe = s?.maybe.length ?? 0;
              const mine = myStatuses.get(date) ?? null;
              const isConfirmed = date === confirmedDate;
              const isToday = date === today;
              const isPast = today !== null && date < today;

              const label = `${date} ${
                mode === "group" ? `ว่าง ${available} จาก ${memberCount} คน` : mine ? STATUS_META[mine].label : "ยังไม่ได้ลง"
              }`;

              const cellCls =
                mode === "group"
                  ? heatClass(memberCount ? available / memberCount : 0)
                  : mine
                    ? MINE_CLASS[mine]
                    : "border border-dashed border-slate-300 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";

              const Icon = mine ? MINE_ICON[mine] : null;

              return (
                <div key={date} className="relative">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onDayClick(date)}
                    aria-label={label}
                    title={mode === "group" ? `${label} — คลิกเพื่อดูรายละเอียด` : `${label} — คลิกเพื่อสลับสถานะ`}
                    className={`relative flex min-h-[60px] w-full flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 transition select-none active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100 sm:min-h-[92px] sm:gap-1.5 sm:rounded-2xl sm:p-2.5 lg:min-h-[112px] lg:p-3 ${cellCls} ${
                      isConfirmed
                        ? "ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-indigo-400 dark:ring-offset-slate-900"
                        : ""
                    } ${isPast ? "opacity-55" : ""}`}
                  >
                    <span className="text-sm leading-none font-bold sm:text-xl lg:text-2xl">{day}</span>

                    {mode === "group" ? (
                      <>
                        {available + maybe > 0 ? (
                          <span className="text-[10px] leading-none font-semibold whitespace-nowrap opacity-95 sm:text-xs">
                            <span className="hidden sm:inline">ว่าง </span>
                            {available}/{memberCount}
                          </span>
                        ) : (
                          <span className="text-[10px] leading-none opacity-45 sm:text-xs">—</span>
                        )}

                        {s && s.available.length > 0 && (
                          <span className="mt-0.5 hidden items-center justify-center gap-1 sm:flex">
                            {s.available.slice(0, 4).map(({ member }) => (
                              <span
                                key={member.userId}
                                className="size-2.5 rounded-full ring-1 ring-white/80 dark:ring-slate-900/80"
                                style={{ backgroundColor: member.avatarColor }}
                              />
                            ))}
                            {s.available.length > 4 && (
                              <span className="text-[10px] leading-none font-bold opacity-85">
                                +{s.available.length - 4}
                              </span>
                            )}
                          </span>
                        )}

                        {mine && (
                          <span
                            title={`สถานะของคุณ: ${STATUS_META[mine].label}`}
                            className={`absolute top-1.5 right-1.5 size-2 rounded-full ring-2 ring-white sm:top-2 sm:right-2 sm:size-2.5 dark:ring-slate-900 ${STATUS_META[mine].dot}`}
                          />
                        )}
                      </>
                    ) : (
                      <>
                        {Icon ? (
                          <span className="inline-flex items-center gap-1 text-[11px] leading-none font-semibold sm:text-xs">
                            <Icon className="size-3.5 sm:size-4" strokeWidth={2.75} />
                            <span className="hidden sm:inline">{STATUS_META[mine!].short}</span>
                          </span>
                        ) : (
                          <span className="hidden text-xs leading-none text-slate-400 sm:inline">แตะเพื่อเลือก</span>
                        )}
                      </>
                    )}

                    {isConfirmed && (
                      <Star className="absolute -top-1.5 -left-1.5 size-4 fill-indigo-500 text-indigo-500 sm:size-5 dark:fill-indigo-400 dark:text-indigo-400" />
                    )}
                    {isToday && <span className="absolute bottom-1.5 h-0.5 w-4 rounded-full bg-current opacity-70" />}
                  </button>

                  {mode === "mine" && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewDetail(date);
                      }}
                      title={`ดูรายละเอียดวันที่ ${day} (ว่าง ${available}/${memberCount} คน)`}
                      aria-label={`ดูรายละเอียดวันที่ ${date}`}
                      className={`absolute top-0.5 right-0.5 inline-flex items-center gap-0.5 rounded-md p-0.5 text-[10px] font-semibold transition sm:top-1.5 sm:right-1.5 sm:rounded-lg sm:px-1.5 sm:py-0.5 ${
                        mine
                          ? "bg-black/15 text-current hover:bg-black/25"
                          : "bg-slate-100 text-slate-500 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-300"
                      }`}
                    >
                      <Users className="size-3" />
                      <span className="hidden sm:inline">{available}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
