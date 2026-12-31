"use client";

import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Modal } from "./Modal";
import { Button, Field, FormError, inputClass } from "./ui";
import { diffDays, isValidDateKey } from "@/lib/dates";
import { firstIssue, updateGroupSchema, validateDateRange, type UpdateGroupInput } from "@/lib/validation";
import type { GroupDetail } from "@/lib/types";

export function EditGroupModal({
  group,
  onClose,
  onSave,
}: {
  group: GroupDetail;
  onClose: () => void;
  onSave: (input: UpdateGroupInput) => Promise<void>;
}) {
  const [name, setName] = useState(group.name);
  const [description, setDescription] = useState(group.description ?? "");
  const [start, setStart] = useState(group.dateRangeStart);
  const [end, setEnd] = useState(group.dateRangeEnd);
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shrinking = start > group.dateRangeStart || end < group.dateRangeEnd;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const input: UpdateGroupInput = {
      name,
      description: description.trim() || null,
      dateRangeStart: start,
      dateRangeEnd: end,
      ...(joinCode ? { joinCode } : {}),
    };
    const parsed = updateGroupSchema.safeParse(input);
    if (!parsed.success) return setError(firstIssue(parsed.error));
    if (isValidDateKey(start) && isValidDateKey(end)) {
      const rangeErr = validateDateRange(start, end);
      if (rangeErr) return setError(rangeErr);
    }
    setLoading(true);
    try {
      await onSave(parsed.data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
      setLoading(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="แก้ไขกลุ่ม"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            ยกเลิก
          </Button>
          <Button type="submit" form="edit-group-form" loading={loading}>
            บันทึก
          </Button>
        </>
      }
    >
      <form id="edit-group-form" onSubmit={submit} className="space-y-4">
        <Field label="ชื่อกลุ่ม" htmlFor="eg-name">
          <input id="eg-name" className={inputClass} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="รายละเอียด" htmlFor="eg-desc">
          <textarea
            id="eg-desc"
            rows={2}
            className={`${inputClass} resize-none`}
            value={description}
            maxLength={500}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
          <Field label="ตั้งแต่วันที่" htmlFor="eg-start">
            <input
              id="eg-start"
              type="date"
              className={`${inputClass} min-w-0 max-w-full`}
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </Field>
          <Field label="ถึงวันที่" htmlFor="eg-end">
            <input
              id="eg-end"
              type="date"
              className={`${inputClass} min-w-0 max-w-full`}
              value={end}
              min={start}
              onChange={(e) => setEnd(e.target.value)}
            />
          </Field>
        </div>
        {isValidDateKey(start) && isValidDateKey(end) && diffDays(start, end) >= 0 && (
          <p className="text-xs text-slate-500">เปิดให้โหวตทั้งหมด {diffDays(start, end) + 1} วัน</p>
        )}
        {shrinking && (
          <p className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            <TriangleAlert className="size-4 shrink-0" />
            ข้อมูลวันว่างที่อยู่นอกช่วงวันที่ใหม่จะถูกลบ
          </p>
        )}
        <Field label="เปลี่ยนรหัสเข้าร่วม (ไม่บังคับ)" htmlFor="eg-code" hint="เว้นว่างไว้หากไม่ต้องการเปลี่ยน">
          <input
            id="eg-code"
            autoComplete="off"
            className={`${inputClass} font-mono tracking-wider`}
            value={joinCode}
            maxLength={64}
            placeholder="รหัสใหม่"
            onChange={(e) => setJoinCode(e.target.value)}
          />
        </Field>
        <FormError message={error} />
      </form>
    </Modal>
  );
}
