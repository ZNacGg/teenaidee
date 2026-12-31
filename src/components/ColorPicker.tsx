"use client";

import { Check } from "lucide-react";
import { AVATAR_COLORS } from "@/lib/constants";

export function ColorPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const isCustom = !AVATAR_COLORS.includes(value.toLowerCase());
  return (
    <div className="flex flex-wrap gap-2">
      {AVATAR_COLORS.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          className={`inline-flex size-9 items-center justify-center rounded-full transition hover:scale-110 ${
            value.toLowerCase() === c ? "ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900" : ""
          }`}
          style={{ backgroundColor: c }}
          aria-label={`เลือกสี ${c}`}
        >
          {value.toLowerCase() === c && <Check className="size-4 text-white" />}
        </button>
      ))}
      <label
        className={`relative inline-flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)] transition hover:scale-110 ${
          isCustom ? "ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900" : ""
        }`}
        title="เลือกสีเอง"
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label="เลือกสีเอง"
        />
      </label>
    </div>
  );
}
