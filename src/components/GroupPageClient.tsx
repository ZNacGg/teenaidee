"use client";

import {
  CalendarCheck2,
  CalendarRange,
  CheckCheck,
  ClipboardCopy,
  Copy,
  Crown,
  Eraser,
  Eye,
  EyeOff,
  KeyRound,
  LayoutGrid,
  Lock,
  LockOpen,
  MousePointerClick,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BestDates } from "./BestDates";
import { CalendarHeatmap, HEAT_LEGEND, type CalendarMode } from "./CalendarHeatmap";
import { ConfirmDialog } from "./ConfirmDialog";
import { DayDetailModal } from "./DayDetailModal";
import { EditGroupModal } from "./EditGroupModal";
import { GroupStatusBadge } from "./GroupCard";
import { MemberList } from "./MemberList";
import { Button, Card, Spinner, StatusIcon } from "./ui";
import { StickerBalloons } from "./ui/sticker-balloons";
import { useToast } from "./ToastProvider";
import { ApiClientError, apiFetch, copyText, errorMessage } from "@/lib/client-api";
import { STATUS_META, nextStatus } from "@/lib/constants";
import { buildCalendarMonths, enumerateDates, formatThaiDate, formatThaiRange, localTodayKey } from "@/lib/dates";
import { buildSummaryText, computeDayStats, getTopDates } from "@/lib/summary";
import type { AvailabilityEntry, GroupDetail, GroupMemberInfo, Status } from "@/lib/types";
import type { UpdateGroupInput } from "@/lib/validation";

const noopSubscribe = () => () => {};
const POLL_MS = 30_000;
const SAVE_DEBOUNCE_MS = 500;

type PendingEntry = { date: string; status: Status | null };

function applyLocal(
  list: AvailabilityEntry[],
  userId: string,
  date: string,
  status: Status | null,
  note?: string | null,
): AvailabilityEntry[] {
  const idx = list.findIndex((a) => a.userId === userId && a.date === date);
  if (status === null) return idx === -1 ? list : list.filter((_, i) => i !== idx);
  if (idx === -1) return [...list, { userId, date, status, note: note ?? null }];
  const next = [...list];
  next[idx] = { ...next[idx], status, note: note === undefined ? next[idx].note : note };
  return next;
}

export function GroupPageClient({ initial, currentUserId }: { initial: GroupDetail; currentUserId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [detail, setDetail] = useState(initial);
  const [mode, setMode] = useState<CalendarMode>("group");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dialog, setDialog] = useState<
    | { type: "edit" }
    | { type: "remove"; member: GroupMemberInfo }
    | { type: "leave" }
    | { type: "clear" }
    | { type: "delete" }
    | null
  >(null);
  const [savingCount, setSavingCount] = useState(0);
  const [hasPending, setHasPending] = useState(false);
  const [showJoinCode, setShowJoinCode] = useState(false);

  const today = useSyncExternalStore(noopSubscribe, localTodayKey, () => null);
  const groupId = detail.id;
  const isLeader = detail.myRole === "LEADER";
  const canEdit = !detail.isLocked;

  // ---------- refs สำหรับ debounce/batch save และกันข้อมูล polling ทับ optimistic update ----------
  const pendingRef = useRef(new Map<string, PendingEntry>());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const versionRef = useRef(0);
  const inflightRef = useRef(0);

  // ---------- derived data ----------
  const stats = useMemo(() => computeDayStats(detail), [detail]);
  const top = useMemo(() => getTopDates(stats, 3), [stats]);
  const months = useMemo(
    () => buildCalendarMonths(detail.dateRangeStart, detail.dateRangeEnd),
    [detail.dateRangeStart, detail.dateRangeEnd],
  );
  const allDates = useMemo(
    () => enumerateDates(detail.dateRangeStart, detail.dateRangeEnd),
    [detail.dateRangeStart, detail.dateRangeEnd],
  );
  const myEntries = useMemo(() => {
    const map = new Map<string, AvailabilityEntry>();
    for (const a of detail.availabilities) if (a.userId === currentUserId) map.set(a.date, a);
    return map;
  }, [detail.availabilities, currentUserId]);
  const myStatuses = useMemo(() => new Map([...myEntries].map(([d, a]) => [d, a.status])), [myEntries]);
  const filledCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of detail.availabilities) map.set(a.userId, (map.get(a.userId) ?? 0) + 1);
    return map;
  }, [detail.availabilities]);
  const myCounts = useMemo(() => {
    const c = { AVAILABLE: 0, MAYBE: 0, UNAVAILABLE: 0 } as Record<Status, number>;
    for (const a of myEntries.values()) c[a.status]++;
    return c;
  }, [myEntries]);

  // ---------- data sync ----------
  const reload = useCallback(async () => {
    const version = versionRef.current;
    try {
      const res = await apiFetch<{ group: GroupDetail }>(`/api/groups/${groupId}`);
      // ถ้ามีการแก้ไขระหว่างรอ response ให้ทิ้งผลนี้ไป (ป้องกันข้อมูลเก่าทับ)
      if (version === versionRef.current && pendingRef.current.size === 0 && inflightRef.current === 0) {
        setDetail(res.group);
      }
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 403 || err.status === 404)) {
        toast.error("คุณไม่ได้เป็นสมาชิกของกลุ่มนี้แล้ว");
        router.replace("/dashboard");
      } else if (err instanceof ApiClientError && err.status === 401) {
        router.replace(`/?next=/groups/${groupId}`);
      }
    }
  }, [groupId, router, toast]);

  const flush = useCallback(async () => {
    timerRef.current = null;
    const entries = [...pendingRef.current.values()];
    pendingRef.current.clear();
    setHasPending(false);
    if (entries.length === 0) return;
    inflightRef.current++;
    setSavingCount((c) => c + 1);
    try {
      await apiFetch(`/api/groups/${groupId}/availability`, { method: "PUT", body: { entries } });
    } catch (err) {
      toast.error(`บันทึกไม่สำเร็จ: ${errorMessage(err)}`);
      inflightRef.current--;
      versionRef.current++;
      setSavingCount((c) => c - 1);
      await reload();
      return;
    }
    inflightRef.current--;
    setSavingCount((c) => c - 1);
  }, [groupId, reload, toast]);

  // Polling ข้อมูลเพื่อนทุก 30 วินาที (เฉพาะตอนแท็บเปิดอยู่)
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void reload();
    }, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && void reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [reload]);

  // ส่งข้อมูลที่ค้างอยู่ก่อนออกจากหน้า
  useEffect(() => {
    const pending = pendingRef.current;
    const sendBeacon = () => {
      if (pending.size === 0) return;
      const entries = [...pending.values()];
      pending.clear();
      void fetch(`/api/groups/${groupId}/availability`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
        keepalive: true,
      });
    };
    window.addEventListener("pagehide", sendBeacon);
    return () => {
      window.removeEventListener("pagehide", sendBeacon);
      if (timerRef.current) clearTimeout(timerRef.current);
      sendBeacon();
    };
  }, [groupId]);

  // ---------- actions ----------
  const queueChanges = (changes: PendingEntry[]) => {
    versionRef.current++;
    setDetail((d) => ({
      ...d,
      availabilities: changes.reduce((list, c) => applyLocal(list, currentUserId, c.date, c.status), d.availabilities),
    }));
    for (const c of changes) pendingRef.current.set(c.date, c);
    setHasPending(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void flush(), SAVE_DEBOUNCE_MS);
  };

  const handleDayClick = (date: string) => {
    if (mode === "group" || !canEdit) {
      setSelectedDate(date);
      return;
    }
    queueChanges([{ date, status: nextStatus(myStatuses.get(date) ?? null) }]);
  };

  const saveDay = async (date: string, status: Status | null, note: string | null) => {
    pendingRef.current.delete(date);
    versionRef.current++;
    try {
      await apiFetch(`/api/groups/${groupId}/availability`, {
        method: "PUT",
        body: { entries: [{ date, status, note }] },
      });
      setDetail((d) => ({ ...d, availabilities: applyLocal(d.availabilities, currentUserId, date, status, note) }));
      toast.success("บันทึกแล้ว");
      setSelectedDate(null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const patchGroup = async (body: UpdateGroupInput, successMessage: string) => {
    const res = await apiFetch<{ group: GroupDetail }>(`/api/groups/${groupId}`, { method: "PATCH", body });
    versionRef.current++;
    setDetail(res.group);
    if (res.group.isLocked) setMode("group");
    toast.success(successMessage);
  };

  const safePatch = async (body: UpdateGroupInput, successMessage: string) => {
    try {
      await patchGroup(body, successMessage);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const fillRemaining = () => {
    const changes = allDates.filter((d) => !myStatuses.has(d)).map((date) => ({ date, status: "UNAVAILABLE" as const }));
    if (changes.length === 0) return toast.info("คุณลงครบทุกวันแล้ว");
    queueChanges(changes);
    toast.success(`ตั้ง ${changes.length} วันที่เหลือเป็น “ไม่ว่าง” แล้ว`);
  };

  const inviteUrl = () => {
    const base = `${window.location.origin}/groups/${groupId}`;
    return detail.joinCode ? `${base}?code=${encodeURIComponent(detail.joinCode)}` : base;
  };

  const copySummary = async () => {
    const text = buildSummaryText(detail, stats, inviteUrl());
    if (await copyText(text)) toast.success("คัดลอกสรุปแล้ว — วางใน LINE / Discord ได้เลย");
    else toast.error("คัดลอกไม่สำเร็จ");
  };

  const shareInvite = async () => {
    const url = inviteUrl();
    const text = detail.joinCode
      ? `มาลงวันว่าง “${detail.name}” กันใน ตี้ไหนดี (กดลิงก์เข้าตี้ได้เลย): ${url}`
      : `มาลงวันว่าง “${detail.name}” กันใน ตี้ไหนดี: ${url}\n(ขอรหัสเข้าร่วมจากหัวหน้ากลุ่มนะ)`;
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: detail.name, text, url });
        return;
      } catch {
        /* ผู้ใช้กดยกเลิก → fallback คัดลอก */
      }
    }
    if (await copyText(text))
      toast.success(
        detail.joinCode
          ? "คัดลอกลิงก์เชิญแล้ว — เพื่อนกดเข้าตี้ได้ทันทีไม่ต้องกรอกรหัส"
          : "คัดลอกลิงก์เชิญแล้ว อย่าลืมบอกรหัสเข้าร่วมให้เพื่อนด้วยนะ",
      );
    else toast.error("คัดลอกไม่สำเร็จ");
  };

  const copyJoinCode = async () => {
    if (!detail.joinCode) return;
    if (await copyText(detail.joinCode)) toast.success("คัดลอกรหัสเข้าร่วมแล้ว");
    else toast.error("คัดลอกไม่สำเร็จ");
  };

  const selectedStats = selectedDate ? stats.get(selectedDate) : undefined;
  const selectedMine = selectedDate ? myEntries.get(selectedDate) : undefined;
  const saving = savingCount > 0 || hasPending;

  return (
    <div className="space-y-6">
      {/* ---------- Header ---------- */}
      <Card className="overflow-hidden">
        <StickerBalloons
          size={0.62}
          speed={1.8}
          rate={2.2}
          spin={0.85}
          parallax={0.8}
          className="w-full"
        >
          <div className="bg-gradient-to-br from-indigo-500/10 via-fuchsia-500/5 to-transparent p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <GroupStatusBadge confirmedDate={detail.confirmedDate} isLocked={detail.isLocked} />
                  {isLeader && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      <Crown className="size-3.5" /> คุณคือหัวหน้ากลุ่ม
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight break-words [text-shadow:0_0_16px_#ffffff,0_0_6px_#ffffff] sm:text-3xl dark:[text-shadow:0_0_16px_#161514,0_0_6px_#161514]">
                  {detail.name}
                </h1>
                {detail.description && (
                  <p className="text-sm whitespace-pre-line text-slate-600 [text-shadow:0_0_12px_#ffffff] dark:text-slate-300 dark:[text-shadow:0_0_12px_#161514]">
                    {detail.description}
                  </p>
                )}
                <p className="flex items-center gap-1.5 text-sm text-slate-500 [text-shadow:0_0_12px_#ffffff] dark:text-slate-300 dark:[text-shadow:0_0_12px_#161514]">
                  <CalendarRange className="size-4" /> {formatThaiRange(detail.dateRangeStart, detail.dateRangeEnd)} ·{" "}
                  {allDates.length} วัน
                </p>
                {detail.joinCode ? (
                  <div
                    data-balloons-ignore
                    className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-slate-200/80 bg-white/85 px-3 py-1.5 text-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <KeyRound className="size-3.5" /> รหัสเข้ากลุ่ม:
                    </span>
                    <span className="font-mono text-sm font-bold tracking-wider text-slate-800 select-all dark:text-slate-100">
                      {showJoinCode ? detail.joinCode : "•".repeat(Math.max(6, detail.joinCode.length))}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowJoinCode((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                      aria-label={showJoinCode ? "ซ่อนรหัสเข้ากลุ่ม" : "แสดงรหัสเข้ากลุ่ม"}
                      title={showJoinCode ? "ซ่อนรหัส" : "แสดงรหัส"}
                    >
                      {showJoinCode ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      <span>{showJoinCode ? "ซ่อน" : "แสดง"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={copyJoinCode}
                      className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                      aria-label="คัดลอกรหัสเข้ากลุ่ม"
                      title="คัดลอกรหัส"
                    >
                      <Copy className="size-3.5" />
                      <span>คัดลอก</span>
                    </button>
                  </div>
                ) : isLeader ? (
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <KeyRound className="size-3.5" />
                    กลุ่มนี้สร้างก่อนเปิดใช้การแสดงรหัส — กด “แก้ไขกลุ่ม” เพื่อตั้งรหัสใหม่ให้แสดงที่นี่ได้
                  </p>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:justify-end">
                <Button variant="secondary" size="sm" onClick={shareInvite}>
                  <Share2 className="size-4" /> ชวนเพื่อน
                </Button>
                <Button variant="secondary" size="sm" onClick={copySummary}>
                  <ClipboardCopy className="size-4" /> คัดลอกสรุป
                </Button>
                {isLeader && (
                  <>
                    <Button variant="secondary" size="sm" onClick={() => setDialog({ type: "edit" })}>
                      <Pencil className="size-4" /> แก้ไขกลุ่ม
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        safePatch(
                          { isLocked: !detail.isLocked },
                          detail.isLocked ? "เปิดรับโหวตอีกครั้งแล้ว" : "ปิดรับโหวตแล้ว",
                        )
                      }
                    >
                      {detail.isLocked ? <LockOpen className="size-4" /> : <Lock className="size-4" />}
                      {detail.isLocked ? "เปิดโหวต" : "ปิดโหวต"}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="col-span-2 !text-rose-600 hover:!bg-rose-50 sm:col-span-1 dark:!text-rose-400 dark:hover:!bg-rose-500/10"
                      onClick={() => setDialog({ type: "delete" })}
                    >
                      <Trash2 className="size-4" /> ลบกลุ่ม
                    </Button>
                  </>
                )}
              </div>
            </div>

            {detail.confirmedDate && (
              <div
                data-balloons-ignore
                className="mt-5 flex flex-col gap-3 rounded-2xl bg-emerald-600 p-4 text-white shadow-lg shadow-emerald-600/20 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <CalendarCheck2 className="size-8 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-emerald-100">วันนัดที่ยืนยันแล้ว</p>
                    <p className="text-lg font-bold">
                      {formatThaiDate(detail.confirmedDate, { weekday: "long", month: "long", year: true })}
                    </p>
                    <p className="text-xs text-emerald-100">
                      ว่าง {stats.get(detail.confirmedDate)?.available.length ?? 0}/{detail.members.length} คน
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  className="!border-white/30 !bg-white/15 !text-white hover:!bg-white/25"
                  onClick={() => setSelectedDate(detail.confirmedDate)}
                >
                  ดูรายชื่อ
                </Button>
              </div>
            )}
          </div>
        </StickerBalloons>
      </Card>

      {/* ---------- Top 3 ---------- */}
      <BestDates top={top} memberCount={detail.members.length} onSelect={setSelectedDate} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* ---------- Calendar ---------- */}
        <Card className="-mx-2 px-2.5 py-4 sm:mx-0 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setMode("group")}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition sm:flex-none ${
                  mode === "group" ? "bg-white shadow-sm dark:bg-slate-900" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <LayoutGrid className="size-4" /> ภาพรวมกลุ่ม
              </button>
              <button
                type="button"
                aria-disabled={!canEdit}
                onClick={() => {
                  if (!canEdit) {
                    toast.info(isLeader ? "กลุ่มได้ปิดโหวตแล้ว กรุณาเปิดโหวตใหม่" : "กลุ่มได้ปิดโหวตแล้ว");
                    return;
                  }
                  setMode("mine");
                }}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition sm:flex-none ${
                  !canEdit ? "opacity-50" : ""
                } ${
                  mode === "mine" && canEdit ? "bg-white shadow-sm dark:bg-slate-900" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <MousePointerClick className="size-4" /> ลงวันว่างของฉัน
              </button>
            </div>
            <div className="flex h-5 items-center gap-1.5 text-xs text-slate-500">
              {saving ? (
                <>
                  <Spinner className="size-3.5" /> กำลังบันทึก…
                </>
              ) : mode === "mine" ? (
                <>
                  <CheckCheck className="size-3.5 text-emerald-500" /> บันทึกอัตโนมัติ
                </>
              ) : null}
            </div>
          </div>

          {!canEdit && (
            <p className="mb-4 flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Lock className="size-4" /> กลุ่มนี้ปิดรับโหวตแล้ว ดูผลได้อย่างเดียว
            </p>
          )}

          {mode === "mine" ? (
            <div className="mb-4 space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                แตะวันเพื่อสลับสถานะ:{" "}
                <span className={STATUS_META.AVAILABLE.text}>ว่าง</span> →{" "}
                <span className={STATUS_META.MAYBE.text}>อาจจะ</span> →{" "}
                <span className={STATUS_META.UNAVAILABLE.text}>ไม่ว่าง</span> → ล้างค่า · กดไอคอนคนมุมขวาบนของแต่ละวันเพื่อดูว่าใครว่างและเพิ่มหมายเหตุ
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(STATUS_META) as Status[]).map((s) => (
                  <span
                    key={s}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${STATUS_META[s].soft}`}
                  >
                    <StatusIcon status={s} className="size-3.5" /> {STATUS_META[s].short} {myCounts[s]}
                  </span>
                ))}
                <span className="text-xs text-slate-500">
                  ยังไม่ลง {allDates.length - myEntries.size}
                </span>
                <div className="ml-auto flex gap-1.5">
                  <Button size="sm" variant="ghost" onClick={fillRemaining}>
                    ที่เหลือ = ไม่ว่าง
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => myEntries.size > 0 && setDialog({ type: "clear" })}
                    disabled={myEntries.size === 0}
                  >
                    <Eraser className="size-4" /> ล้างทั้งหมด
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span>แตะวันเพื่อดูว่าใครว่าง</span>
              <span className="flex items-center gap-1.5">
                น้อย
                {HEAT_LEGEND.map((cls, i) => (
                  <span key={i} className={`size-4 rounded ${cls}`} />
                ))}
                มาก
              </span>
              <span className="flex items-center gap-1">
                <span className="size-2 rounded-full bg-emerald-500" /> จุด = สถานะของคุณ
              </span>
            </div>
          )}

          <CalendarHeatmap
            months={months}
            rangeStart={detail.dateRangeStart}
            rangeEnd={detail.dateRangeEnd}
            stats={stats}
            memberCount={detail.members.length}
            myStatuses={myStatuses}
            mode={mode}
            confirmedDate={detail.confirmedDate}
            today={today}
            onDayClick={handleDayClick}
            onViewDetail={setSelectedDate}
          />
        </Card>

        {/* ---------- Members ---------- */}
        <div className="space-y-6">
          <MemberList
            members={detail.members}
            currentUserId={currentUserId}
            isLeader={isLeader}
            filledCount={filledCount}
            totalDays={allDates.length}
            onRemove={(member) => setDialog({ type: "remove", member })}
            onLeave={() => setDialog({ type: "leave" })}
          />
        </div>
      </div>

      {/* ---------- Modals ---------- */}
      {selectedDate && selectedStats && (
        <DayDetailModal
          key={selectedDate}
          stats={selectedStats}
          memberCount={detail.members.length}
          myStatus={selectedMine?.status ?? null}
          myNote={selectedMine?.note ?? null}
          canEdit={canEdit}
          isLeader={isLeader}
          isConfirmed={detail.confirmedDate === selectedDate}
          onClose={() => setSelectedDate(null)}
          onSave={(status, note) => saveDay(selectedDate, status, note)}
          onConfirm={async () => {
            await safePatch(
              { confirmedDate: selectedDate, isLocked: true },
              `ล็อกวันนัด ${formatThaiDate(selectedDate)} เรียบร้อย`,
            );
            setSelectedDate(null);
          }}
          onUnconfirm={() => safePatch({ confirmedDate: null, isLocked: false }, "ยกเลิกวันนัดและเปิดโหวตอีกครั้งแล้ว")}
        />
      )}

      {dialog?.type === "edit" && (
        <EditGroupModal
          group={detail}
          onClose={() => setDialog(null)}
          onSave={(input) => patchGroup(input, "บันทึกการแก้ไขกลุ่มแล้ว")}
        />
      )}

      {dialog?.type === "remove" && (
        <ConfirmDialog
          danger
          title="ลบสมาชิกออกจากกลุ่ม?"
          message={
            <>
              ต้องการลบ <b>{dialog.member.displayName}</b> ออกจากกลุ่มนี้ใช่ไหม? ข้อมูลวันว่างของเขาในกลุ่มนี้จะถูกลบด้วย
            </>
          }
          confirmLabel="ลบสมาชิก"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            try {
              await apiFetch(`/api/groups/${groupId}/members/${dialog.member.userId}`, { method: "DELETE" });
              versionRef.current++;
              setDetail((d) => ({
                ...d,
                members: d.members.filter((m) => m.userId !== dialog.member.userId),
                availabilities: d.availabilities.filter((a) => a.userId !== dialog.member.userId),
              }));
              toast.success(`ลบ ${dialog.member.displayName} ออกจากกลุ่มแล้ว`);
              setDialog(null);
            } catch (err) {
              toast.error(errorMessage(err));
            }
          }}
        />
      )}

      {dialog?.type === "leave" && (
        <ConfirmDialog
          danger
          title="ออกจากกลุ่ม?"
          message="ข้อมูลวันว่างของคุณในกลุ่มนี้จะถูกลบ และต้องใช้รหัสเข้าร่วมหากต้องการกลับเข้ามาใหม่"
          confirmLabel="ออกจากกลุ่ม"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            try {
              await apiFetch(`/api/groups/${groupId}/members/${currentUserId}`, { method: "DELETE" });
              toast.info("ออกจากกลุ่มแล้ว");
              router.replace("/dashboard");
              router.refresh();
            } catch (err) {
              toast.error(errorMessage(err));
            }
          }}
        />
      )}

      {dialog?.type === "clear" && (
        <ConfirmDialog
          danger
          title="ล้างวันว่างทั้งหมดของคุณ?"
          message={`จะล้างสถานะที่ลงไว้ทั้งหมด ${myEntries.size} วันในกลุ่มนี้`}
          confirmLabel="ล้างทั้งหมด"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            queueChanges([...myEntries.keys()].map((date) => ({ date, status: null })));
            setDialog(null);
          }}
        />
      )}

      {dialog?.type === "delete" && (
        <ConfirmDialog
          danger
          title="ลบกลุ่มนี้ถาวร?"
          message={
            <>
              ต้องการลบกลุ่ม <b>{detail.name}</b> ใช่ไหม? สมาชิกและข้อมูลวันว่างทั้งหมดในกลุ่มนี้จะถูกลบถาวรและไม่สามารถกู้คืนได้
            </>
          }
          confirmLabel="ลบกลุ่ม"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            try {
              await apiFetch(`/api/groups/${groupId}`, { method: "DELETE" });
              pendingRef.current.clear();
              if (timerRef.current) clearTimeout(timerRef.current);
              setDialog(null);
              toast.success("ลบกลุ่มเรียบร้อยแล้ว");
              router.push("/dashboard");
              router.refresh();
            } catch (err) {
              toast.error(errorMessage(err));
            }
          }}
        />
      )}
    </div>
  );
}
