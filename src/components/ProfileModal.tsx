"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ColorPicker } from "./ColorPicker";
import { Modal } from "./Modal";
import { Avatar, Button, Field, FormError, inputClass } from "./ui";
import { useToast } from "./ToastProvider";
import { apiFetch, errorMessage } from "@/lib/client-api";
import { firstIssue, updateProfileSchema } from "@/lib/validation";
import type { PublicUser } from "@/lib/types";

/** ต้อง mount เมื่อเปิดเท่านั้น (state เริ่มจากค่า user ปัจจุบัน) */
export function ProfileModal({ user, onClose }: { user: PublicUser; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [avatarColor, setAvatarColor] = useState(user.avatarColor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = updateProfileSchema.safeParse({ displayName, avatarColor });
    if (!parsed.success) return setError(firstIssue(parsed.error));
    setLoading(true);
    try {
      await apiFetch("/api/auth/me", { method: "PATCH", body: parsed.data });
      toast.success("บันทึกโปรไฟล์แล้ว");
      onClose();
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="แก้ไขโปรไฟล์"
      description={`@${user.username}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            ยกเลิก
          </Button>
          <Button type="submit" form="profile-form" loading={loading}>
            บันทึก
          </Button>
        </>
      }
    >
      <form id="profile-form" onSubmit={save} className="space-y-5">
        <div className="flex justify-center py-2">
          <Avatar name={displayName || "?"} color={avatarColor} size="lg" />
        </div>
        <Field label="ชื่อเล่น" htmlFor="profile-name">
          <input
            id="profile-name"
            className={inputClass}
            value={displayName}
            maxLength={30}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </Field>
        <Field label="สีประจำตัว">
          <ColorPicker value={avatarColor} onChange={setAvatarColor} />
        </Field>
        <FormError message={error} />
      </form>
    </Modal>
  );
}
