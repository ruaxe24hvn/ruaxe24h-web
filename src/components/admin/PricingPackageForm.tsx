"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { savePricingPackageAction } from "@/app/admin/actions/pricing";
import type { FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL, slugifyVi } from "@/lib/admin-helpers";
import { BASE_DEVICE_PRICE } from "@/lib/default-data";
import type { PricingPackage } from "@/types/database";

export default function PricingPackageForm({
  pkg,
  defaultOrder,
  onSaved,
  onCancel,
  onFeedback,
}: {
  pkg: PricingPackage | null;
  defaultOrder: number;
  onSaved: (saved: PricingPackage) => void;
  onCancel: () => void;
  onFeedback: (fb: FeedbackState | null) => void;
}) {
  const [form, setForm] = useState({
    name: pkg?.name ?? "",
    slug: pkg?.slug ?? "",
    badge: pkg?.badge ?? "",
    prefix: pkg?.prefix ?? (pkg ? "" : "Từ"),
    price: String(pkg?.price ?? BASE_DEVICE_PRICE),
    price_label: pkg?.price_label ?? "",
    unit: pkg?.unit ?? "/ máy",
    description: pkg?.description ?? "",
    featuresText: (pkg?.features ?? []).join("\n"),
    is_popular: pkg?.is_popular ?? false,
    is_active: pkg?.is_active ?? true,
    sort_order: String(pkg?.sort_order ?? defaultOrder),
  });
  const [isPending, startTransition] = useTransition();
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await savePricingPackageAction({
        id: pkg?.id,
        name: form.name,
        slug: form.slug || slugifyVi(form.name),
        badge: form.badge,
        prefix: form.prefix,
        price: Math.max(0, Number(form.price) || 0),
        price_label: form.price_label,
        unit: form.unit,
        description: form.description,
        features: form.featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
        is_popular: form.is_popular,
        is_active: form.is_active,
        sort_order: Math.max(0, Number(form.sort_order) || 0),
      });
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) onSaved(res.data);
    });
  }

  return (
    <form onSubmit={handleSubmit} className={`${ADMIN_CARD} space-y-4`}>
      <h2 className="text-base font-extrabold text-navy">{pkg ? `Sửa gói: ${pkg.name}` : "Thêm gói cấu hình"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pkg-name" className={ADMIN_LABEL}>Tên gói *</label>
          <input id="pkg-name" required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Gói Cơ bản / Tiêu chuẩn / Đầy đủ" className={ADMIN_INPUT} />
        </div>
        <div>
          <label htmlFor="pkg-badge" className={ADMIN_LABEL}>Nhãn nổi bật (badge)</label>
          <input id="pkg-badge" value={form.badge} onChange={(e) => set("badge", e.target.value)} placeholder="Phổ biến nhất" className={ADMIN_INPUT} />
        </div>
        <div>
          <label htmlFor="pkg-price" className={ADMIN_LABEL}>Giá số VNĐ (0 = Liên hệ)</label>
          <input id="pkg-price" type="number" min={0} step={10000} value={form.price} onChange={(e) => set("price", e.target.value)} className={ADMIN_INPUT} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="pkg-prefix" className={ADMIN_LABEL}>Tiền tố</label>
            <input id="pkg-prefix" value={form.prefix} onChange={(e) => set("prefix", e.target.value)} placeholder="Từ" className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="pkg-unit" className={ADMIN_LABEL}>Đơn vị</label>
            <input id="pkg-unit" value={form.unit} onChange={(e) => set("unit", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="pkg-order" className={ADMIN_LABEL}>Thứ tự</label>
            <input id="pkg-order" type="number" min={0} value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} className={ADMIN_INPUT} />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pkg-desc" className={ADMIN_LABEL}>Mô tả ngắn</label>
          <input id="pkg-desc" value={form.description} onChange={(e) => set("description", e.target.value)} className={ADMIN_INPUT} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pkg-feat" className={ADMIN_LABEL}>Danh sách quyền lợi (mỗi dòng 1 ý)</label>
          <textarea id="pkg-feat" rows={4} value={form.featuresText} onChange={(e) => set("featuresText", e.target.value)} className={ADMIN_INPUT} />
        </div>
        <div className="flex flex-wrap gap-5 sm:col-span-2">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy">
            <input type="checkbox" checked={form.is_popular} onChange={(e) => set("is_popular", e.target.checked)} className="size-4 accent-navy" />
            Đánh dấu Phổ biến
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy">
            <input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} className="size-4 accent-navy" />
            Hiển thị trên trang Sản phẩm
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Hủy</button>
        <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          Lưu gói cấu hình
        </button>
      </div>
    </form>
  );
}
