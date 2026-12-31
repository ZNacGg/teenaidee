"use client";

import { Crown, LogOut, UserMinus, Users } from "lucide-react";
import { Avatar, Card } from "./ui";
import type { GroupMemberInfo } from "@/lib/types";

export function MemberList({
  members,
  currentUserId,
  isLeader,
  filledCount,
  totalDays,
  onRemove,
  onLeave,
}: {
  members: GroupMemberInfo[];
  currentUserId: string;
  isLeader: boolean;
  filledCount: Map<string, number>;
  totalDays: number;
  onRemove: (member: GroupMemberInfo) => void;
  onLeave: () => void;
}) {
  const responded = members.filter((m) => (filledCount.get(m.userId) ?? 0) > 0).length;
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Users className="size-5 text-indigo-500" /> สมาชิก ({members.length})
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          ลงวันแล้ว {responded}/{members.length}
        </span>
      </div>
      <ul className="space-y-1">
        {members.map((m) => {
          const filled = filledCount.get(m.userId) ?? 0;
          const isMe = m.userId === currentUserId;
          return (
            <li
              key={m.userId}
              className="group flex items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <Avatar name={m.displayName} color={m.avatarColor} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                  {m.displayName}
                  {isMe && <span className="text-xs font-normal text-slate-400">(คุณ)</span>}
                  {m.role === "LEADER" && <Crown className="size-3.5 shrink-0 text-amber-500" aria-label="หัวหน้ากลุ่ม" />}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  @{m.username} ·{" "}
                  {filled > 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      ลงแล้ว {filled}/{totalDays} วัน
                    </span>
                  ) : (
                    <span className="text-amber-600 dark:text-amber-400">ยังไม่ลงวัน</span>
                  )}
                </p>
              </div>
              {isLeader && !isMe && m.role !== "LEADER" && (
                <button
                  type="button"
                  onClick={() => onRemove(m)}
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                  aria-label={`ลบ ${m.displayName} ออกจากกลุ่ม`}
                  title="ลบออกจากกลุ่ม"
                >
                  <UserMinus className="size-4" />
                </button>
              )}
              {isMe && !isLeader && (
                <button
                  type="button"
                  onClick={onLeave}
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                  aria-label="ออกจากกลุ่ม"
                  title="ออกจากกลุ่ม"
                >
                  <LogOut className="size-4" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
