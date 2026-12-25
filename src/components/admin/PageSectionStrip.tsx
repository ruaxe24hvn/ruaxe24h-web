"use client";

import { useState, useTransition } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { toggleSectionVisibilityAction } from "@/app/admin/actions/sections";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_CARD } from "@/lib/admin-helpers";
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

interface PageSectionStripProps {
  title?: string;
  description?: string;
  sections: readonly PageSectionRow[];
  onSectionUpdated: (updated: PageSectionRow) => void;
}

export default function PageSectionStrip({
  title = "Bật / tắt nhanh từng khối hiển thị trên trang",
  description = "Thứ tự từ trên xuống dưới đúng theo bố cục ngoài website. Gạt công tắc để ẩn/hiện độc lập trên Máy tính và Di động.",
  sections,
  onSectionUpdated,
}: PageSectionStripProps) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggle(sec: PageSectionRow, field: "show_desktop" | "show_mobile") {
    const updated: PageSectionRow = { ...sec, [field]: !sec[field] };
    setFeedback(null);
    onSectionUpdated(updated);
    startTransition(async () => {
      const res = await toggleSectionVisibilityAction({
        key: updated.key,
        page: updated.page,
        label: updated.label,
        sort_order: updated.sort_order,
        show_desktop: updated.show_desktop,
        show_mobile: updated.show_mobile,
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) onSectionUpdated(sec);
    });
  }

  if (sections.length === 0) return null;

  return (
    <section className={`${ADMIN_CARD} overflow-hidden p-0`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-alt px-5 py-3.5">
        <div>
          <h3 className="text-sm font-extrabold text-navy">{title}</h3>
          <p className="mt-0.5 text-xs text-muted">{description}</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-navy shadow-xs">
          {sections.length} khối
        </span>
      </div>

      {feedback ? (
        <div className="border-b border-line px-5 py-3">
          <AdminFeedback feedback={feedback} />
        </div>
      ) : null}

      <ul className="divide-y divide-line">
        {sections.map((sec, idx) => (
          <li
            key={sec.key}
            className="flex flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-xs font-extrabold text-accent">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-navy">{sec.label}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      sec.show_desktop
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {sec.show_desktop ? "Desktop: Hiện" : "Desktop: Ẩn"}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      sec.show_mobile
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {sec.show_mobile ? "Mobile: Hiện" : "Mobile: Ẩn"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-navy">
                <Monitor className="size-4 text-accent" aria-hidden="true" />
                <span>Máy tính</span>
                <ToggleSwitch
                  checked={sec.show_desktop}
                  disabled={isPending}
                  label={`Hiển thị máy tính: ${sec.label}`}
                  onToggle={() => handleToggle(sec, "show_desktop")}
                />
              </label>
              <label className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-navy">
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
