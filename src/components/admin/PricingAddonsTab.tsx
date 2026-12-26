"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deletePricingAddonAction, savePricingAddonAction } from "@/app/admin/actions/pricing";
import type { FeedbackState } from "@/components/admin/AdminFeedback";
import PricingAddonForm from "@/components/admin/PricingAddonForm";
import { ADMIN_CARD, PRICING_TYPE_META, inferPricingType } from "@/lib/admin-helpers";
import { formatVnd, resolveAddonGroup } from "@/lib/page-helpers";
import type { PricingAddon } from "@/types/database";

export default function PricingAddonsTab({
  addons,
  onChange,
  onFeedback,
}: {
  addons: readonly PricingAddon[];
  onChange: (next: PricingAddon[]) => void;
  onFeedback: (fb: FeedbackState | null) => void;
}) {
  const [editing, setEditing] = useState<PricingAddon | "new" | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleQuickToggle(addon: PricingAddon) {
    startTransition(async () => {
      const res = await savePricingAddonAction({
        id: addon.id,
        name: addon.name,
        category: resolveAddonGroup(addon),
        price: addon.price ?? 0,
        pricing_type: inferPricingType(addon.unit, addon.pricing_type),
        description: addon.description ?? "",
        is_active: !addon.is_active,
        sort_order: addon.sort_order,
      });
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) onChange(addons.map((a) => (a.id === addon.id ? res.data! : a)));
    });
  }

  function handleDelete(addon: PricingAddon) {
    if (!window.confirm(`Xóa tùy chọn "${addon.name}"?`)) return;
    startTransition(async () => {
      const res = await deletePricingAddonAction(addon.id);
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok) onChange(addons.filter((a) => a.id !== addon.id));
    });
  }

  if (editing) {
    return (
      <PricingAddonForm
        addon={editing === "new" ? null : editing}
        defaultOrder={(addons.length + 1) * 10}
        onCancel={() => setEditing(null)}
        onFeedback={onFeedback}
        onSaved={(saved) => {
          const exists = addons.some((a) => a.id === saved.id);
          const next = exists ? addons.map((a) => (a.id === saved.id ? saved : a)) : [...addons, saved];
          onChange(next.toSorted((a, b) => a.sort_order - b.sort_order));
          setEditing(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditing("new")} className="btn-cta">
          <Plus className="size-4" aria-hidden="true" />
          Thêm tùy chọn
        </button>
      </div>
      <div className={`${ADMIN_CARD} overflow-hidden p-0`}>
        {addons.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Chưa có tùy chọn mua thêm nào.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-alt text-xs font-bold uppercase text-navy">
                <tr>
                  <th className="px-4 py-3">Tùy chọn</th>
                  <th className="px-4 py-3">Nhóm</th>
                  <th className="px-4 py-3">Giá & Kiểu tính</th>
                  <th className="px-4 py-3">Hiển thị</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {addons.map((a) => {
                  const pType = inferPricingType(a.unit, a.pricing_type);
                  return (
                    <tr key={a.id} className="hover:bg-surface-alt/60">
                      <td className="px-4 py-3">
                        <p className="font-bold text-navy">{a.name}</p>
                        {a.description ? <p className="text-xs text-muted">{a.description}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-ink">{resolveAddonGroup(a)}</td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-cta-hover">{a.price && a.price > 0 ? formatVnd(a.price) : "Liên hệ"}</p>
                        <p className="text-xs text-muted">{PRICING_TYPE_META[pType].label}</p>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleQuickToggle(a)}
                          className={`min-h-9 rounded-full px-3 text-xs font-bold ${a.is_active ? "bg-emerald-50 text-emerald-800" : "bg-slate-200 text-slate-700"}`}
                        >
                          {a.is_active ? "Đang bật" : "Đang ẩn"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button type="button" onClick={() => setEditing(a)} aria-label={`Sửa ${a.name}`} className="tap-target rounded-xl border border-line bg-white text-navy hover:bg-accent-soft">
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                          <button type="button" disabled={isPending} onClick={() => handleDelete(a)} aria-label={`Xóa ${a.name}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100">
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
