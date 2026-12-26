"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deletePricingPackageAction } from "@/app/admin/actions/pricing";
import type { FeedbackState } from "@/components/admin/AdminFeedback";
import PricingPackageForm from "@/components/admin/PricingPackageForm";
import { ADMIN_CARD } from "@/lib/admin-helpers";
import type { PricingPackage } from "@/types/database";

export default function PricingPackagesTab({
  packages,
  onChange,
  onFeedback,
}: {
  packages: readonly PricingPackage[];
  onChange: (next: PricingPackage[]) => void;
  onFeedback: (fb: FeedbackState | null) => void;
}) {
  const [editing, setEditing] = useState<PricingPackage | "new" | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(pkg: PricingPackage) {
    if (!window.confirm(`Xóa gói "${pkg.name}"?`)) return;
    startTransition(async () => {
      const res = await deletePricingPackageAction(pkg.id);
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok) onChange(packages.filter((p) => p.id !== pkg.id));
    });
  }

  if (editing) {
    return (
      <PricingPackageForm
        pkg={editing === "new" ? null : editing}
        defaultOrder={packages.length + 1}
        onCancel={() => setEditing(null)}
        onFeedback={onFeedback}
        onSaved={(saved) => {
          const exists = packages.some((p) => p.id === saved.id);
          const next = exists ? packages.map((p) => (p.id === saved.id ? saved : p)) : [...packages, saved];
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
          Thêm gói mới
        </button>
      </div>
      {packages.length === 0 ? (
        <div className={`${ADMIN_CARD} p-8 text-center text-sm text-muted`}>
          Chưa có gói cấu hình nào. Bấm &quot;Thêm gói mới&quot; để khởi tạo.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {packages.map((pkg) => (
            <article key={pkg.id} className={`${ADMIN_CARD} flex flex-col justify-between`}>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-navy">
                    {pkg.badge || (pkg.is_popular ? "Phổ biến" : `#${pkg.sort_order}`)}
                  </span>
                  <span className={`text-xs font-bold ${pkg.is_active ? "text-emerald-700" : "text-muted"}`}>
                    {pkg.is_active ? "Đang bật" : "Đang ẩn"}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-navy">{pkg.name}</h3>
                <p className="mt-1 text-xl font-extrabold text-cta-hover">
                  {pkg.prefix ? `${pkg.prefix} ` : ""}{pkg.price_label}{" "}
                  <span className="text-xs font-normal text-muted">{pkg.unit}</span>
                </p>
                {pkg.description ? <p className="mt-2 text-xs text-muted">{pkg.description}</p> : null}
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-line pt-3">
                <button type="button" onClick={() => setEditing(pkg)} aria-label={`Sửa ${pkg.name}`} className="tap-target rounded-xl border border-line bg-white text-navy hover:bg-accent-soft">
                  <Pencil className="size-4" aria-hidden="true" />
                </button>
                <button type="button" disabled={isPending} onClick={() => handleDelete(pkg)} aria-label={`Xóa ${pkg.name}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100">
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
