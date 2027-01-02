import { CalendarRange, CheckCircle2, Crown, Lock, Users, Vote } from "lucide-react";
import Link from "next/link";
import { Avatar } from "./ui";
import { formatThaiDate, formatThaiRange } from "@/lib/dates";
import type { GroupSummary } from "@/lib/types";

export function GroupStatusBadge({ confirmedDate, isLocked }: { confirmedDate: string | null; isLocked: boolean }) {
  if (confirmedDate)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
        <CheckCircle2 className="size-3.5" /> สรุปวันแล้ว
      </span>
    );
  if (isLocked)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#f6f4f0] px-2.5 py-1 text-xs font-medium text-[#474645] dark:bg-[#242321] dark:text-[#c7c5c0]">
        <Lock className="size-3.5" /> ปิดโหวต
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#0085ff]/10 px-2.5 py-1 text-xs font-medium text-[#0070e0] dark:bg-[#52a3ff]/15 dark:text-[#6ab3ff]">
      <Vote className="size-3.5" /> กำลังโหวต
    </span>
  );
}

export function GroupCard({ group }: { group: GroupSummary }) {
  const extra = group.memberCount - group.previewMembers.length;
  return (
    <Link
      href={`/groups/${group.id}`}
      className="family-shadow group flex flex-col rounded-[24px] border border-[#efeeeb] bg-white p-5 transition duration-150 hover:-translate-y-0.5 hover:border-[#dcd9d3] active:scale-[0.985] dark:border-[#262523] dark:bg-[#161514] dark:hover:border-[#3b3936]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug tracking-[-0.015em] text-[#171717] transition-colors group-hover:text-[#0070e0] dark:text-[#f5f4f1] dark:group-hover:text-[#6ab3ff]">
          {group.name}
        </h3>
        <GroupStatusBadge confirmedDate={group.confirmedDate} isLocked={group.isLocked} />
      </div>
      {group.description && (
        <p className="mt-1.5 line-clamp-2 text-sm text-[#6b6966] dark:text-[#9c9a95]">{group.description}</p>
      )}

      <div className="mt-4 space-y-1.5 text-sm text-[#474645] dark:text-[#a3a19d]">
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
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#f6f4f0] text-xs font-semibold text-[#474645] ring-2 ring-white dark:bg-[#242321] dark:text-[#c7c5c0] dark:ring-[#161514]">
              +{extra}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-sm text-[#848281] dark:text-[#8c8a85]">
          <Users className="size-4" /> {group.memberCount} คน
        </span>
      </div>
    </Link>
  );
}
