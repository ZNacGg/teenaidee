"use client";

import { CalendarPlus, PartyPopper, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreateGroupModal } from "./CreateGroupModal";
import { GroupCard } from "./GroupCard";
import { JoinGroupModal } from "./JoinGroupModal";
import { Button } from "./ui";
import { useToast } from "./ToastProvider";
import type { GroupSummary, PublicUser } from "@/lib/types";

export function DashboardClient({ user, groups }: { user: PublicUser; groups: GroupSummary[] }) {
  const router = useRouter();
  const toast = useToast();
  const [modal, setModal] = useState<"create" | "join" | null>(null);

  const voting = groups.filter((g) => !g.confirmedDate);
  const confirmed = groups.filter((g) => g.confirmedDate);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">สวัสดี, {user.displayName}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">กลุ่มของฉัน</h1>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button variant="secondary" onClick={() => setModal("join")}>
            <UserPlus className="size-4" /> เข้าร่วมกลุ่ม
          </Button>
          <Button onClick={() => setModal("create")}>
            <CalendarPlus className="size-4" /> สร้างกลุ่มใหม่
          </Button>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-slate-200 px-6 py-16 text-center dark:border-slate-800">
          <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-fuchsia-100 text-indigo-600 dark:from-indigo-500/15 dark:to-fuchsia-500/15 dark:text-indigo-300">
            <PartyPopper className="size-8" />
          </span>
          <h2 className="mt-4 text-lg font-bold">ยังไม่มีกลุ่มเลย</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            เริ่มสร้างตี้แรกของคุณ แล้วชวนเพื่อนมาลงวันว่าง หรือเข้าร่วมกลุ่มที่เพื่อนสร้างไว้
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={() => setModal("join")}>
              <UserPlus className="size-4" /> เข้าร่วมกลุ่ม
            </Button>
            <Button onClick={() => setModal("create")}>
              <CalendarPlus className="size-4" /> สร้างกลุ่มใหม่
            </Button>
          </div>
        </div>
      ) : (
        <>
          {voting.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                กำลังหาวัน ({voting.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {voting.map((g) => (
                  <GroupCard key={g.id} group={g} />
                ))}
              </div>
            </section>
          )}
          {confirmed.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                สรุปวันแล้ว ({confirmed.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {confirmed.map((g) => (
                  <GroupCard key={g.id} group={g} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {modal === "create" && (
        <CreateGroupModal
          onClose={() => setModal(null)}
          onCreated={(id) => {
            toast.success("สร้างกลุ่มเรียบร้อย! ส่งลิงก์และรหัสให้เพื่อนได้เลย");
            router.push(`/groups/${id}`);
          }}
        />
      )}
      {modal === "join" && (
        <JoinGroupModal
          onClose={() => setModal(null)}
          onJoined={(id) => {
            toast.success("เข้าร่วมกลุ่มเรียบร้อย! อย่าลืมลงวันว่างนะ");
            router.push(`/groups/${id}`);
          }}
        />
      )}
    </div>
  );
}
