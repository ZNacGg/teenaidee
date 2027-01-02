"use client";

import { X } from "lucide-react";
import { useEffect, useId } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "md" | "lg";
}

/** Modal ที่เป็น bottom-sheet บนมือถือ และ dialog กลางจอบนเดสก์ท็อป (render ผ่าน Portal เพื่อไม่ให้ถูก ancestor ที่มี backdrop-filter ดัก position: fixed) */
export function Modal({ open, onClose, title, description, children, footer, size = "md" }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 animate-fade-in bg-black/45 backdrop-blur-xs" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex max-h-[92dvh] w-full animate-slide-up flex-col rounded-t-3xl border border-[#efeeeb] bg-white shadow-2xl sm:rounded-3xl dark:border-[#262523] dark:bg-[#161514] ${
          size === "lg" ? "sm:max-w-2xl" : "sm:max-w-md"
        }`}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#e5e3de] sm:hidden dark:bg-[#32302d]" />
        <div className="flex items-start gap-3 px-5 pt-4 pb-3 sm:px-6 sm:pt-5">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-bold leading-snug">
              {title}
            </h2>
            {description && <div className="mt-1 text-sm text-[#6b6966] dark:text-[#9c9a95]">{description}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-1 rounded-full p-2 text-[#848281] transition hover:bg-[#f6f4f0] hover:text-[#171717] dark:hover:bg-[#242321] dark:hover:text-[#f5f4f1]"
            aria-label="ปิด"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>
        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-[#f2f0ed] px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:py-4 dark:border-[#242321]">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
