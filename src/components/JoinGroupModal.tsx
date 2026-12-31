"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";
import { Modal } from "./Modal";
import { Button, Field, FormError, inputClass } from "./ui";
import { apiFetch, errorMessage } from "@/lib/client-api";
import { firstIssue, joinGroupSchema } from "@/lib/validation";

export function JoinGroupModal({ onClose, onJoined }: { onClose: () => void; onJoined: (groupId: string) => void }) {
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = joinGroupSchema.safeParse({ joinCode });
    if (!parsed.success) return setError(firstIssue(parsed.error));
    setLoading(true);
    try {
      const res = await apiFetch<{ groupId: string }>("/api/groups/join", { method: "POST", body: parsed.data });
      onJoined(res.groupId);
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="เข้าร่วมกลุ่ม"
      description="กรอกรหัสเข้าร่วมที่ได้จากหัวหน้ากลุ่ม"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            ยกเลิก
          </Button>
          <Button type="submit" form="join-group-form" loading={loading}>
            เข้าร่วม
          </Button>
        </>
      }
    >
      <form id="join-group-form" onSubmit={submit} className="space-y-4">
        <Field label="รหัสเข้าร่วมกลุ่ม" htmlFor="jg-code" hint="ไม่แยกตัวพิมพ์เล็ก-ใหญ่ (เช่น AB12CD)">
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              id="jg-code"
              autoFocus
              autoComplete="off"
              className={`${inputClass} pl-9 font-mono tracking-wider uppercase`}
              placeholder="กรอกรหัสจากหัวหน้ากลุ่ม"
              value={joinCode}
              maxLength={64}
              onChange={(e) => setJoinCode(e.target.value)}
            />
          </div>
        </Field>
        <FormError message={error} />
      </form>
    </Modal>
  );
}
