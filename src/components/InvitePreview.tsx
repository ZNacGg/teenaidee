"use client";

import { CalendarRange, Crown, KeyRound, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GroupStatusBadge } from "./GroupCard";
import { Button, Card, Field, FormError, buttonClass, inputClass } from "./ui";
import { useToast } from "./ToastProvider";
import { apiFetch, errorMessage } from "@/lib/client-api";
import { formatThaiRange } from "@/lib/dates";
import type { GroupPreview } from "@/lib/types";

/** หน้าที่แสดงเมื่อผู้ใช้เปิดลิงก์เชิญแต่ยังไม่ได้เป็นสมาชิก */
export function InvitePreview({ preview, initialError = null }: { preview: GroupPreview; initialError?: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!joinCode) return setError("กรุณากรอกรหัสเข้าร่วม");
    setLoading(true);
    try {
      await apiFetch("/api/groups/join", { method: "POST", body: { groupId: preview.id, joinCode } });
      toast.success("เข้าร่วมกลุ่มเรียบร้อย! อย่าลืมลงวันว่างนะ");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <Card className="p-6 sm:p-8">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#ff5310] text-white">
          <Users className="size-6" />
        </span>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">คุณได้รับคำเชิญเข้าร่วมกลุ่ม</p>
        <h1 className="mt-1 text-2xl font-extrabold break-words">{preview.name}</h1>
        {preview.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{preview.description}</p>}
        <div className="mt-4 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
          <p className="flex items-center gap-2">
            <Crown className="size-4 text-amber-500" /> หัวหน้ากลุ่ม: {preview.leaderName}
          </p>
          <p className="flex items-center gap-2">
            <Users className="size-4" /> สมาชิก {preview.memberCount} คน
          </p>
          <p className="flex items-center gap-2">
            <CalendarRange className="size-4" /> {formatThaiRange(preview.dateRangeStart, preview.dateRangeEnd)}
          </p>
          <div className="pt-1">
            <GroupStatusBadge confirmedDate={preview.confirmedDate} isLocked={preview.isLocked} />
          </div>
        </div>

        <form onSubmit={join} className="mt-6 space-y-4">
          <Field label="รหัสเข้าร่วม" htmlFor="invite-code" hint="ขอรหัสจากหัวหน้ากลุ่ม">
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <input
                id="invite-code"
                autoFocus
                autoComplete="off"
                className={`${inputClass} pl-9 font-mono tracking-wider`}
                value={joinCode}
                maxLength={64}
                onChange={(e) => setJoinCode(e.target.value)}
              />
            </div>
          </Field>
          <FormError message={error} />
          <Button type="submit" loading={loading} className="w-full">
            เข้าร่วมกลุ่ม
          </Button>
          <Link href="/dashboard" className={`${buttonClass("ghost")} w-full`}>
            กลับไปหน้ากลุ่มของฉัน
          </Link>
        </form>
      </Card>
    </div>
  );
}
