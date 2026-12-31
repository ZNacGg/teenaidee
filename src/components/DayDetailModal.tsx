"use client";

import { CalendarCheck2, CalendarX2, Check, CircleHelp, Clock, Lock, MessageSquare, Pin, Save, X } from "lucide-react";
import { useState } from "react";
import { Modal } from "./Modal";
import { Avatar, Button, StatusIcon, inputClass } from "./ui";
import { STATUS_META } from "@/lib/constants";
import { formatThaiDate } from "@/lib/dates";
import type { DayPerson, DayStats } from "@/lib/summary";
import type { Status } from "@/lib/types";

interface DayDetailModalProps {
  stats: DayStats;
  memberCount: number;
  myStatus: Status | null;
  myNote: string | null;
  canEdit: boolean;
  isLeader: boolean;
  isConfirmed: boolean;
  onClose: () => void;
  onSave: (status: Status | null, note: string | null) => Promise<void>;
  onConfirm: () => Promise<void>;
  onUnconfirm: () => Promise<void>;
}

function PeopleSection({
  icon: Icon,
  title,
  people,
  tone,
  showNotes,
}: {
  icon: typeof Check;
  title: string;
  people: DayPerson[];
  tone: string;
  showNotes?: boolean;
}) {
  return (
    <section>
      <h4 className={`mb-2 flex items-center gap-1.5 text-sm font-bold ${tone}`}>
        <Icon className="size-4 shrink-0" />
        {title}
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {people.length}
        </span>
      </h4>
      {people.length === 0 ? (
        <p className="text-xs text-slate-400">— ไม่มี —</p>
      ) : (
        <ul className="space-y-1.5">
          {people.map(({ member, note }) => (
            <li key={member.userId} className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-2.5 py-2 dark:bg-slate-800/60">
              <Avatar name={member.displayName} color={member.avatarColor} size="sm" className="!ring-0" />
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="truncate text-sm font-medium">{member.displayName}</p>
                {showNotes && note && (
                  <p className="mt-0.5 flex items-start gap-1 text-xs break-words text-slate-500 dark:text-slate-400">
                    <MessageSquare className="mt-0.5 size-3 shrink-0" />
                    <span>{note}</span>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** mount ใหม่ทุกครั้งที่เปิด (ใช้ key=date) เพื่อให้ state เริ่มต้นจากข้อมูลล่าสุด */
export function DayDetailModal({
  stats,
  memberCount,
  myStatus,
  myNote,
  canEdit,
  isLeader,
  isConfirmed,
  onClose,
  onSave,
  onConfirm,
  onUnconfirm,
}: DayDetailModalProps) {
  const [status, setStatus] = useState<Status | null>(myStatus);
  const [note, setNote] = useState(myNote ?? "");
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const dirty = status !== myStatus || (note.trim() || null) !== (myNote || null);

  const save = async () => {
    setSaving(true);
    try {
      await onSave(status, status ? note.trim() || null : null);
    } finally {
      setSaving(false);
    }
  };

  const toggleConfirm = async () => {
    setConfirming(true);
    try {
      await (isConfirmed ? onUnconfirm() : onConfirm());
    } finally {
      setConfirming(false);
    }
  };

  const available = stats.available.length;
  const pct = memberCount ? Math.round((available / memberCount) * 100) : 0;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={formatThaiDate(stats.date, { weekday: "long", month: "long", year: true })}
      description={
        <span className="flex items-center gap-2">
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            ว่าง {available}/{memberCount} คน
          </span>
          {stats.maybe.length > 0 && <span>· อาจจะ {stats.maybe.length}</span>}
          {isConfirmed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Pin className="size-3" /> วันนัด
            </span>
          )}
        </span>
      }
    >
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
      </div>

      {/* สถานะของฉัน */}
      <div className="mb-6 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
        <p className="mb-3 text-sm font-semibold">สถานะของฉันวันนี้</p>
        {canEdit ? (
          <>
            <div className="grid grid-cols-4 gap-1.5">
              {(["AVAILABLE", "MAYBE", "UNAVAILABLE"] as Status[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-xs font-semibold ring-1 transition sm:text-sm ${
                    status === s ? `${STATUS_META[s].solid} ring-transparent` : STATUS_META[s].soft
                  }`}
                >
                  <StatusIcon status={s} className="size-3.5 shrink-0" />
                  {STATUS_META[s].short}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setStatus(null)}
                className={`rounded-xl px-2 py-2.5 text-xs font-semibold ring-1 transition sm:text-sm ${
                  status === null
                    ? "bg-slate-700 text-white ring-transparent dark:bg-slate-200 dark:text-slate-900"
                    : "bg-slate-50 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
                }`}
              >
                ล้างค่า
              </button>
            </div>
            {status && status !== "UNAVAILABLE" && (
              <input
                className={`${inputClass} mt-3`}
                placeholder="หมายเหตุ เช่น ว่างหลัง 18:00 น."
                value={note}
                maxLength={100}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
            <div className="mt-3 flex justify-end">
              <Button size="sm" onClick={save} loading={saving} disabled={!dirty}>
                <Save className="size-4" /> บันทึก
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-1 text-sm text-slate-500">
            <p className="inline-flex items-center gap-1.5">
              {myStatus ? (
                <>
                  <StatusIcon status={myStatus} className={`size-4 ${STATUS_META[myStatus].text}`} />
                  <span>{STATUS_META[myStatus].label}</span>
                </>
              ) : (
                "ยังไม่ได้ลง"
              )}
              {myNote && ` — ${myNote}`}
            </p>
            <p className="flex items-center gap-1 text-xs">
              <Lock className="size-3.5" /> กลุ่มนี้ปิดรับโหวตแล้ว
            </p>
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <PeopleSection icon={Check} title="ว่าง" people={stats.available} tone={STATUS_META.AVAILABLE.text} showNotes />
        <PeopleSection icon={CircleHelp} title="อาจจะว่าง" people={stats.maybe} tone={STATUS_META.MAYBE.text} showNotes />
        <PeopleSection icon={X} title="ไม่ว่าง" people={stats.unavailable} tone={STATUS_META.UNAVAILABLE.text} showNotes />
        <PeopleSection icon={Clock} title="ยังไม่ลงชื่อ" people={stats.pending} tone="text-slate-500 dark:text-slate-400" />
      </div>

      {isLeader && (
        <div className="mt-6 rounded-2xl bg-indigo-50 p-4 dark:bg-indigo-500/10">
          <p className="mb-3 flex items-center gap-2 text-sm text-indigo-900 dark:text-indigo-200">
            <Clock className="size-4" />
            {isConfirmed ? "วันนี้คือวันนัดที่ยืนยันแล้ว" : "หัวหน้ากลุ่มสามารถล็อกวันนี้เป็นวันนัดอย่างเป็นทางการ"}
          </p>
          <Button
            variant={isConfirmed ? "secondary" : "success"}
            onClick={toggleConfirm}
            loading={confirming}
            className="w-full"
          >
            {isConfirmed ? (
              <>
                <CalendarX2 className="size-4" /> ยกเลิกวันนัด & เปิดโหวตอีกครั้ง
              </>
            ) : (
              <>
                <CalendarCheck2 className="size-4" /> ล็อกวันนัดเป็นวันนี้
              </>
            )}
          </Button>
        </div>
      )}
    </Modal>
  );
}
