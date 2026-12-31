"use client";

import { Check, Search, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import { Button, Field, FormError, Spinner, inputClass } from "./ui";
import { apiFetch, errorMessage } from "@/lib/client-api";
import { firstIssue, joinGroupSchema } from "@/lib/validation";
import type { GroupSearchResult } from "@/lib/types";

export function JoinGroupModal({ onClose, onJoined }: { onClose: () => void; onJoined: (groupId: string) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GroupSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<GroupSearchResult | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const q = query.trim();

  // ค้นหากลุ่มแบบ debounce
  useEffect(() => {
    if (!q || selected) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await apiFetch<{ groups: GroupSearchResult[] }>(`/api/groups/search?q=${encodeURIComponent(q)}`);
        if (!cancelled) setResults(res.groups);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q, selected]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const input = selected ? { groupId: selected.id, joinCode } : { groupName: query, joinCode };
    const parsed = joinGroupSchema.safeParse(input);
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

  const showResults = q.length > 0 && !selected;

  return (
    <Modal
      open
      onClose={onClose}
      title="เข้าร่วมกลุ่ม"
      description="ค้นหาชื่อกลุ่ม แล้วกรอกรหัสเข้าร่วมที่ได้จากหัวหน้ากลุ่ม"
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
        <Field label="ชื่อกลุ่ม" htmlFor="jg-name">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              id="jg-name"
              autoFocus
              autoComplete="off"
              className={`${inputClass} pl-9`}
              placeholder="พิมพ์ชื่อกลุ่ม เช่น หมูกระทะ"
              value={query}
              maxLength={60}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(null);
              }}
            />
            {searching && <Spinner className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-400" />}
          </div>
        </Field>

        {showResults && results.length > 0 && (
          <ul className="max-h-56 space-y-1 overflow-y-auto rounded-2xl border border-slate-200 p-1.5 dark:border-slate-800">
            {results.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(g);
                    setQuery(g.name);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Users className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{g.name}</span>
                    <span className="block text-xs text-slate-500">
                      หัวหน้า {g.leaderName} · {g.memberCount} คน
                    </span>
                  </span>
                  {g.isMember && <span className="text-xs font-medium text-emerald-600">เป็นสมาชิกแล้ว</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        {showResults && !searching && results.length === 0 && (
          <p className="text-xs text-slate-500">ไม่พบกลุ่มที่ชื่อคล้ายกัน — ลองพิมพ์ชื่อเต็มแล้วกรอกรหัสได้เลย</p>
        )}
        {selected && (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
            <Check className="size-4" /> เลือกกลุ่ม “{selected.name}” (หัวหน้า {selected.leaderName})
          </p>
        )}

        <Field label="รหัสเข้าร่วม" htmlFor="jg-code">
          <input
            id="jg-code"
            autoComplete="off"
            className={`${inputClass} font-mono tracking-wider`}
            placeholder="รหัสจากหัวหน้ากลุ่ม"
            value={joinCode}
            maxLength={64}
            onChange={(e) => setJoinCode(e.target.value)}
          />
        </Field>
        <FormError message={error} />
      </form>
    </Modal>
  );
}
