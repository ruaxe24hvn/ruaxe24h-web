"use client";

import { useState, useTransition } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { toggleSectionVisibilityAction } from "@/app/admin/actions/sections";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_CARD } from "@/lib/admin-helpers";
import type { GlobalSectionKey } from "@/lib/default-data";
import type { PageSectionRow } from "@/types/database";

function ToggleSwitch({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-60 ${
        checked ? "bg-navy" : "bg-slate-300"
      }`}
    >
      <span
        className={`inline-block size-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function GlobalChromeSwitches({
  initialSections,
}: {
  initialSections: readonly PageSectionRow[];
}) {
  const [sections, setSections] = useState<PageSectionRow[]>([...initialSections]);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggle(sec: PageSectionRow, field: "show_desktop" | "show_mobile") {
    const updated: PageSectionRow = { ...sec, [field]: !sec[field] };
    setFeedback(null);
    setSections((prev) => prev.map((item) => (item.key === sec.key ? updated : item)));
    startTransition(async () => {
      const res = await toggleSectionVisibilityAction({
        key: updated.key as GlobalSectionKey,
        page: "global",
        label: updated.label,
        sort_order: updated.sort_order,
        show_desktop: updated.show_desktop,
        show_mobile: updated.show_mobile,
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) {
        setSections((prev) => prev.map((item) => (item.key === sec.key ? sec : item)));
      }
    });
  }

  return (
    <section className={`${ADMIN_CARD} overflow-hidden p-0`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-alt px-5 py-3.5">
        <div>
          <h2 className="text-base font-extrabold text-navy">
            Hiển thị khung toàn trang (Header / Footer / Nút nổi)
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Bật/tắt độc lập trên Máy tính và Di động cho 3 thành phần dùng chung toàn website (lưu trực tiếp vào bảng page_sections).
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-navy shadow-xs">
          {sections.length} thành phần
        </span>
      </div>

      {feedback ? (
        <div className="border-b border-line px-5 py-3">
          <AdminFeedback feedback={feedback} />
        </div>
      ) : null}

      <ul className="divide-y divide-line">
        {sections.map((sec) => (
          <li
            key={sec.key}
            className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="text-sm font-bold text-navy">{sec.label}</p>
              <p className="font-mono text-xs text-muted">{sec.key}</p>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex min-h-11 items-center gap-2.5 text-xs font-bold text-navy">
                <Monitor className="size-4 text-accent" aria-hidden="true" />
                <span>Máy tính</span>
                <ToggleSwitch
                  checked={sec.show_desktop}
                  disabled={isPending}
                  label={`Hiển thị máy tính: ${sec.label}`}
                  onToggle={() => handleToggle(sec, "show_desktop")}
                />
              </label>
              <label className="inline-flex min-h-11 items-center gap-2.5 text-xs font-bold text-navy">
                <Smartphone className="size-4 text-accent" aria-hidden="true" />
                <span>Di động</span>
                <ToggleSwitch
                  checked={sec.show_mobile}
                  disabled={isPending}
                  label={`Hiển thị di động: ${sec.label}`}
                  onToggle={() => handleToggle(sec, "show_mobile")}
                />
              </label>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
