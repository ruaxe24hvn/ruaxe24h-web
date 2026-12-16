"use client";

import { useState, useTransition } from "react";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { saveProductAction } from "@/app/admin/actions/products";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import ImageUploader from "@/components/admin/ImageUploader";
import SpecsEditor, { type SpecRow } from "@/components/admin/SpecsEditor";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL, slugifyVi } from "@/lib/admin-helpers";
import { SHOP_CATEGORIES, resolveShopCategory } from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

const toSpecRows = (specs?: Product["specs"]): SpecRow[] =>
  specs ? Object.entries(specs).map(([key, value]) => ({ key, value: String(value ?? "") })) : [];

export default function ProductForm({
  product, onSaved, onCancel,
}: {
  product: Product | null;
  onSaved: (saved: Product) => void;
  onCancel: () => void;
}) {
  const [f, setF] = useState({
    name: product?.name ?? "", slug: product?.slug ?? "", slugTouched: Boolean(product?.slug),
    sku: product?.sku ?? "", category: product ? resolveShopCategory(product) : SHOP_CATEGORIES[0].id,
    price: String(product?.price ?? 0), unit: product?.unit ?? "bộ",
    warranty: product?.warranty_months ?? 12, spare: product?.spare_parts_policy ?? "",
    shortDesc: product?.short_desc ?? "", description: product?.description ?? "",
    imageId: product?.image_public_id ?? "", isNew: Boolean(product?.is_new),
    isFeatured: Boolean(product?.is_featured), isActive: product ? product.is_active : true,
    sortOrder: String(product?.sort_order ?? 10),
  });
  const [specs, setSpecs] = useState<SpecRow[]>(() => toSpecRows(product?.specs));
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    const specsObj = Object.fromEntries(specs.filter((r) => r.key.trim() && r.value.trim()).map((r) => [r.key.trim(), r.value.trim()]));
    startTransition(async () => {
      const res = await saveProductAction({
        id: product?.id, name: f.name, slug: f.slug, sku: f.sku, category: f.category,
        price: Math.max(0, Number(f.price) || 0), unit: f.unit, warranty_months: f.warranty,
        spare_parts_policy: f.spare, short_desc: f.shortDesc, description: f.description,
        specs: specsObj, image_public_id: f.imageId, is_new: f.isNew, is_featured: f.isFeatured,
        is_active: f.isActive, sort_order: Math.max(0, Number(f.sortOrder) || 0),
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) onSaved(res.data);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}><ArrowLeft className="size-4" aria-hidden="true" />Quay lại danh sách</button>
        <h2 className="text-lg font-extrabold text-navy">{product ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}</h2>
      </div>
      <AdminFeedback feedback={feedback} />

      <div className={`${ADMIN_CARD} grid gap-4 md:grid-cols-2`}>
        <div>
          <label htmlFor="p-name" className={ADMIN_LABEL}>Tên sản phẩm *</label>
          <input id="p-name" required value={f.name} onChange={(e) => setF((p) => ({ ...p, name: e.target.value, slug: p.slugTouched ? p.slug : slugifyVi(e.target.value) }))} className={ADMIN_INPUT} />
        </div>
        <div>
          <label htmlFor="p-slug" className={ADMIN_LABEL}>Đường dẫn (slug tiếng Việt không dấu)</label>
          <input id="p-slug" value={f.slug} onChange={(e) => setF((p) => ({ ...p, slugTouched: true, slug: e.target.value }))} className={`${ADMIN_INPUT} font-mono`} />
        </div>
        <div>
          <label htmlFor="p-sku" className={ADMIN_LABEL}>Mã SKU</label>
          <input id="p-sku" value={f.sku} onChange={(e) => set("sku", e.target.value)} placeholder="VD: BP-V2-1P" className={`${ADMIN_INPUT} font-mono uppercase`} />
        </div>
        <div>
          <label htmlFor="p-cat" className={ADMIN_LABEL}>Danh mục (5 nhóm)</label>
          <select id="p-cat" value={f.category} onChange={(e) => set("category", e.target.value)} className={ADMIN_INPUT}>
            {SHOP_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="p-price" className={ADMIN_LABEL}>Giá bán VNĐ (0 = Liên hệ)</label>
          <input id="p-price" type="number" min={0} step={1000} value={f.price} onChange={(e) => set("price", e.target.value)} className={ADMIN_INPUT} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div><label htmlFor="p-unit" className={ADMIN_LABEL}>Đơn vị</label><input id="p-unit" value={f.unit} onChange={(e) => set("unit", e.target.value)} className={ADMIN_INPUT} /></div>
          <div>
            <label htmlFor="p-warranty" className={ADMIN_LABEL}>Bảo hành</label>
            <select id="p-warranty" value={f.warranty} onChange={(e) => set("warranty", Number(e.target.value))} className={ADMIN_INPUT}>
              <option value={12}>12 tháng</option><option value={6}>6 tháng</option><option value={24}>24 tháng</option><option value={0}>Không BH</option>
            </select>
          </div>
          <div><label htmlFor="p-order" className={ADMIN_LABEL}>Thứ tự</label><input id="p-order" type="number" min={0} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={ADMIN_INPUT} /></div>
        </div>
        <div className="md:col-span-2"><label htmlFor="p-spare" className={ADMIN_LABEL}>Chính sách linh kiện thay thế</label><input id="p-spare" value={f.spare} onChange={(e) => set("spare", e.target.value)} className={ADMIN_INPUT} /></div>
        <div className="md:col-span-2"><label htmlFor="p-short" className={ADMIN_LABEL}>Mô tả ngắn</label><input id="p-short" value={f.shortDesc} onChange={(e) => set("shortDesc", e.target.value)} className={ADMIN_INPUT} /></div>
        <div className="md:col-span-2"><label htmlFor="p-desc" className={ADMIN_LABEL}>Mô tả chi tiết</label><textarea id="p-desc" rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} className={ADMIN_INPUT} /></div>
        <div className="flex flex-wrap gap-5 md:col-span-2">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={f.isNew} onChange={(e) => set("isNew", e.target.checked)} className="size-4 accent-navy" />Sản phẩm Mới</label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={f.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="size-4 accent-navy" />Nổi bật</label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-4 accent-navy" />Xuất bản trên Cửa hàng</label>
        </div>
        <div className="md:col-span-2"><SpecsEditor rows={specs} onChange={setSpecs} /></div>
        <div className="md:col-span-2"><ImageUploader label="Ảnh đại diện sản phẩm" value={f.imageId} onChange={(v) => set("imageId", v)} folder="ruaxe24h/products" aspectClass="aspect-[4/3]" /></div>
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Hủy</button>
        <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          {isPending ? "Đang lưu..." : "Lưu sản phẩm"}
        </button>
      </div>
    </form>
  );
}
