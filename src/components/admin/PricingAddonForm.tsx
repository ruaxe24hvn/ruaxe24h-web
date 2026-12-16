"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { savePricingAddonAction } from "@/app/admin/actions/pricing";
import type { FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL, PRICING_TYPE_META, inferPricingType } from "@/lib/admin-helpers";
import { ADDON_GROUPS, resolveAddonGroup } from "@/lib/page-helpers";
import type { AddonPricingType, PricingAddon } from "@/types/database";

const GROUPS = ADDON_GROUPS.filter((g) => g !== "Tất cả");

export default function PricingAddonForm({
  addon,
  defaultOrder,
  onSaved,
  onCancel,
  onFeedback,
}: {
  addon: PricingAddon | null;
  defaultOrder: number;
  onSaved: (saved: PricingAddon) => void;
  onCancel: () => void;
  onFeedback: (fb: FeedbackState | null) => void;
}) {
  const [form, setForm] = useState({
    name: addon?.name ?? "",
    category: (addon ? resolveAddonGroup(addon) : GROUPS[0]) as string,
    price: String(addon?.price ?? 0),
    pricing_type: addon ? inferPricingType(addon.unit, addon.pricing_type) : ("per_machine" as AddonPricingType),
    description: addon?.description ?? "",
    is_active: addon?.is_active ?? true,
    sort_order: String(addon?.sort_order ?? defaultOrder),
  });
  const [isPending, startTransition] = useTransition();
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await savePricingAddonAction({
        id: addon?.id,
        name: form.name,
        category: form.category,
        price: Math.max(0, Number(form.price) || 0),
        pricing_type: form.pricing_type,
        description: form.description,
        is_active: form.is_active,
        sort_order: Math.max(0, Number(form.sort_order) || 0),
      });
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) onSaved(res.data);
    });
  }

  return (
    <form onSubmit={handleSubmit} className={`${ADMIN_CARD} space-y-4`}>
      <h2 className="text-base font-extrabold text-navy">{addon ? `Sửa: ${addon.name}` : "Thêm tùy chọn mua thêm"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ad-name" className={ADMIN_LABEL}>Tên tùy chọn *</label>
          <input id="ad-name" required value={form.name} onChange={(e) => set("name", e.target.value)} className={ADMIN_INPUT} />
        </div>
        <div>
          <label htmlFor="ad-cat" className={ADMIN_LABEL}>Nhóm tùy chọn</label>
          <select id="ad-cat" value={form.category} onChange={(e) => set("category", e.target.value)} className={ADMIN_INPUT}>
            {GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ad-price" className={ADMIN_LABEL}>Giá VNĐ (0 = Liên hệ)</label>
          <input id="ad-price" type="number" min={0} step={10000} value={form.price} onChange={(e) => set("price", e.target.value)} className={ADMIN_INPUT} />
        </div>
        <div>
          <label htmlFor="ad-type" className={ADMIN_LABEL}>Kiểu tính giá</label>
          <select id="ad-type" value={form.pricing_type} onChange={(e) => set("pricing_type", e.target.value as AddonPricingType)} className={ADMIN_INPUT}>
            {(Object.keys(PRICING_TYPE_META) as AddonPricingType[]).map((k) => (
              <option key={k} value={k}>{PRICING_TYPE_META[k].label}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ad-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
          <input id="ad-desc" value={form.description} onChange={(e) => set("description", e.target.value)} className={ADMIN_INPUT} />
        </div>
        <div className="flex items-center gap-6 sm:col-span-2">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy">
            <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} className="size-4 accent-navy" />
            Bật hiển thị
          </label>
          <div className="flex items-center gap-2">
            <label htmlFor="ad-order" className="text-xs font-bold uppercase text-navy">Thứ tự</label>
            <input id="ad-order" type="number" min={0} value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} className={`${ADMIN_INPUT} w-24`} />
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Hủy</button>
        <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          Lưu tùy chọn
        </button>
      </div>
    </form>
  );
}
