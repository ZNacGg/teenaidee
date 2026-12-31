import { CalendarRange, CheckCircle2, Crown, Lock, Users, Vote } from "lucide-react";
import Link from "next/link";
import { Avatar } from "./ui";
import { formatThaiDate, formatThaiRange } from "@/lib/dates";
import type { GroupSummary } from "@/lib/types";

export function GroupStatusBadge({ confirmedDate, isLocked }: { confirmedDate: string | null; isLocked: boolean }) {
  if (confirmedDate)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
        <CheckCircle2 className="size-3.5" /> สรุปวันแล้ว
      </span>
    );
  if (isLocked)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
        <Lock className="size-3.5" /> ปิดโหวต
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
      <Vote className="size-3.5" /> กำลังโหวต
    </span>
  );
}

export function GroupCard({ group }: { group: GroupSummary }) {
  const extra = group.memberCount - group.previewMembers.length;
  return (
    <Link
      href={`/groups/${group.id}`}
      className="group flex flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-lg font-bold leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
          {group.name}
        </h3>
        <GroupStatusBadge confirmedDate={group.confirmedDate} isLocked={group.isLocked} />
      </div>
      {group.description && (
        <p className="mt-1.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{group.description}</p>
      )}

      <div className="mt-4 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
        {group.confirmedDate ? (
          <p className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="size-4" /> นัดวัน {formatThaiDate(group.confirmedDate, { year: true })}
          </p>
        ) : (
          <p className="flex items-center gap-2">
            <CalendarRange className="size-4" /> {formatThaiRange(group.dateRangeStart, group.dateRangeEnd)}
          </p>
        )}
        <p className="flex items-center gap-2">
          <Crown className="size-4 text-amber-500" /> หัวหน้า: {group.leaderName}
          {group.role === "LEADER" && <span className="text-xs text-amber-600 dark:text-amber-400">(คุณ)</span>}
        </p>
      </div>

      <div className="mt-auto flex items-center justify-between pt-5">
        <div className="flex -space-x-2">
          {group.previewMembers.map((m) => (
            <Avatar key={m.userId} name={m.displayName} color={m.avatarColor} size="sm" />
          ))}
          {extra > 0 && (
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 ring-2 ring-white dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-900">
              +{extra}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
          <Users className="size-4" /> {group.memberCount} คน
        </span>
      </div>
    </Link>
  );
}
