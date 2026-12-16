"use client";

import { useState, useTransition } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { toggleSectionVisibilityAction } from "@/app/admin/actions/sections";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_CARD } from "@/lib/admin-helpers";
import type { PageSectionRow } from "@/types/database";

const PAGE_GROUPS = [
  { key: "global", label: "Toàn site" },
  { key: "home", label: "Trang chủ" },
  { key: "product", label: "Sản phẩm" },
  { key: "shop", label: "Cửa hàng" },
  { key: "blog", label: "Bài viết" },
  { key: "reviews", label: "Đánh giá" },
  { key: "contact", label: "Liên hệ" },
] as const;

function Switch({ checked, disabled, label, onToggle }: { checked: boolean; disabled: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-60 ${checked ? "bg-navy" : "bg-slate-300"}`}
    >
      <span className={`inline-block size-5 transform rounded-full bg-white shadow transition-transform duration-200 ${checked ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

export default function SectionsManager({ initialSections }: { initialSections: readonly PageSectionRow[] }) {
  const [rows, setRows] = useState<PageSectionRow[]>([...initialSections]);
  const [activePage, setActivePage] = useState("all");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggle(sec: PageSectionRow, field: "show_desktop" | "show_mobile") {
    const updated: PageSectionRow = { ...sec, [field]: !sec[field] };
    const prev = rows;
    setRows((list) => list.map((item) => (item.key === sec.key ? updated : item)));
    startTransition(async () => {
      const res = await toggleSectionVisibilityAction({
        key: updated.key, page: updated.page, label: updated.label, sort_order: updated.sort_order,
        show_desktop: updated.show_desktop, show_mobile: updated.show_mobile,
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) setRows(prev);
    });
  }

  const visibleGroups = activePage === "all" ? PAGE_GROUPS : PAGE_GROUPS.filter((g) => g.key === activePage);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lọc theo trang">
        <button
          type="button"
          role="tab"
          aria-selected={activePage === "all"}
          onClick={() => setActivePage("all")}
          className={`min-h-11 rounded-xl px-3.5 text-sm font-bold ${activePage === "all" ? "bg-navy text-white" : "border border-line bg-white text-navy hover:bg-accent-soft"}`}
        >
          Tất cả ({rows.length})
        </button>
        {PAGE_GROUPS.map((g) => (
          <button
            key={g.key}
            type="button"
            role="tab"
            aria-selected={activePage === g.key}
            onClick={() => setActivePage(g.key)}
            className={`min-h-11 rounded-xl px-3.5 text-sm font-bold ${activePage === g.key ? "bg-navy text-white" : "border border-line bg-white text-navy hover:bg-accent-soft"}`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <AdminFeedback feedback={feedback} />

      <div className="space-y-5">
        {visibleGroups.map((group) => {
          const groupRows = rows.filter((r) => r.page === group.key);
          if (groupRows.length === 0) return null;
          return (
            <section key={group.key} className={`${ADMIN_CARD} overflow-hidden p-0`}>
              <div className="flex items-center justify-between border-b border-line bg-surface-alt px-5 py-3.5">
                <h2 className="text-base font-extrabold text-navy">{group.label}</h2>
                <span className="text-xs font-semibold text-muted">{groupRows.length} khối</span>
              </div>
              <ul className="divide-y divide-line">
                {groupRows.map((sec) => (
                  <li key={sec.key} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-bold text-navy">{sec.label}</p>
                      <p className="font-mono text-xs text-muted">{sec.key}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-6">
                      <label className="inline-flex min-h-11 items-center gap-2.5 text-xs font-bold text-navy">
                        <Monitor className="size-4 text-accent" aria-hidden="true" />
                        <span>Máy tính</span>
                        <Switch checked={sec.show_desktop} disabled={isPending} label={`Hiển thị máy tính: ${sec.label}`} onToggle={() => handleToggle(sec, "show_desktop")} />
                      </label>
                      <label className="inline-flex min-h-11 items-center gap-2.5 text-xs font-bold text-navy">
                        <Smartphone className="size-4 text-accent" aria-hidden="true" />
                        <span>Di động</span>
                        <Switch checked={sec.show_mobile} disabled={isPending} label={`Hiển thị di động: ${sec.label}`} onToggle={() => handleToggle(sec, "show_mobile")} />
                      </label>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
