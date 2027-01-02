"use client";

import { LayoutGrid, LogOut, UserPen } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProfileModal } from "./ProfileModal";
import { Avatar } from "./ui";
import { useToast } from "./ToastProvider";
import { apiFetch, errorMessage } from "@/lib/client-api";
import type { PublicUser } from "@/lib/types";

export function UserMenu({ user }: { user: PublicUser }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const logout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      toast.info("ออกจากระบบแล้ว");
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- ล้าง Client Router Cache และ state ของบัญชีเก่าทั้งหมด
      window.location.assign("/");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const itemCls =
    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-slate-100 dark:hover:bg-slate-800";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full p-0.5 pr-0.5 transition hover:bg-slate-200/70 sm:pr-3 dark:hover:bg-slate-800"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar name={user.displayName} color={user.avatarColor} size="sm" className="!ring-0" />
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">{user.displayName}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 animate-toast-in rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-3 px-3 py-2.5">
            <Avatar name={user.displayName} color={user.avatarColor} />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.displayName}</p>
              <p className="truncate text-xs text-slate-500">@{user.username}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
          <Link href="/dashboard" className={itemCls} onClick={() => setOpen(false)} role="menuitem">
            <LayoutGrid className="size-4" /> กลุ่มของฉัน
          </Link>
          <button
            type="button"
            className={itemCls}
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setProfileOpen(true);
            }}
          >
            <UserPen className="size-4" /> แก้ไขโปรไฟล์
          </button>
          <button type="button" className={`${itemCls} text-rose-600 dark:text-rose-400`} onClick={logout} role="menuitem">
            <LogOut className="size-4" /> ออกจากระบบ
          </button>
        </div>
      )}

      {profileOpen && <ProfileModal user={user} onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
