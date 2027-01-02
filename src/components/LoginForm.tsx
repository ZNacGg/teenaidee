"use client";

import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ColorPicker } from "./ColorPicker";
import { Avatar, Button, Field, FormError, inputClass } from "./ui";
import { useToast } from "./ToastProvider";
import { AVATAR_COLORS } from "@/lib/constants";
import { apiFetch, errorMessage } from "@/lib/client-api";
import { firstIssue, loginSchema } from "@/lib/validation";
import type { PublicUser } from "@/lib/types";

type LoginResponse = { needsProfile: true } | { user: PublicUser; isNew: boolean };

export function LoginForm({ next }: { next: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState<"username" | "profile">("username");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[9]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const input =
      step === "username" ? { username } : { username, displayName, avatarColor };
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) return setError(firstIssue(parsed.error));
    if (step === "profile" && !parsed.data.displayName) return setError("กรุณากรอกชื่อเล่น");

    setLoading(true);
    try {
      const res = await apiFetch<LoginResponse>("/api/auth/login", { method: "POST", body: parsed.data });
      if ("needsProfile" in res) {
        setStep("profile");
        if (!displayName) setDisplayName(parsed.data.username);
        setLoading(false);
        return;
      }
      toast.success(res.isNew ? `ยินดีต้อนรับ ${res.user.displayName}` : `ยินดีต้อนรับกลับ ${res.user.displayName}`);
      router.replace(next ?? "/dashboard");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {step === "username" ? (
        <>
          <Field label="ชื่อผู้ใช้ (username)" htmlFor="username" hint="ใช้ a-z, 0-9, _ หรือ . — ครั้งหน้ากรอกชื่อนี้ก็เข้าได้เลย">
            <input
              id="username"
              autoFocus
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className={inputClass}
              placeholder="เช่น ton.za"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={30}
            />
          </Field>
          <FormError message={error} />
          <Button type="submit" loading={loading} className="w-full">
            เข้าสู่ระบบ / เริ่มใช้งาน <ArrowRight className="size-4" />
          </Button>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-2xl bg-[#f6f4f0] p-3.5 text-sm text-[#343433] dark:bg-[#1f1e1c] dark:text-[#e5e3de]">
            <Sparkles className="size-4.5 shrink-0 text-[#ff5310]" />
            <p>
              ยังไม่มีบัญชี <b>@{username.trim().toLowerCase()}</b> — ตั้งชื่อเล่นและสีประจำตัวก่อนเริ่มใช้งาน
            </p>
          </div>
          <Field label="ชื่อเล่นที่แสดงในกลุ่ม" htmlFor="displayName">
            <div className="flex items-center gap-3">
              <Avatar name={displayName || "?"} color={avatarColor} />
              <input
                id="displayName"
                autoFocus
                className={inputClass}
                placeholder="เช่น ต้น"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={30}
              />
            </div>
          </Field>
          <Field label="สีประจำตัว">
            <ColorPicker value={avatarColor} onChange={setAvatarColor} />
          </Field>
          <FormError message={error} />
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setStep("username");
                setError(null);
              }}
              disabled={loading}
            >
              <ArrowLeft className="size-4" />
            </Button>
            <Button type="submit" loading={loading} className="flex-1">
              สร้างบัญชีและเข้าใช้งาน
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
