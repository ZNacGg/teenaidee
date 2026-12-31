"use client";

import { Dices, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Modal } from "./Modal";
import { Button, Field, FormError, inputClass } from "./ui";
import { addDays, dateParts, diffDays, localTodayKey } from "@/lib/dates";
import { createGroupSchema, firstIssue } from "@/lib/validation";
import { apiFetch, errorMessage } from "@/lib/client-api";

function randomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const arr = new Uint32Array(6);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
}

/** mount เฉพาะตอนเปิด เพื่อให้ค่าเริ่มต้น (วันนี้) คำนวณบน client */
export function CreateGroupModal({ onClose, onCreated }: { onClose: () => void; onCreated: (groupId: string) => void }) {
  const today = localTodayKey();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(addDays(today, 13));
  const [joinCode, setJoinCode] = useState(randomCode);
  const [showCode, setShowCode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    {
      label: "สุดสัปดาห์นี้",
      apply: () => {
        const wd = dateParts(today).weekday;
        const sat = wd === 0 ? addDays(today, -1) : addDays(today, 6 - wd);
        const s = sat < today ? today : sat;
        setStart(s);
        setEnd(addDays(sat, 1));
      },
    },
    {
      label: "1 สัปดาห์",
      apply: () => {
        setStart(today);
        setEnd(addDays(today, 6));
      },
    },
    {
      label: "2 สัปดาห์",
      apply: () => {
        setStart(today);
        setEnd(addDays(today, 13));
      },
    },
    {
      label: "1 เดือน",
      apply: () => {
        setStart(today);
        setEnd(addDays(today, 29));
      },
    },
  ];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = createGroupSchema.safeParse({
      name,
      description: description || undefined,
      dateRangeStart: start,
      dateRangeEnd: end,
      joinCode,
    });
    if (!parsed.success) return setError(firstIssue(parsed.error));
    setLoading(true);
    try {
      const res = await apiFetch<{ groupId: string }>("/api/groups", { method: "POST", body: parsed.data });
      onCreated(res.groupId);
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  const days = start && end ? diffDays(start, end) + 1 : 0;

  return (
    <Modal
      open
      onClose={onClose}
      title="สร้างกลุ่มใหม่"
      description="ตั้งชื่อตี้ เลือกช่วงวันที่ให้เพื่อนโหวต แล้วตั้งรหัสเข้ากลุ่ม"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            ยกเลิก
          </Button>
          <Button type="submit" form="create-group-form" loading={loading}>
            สร้างกลุ่ม
          </Button>
        </>
      }
    >
      <form id="create-group-form" onSubmit={submit} className="space-y-4">
        <Field label="ชื่อกลุ่ม / กิจกรรม" htmlFor="cg-name">
          <input
            id="cg-name"
            autoFocus
            className={inputClass}
            placeholder="เช่น หมูกระทะเสาร์นี้, ทริปเขาใหญ่"
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="รายละเอียด (ไม่บังคับ)" htmlFor="cg-desc">
          <textarea
            id="cg-desc"
            rows={2}
            className={`${inputClass} resize-none`}
            placeholder="เช่น ร้านแถวลาดพร้าว หารกันคนละ 300"
            value={description}
            maxLength={500}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={p.apply}
                className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/10"
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
            <Field label="ตั้งแต่วันที่" htmlFor="cg-start">
              <input
                id="cg-start"
                type="date"
                className={`${inputClass} min-w-0 max-w-full`}
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </Field>
            <Field label="ถึงวันที่" htmlFor="cg-end">
              <input
                id="cg-end"
                type="date"
                className={`${inputClass} min-w-0 max-w-full`}
                value={end}
                min={start}
                onChange={(e) => setEnd(e.target.value)}
              />
            </Field>
          </div>
          {days > 0 && <p className="text-xs text-slate-500">เปิดให้โหวตทั้งหมด {days} วัน</p>}
        </div>

        <Field label="รหัสเข้าร่วมกลุ่ม" htmlFor="cg-code" hint="ส่งรหัสนี้ให้เพื่อนพร้อมลิงก์เชิญ (ระบบเก็บแบบเข้ารหัส จะดูย้อนหลังไม่ได้ — จดไว้ด้วยนะ)">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="cg-code"
                type={showCode ? "text" : "password"}
                className={`${inputClass} pr-10 font-mono tracking-wider`}
                value={joinCode}
                maxLength={64}
                onChange={(e) => setJoinCode(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                aria-label={showCode ? "ซ่อนรหัส" : "แสดงรหัส"}
              >
                {showCode ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <Button variant="secondary" onClick={() => setJoinCode(randomCode())} title="สุ่มรหัสใหม่">
              <Dices className="size-4" />
            </Button>
          </div>
        </Field>
        <FormError message={error} />
      </form>
    </Modal>
  );
}
