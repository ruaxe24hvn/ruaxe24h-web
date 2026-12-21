"use client";

import { useState, useTransition } from "react";
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveProductAction } from "@/app/admin/actions/products";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import ImageUploader from "@/components/admin/ImageUploader";
import SpecsEditor, { type SpecRow } from "@/components/admin/SpecsEditor";
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_LABEL,
  slugifyVi,
} from "@/lib/admin-helpers";
import { SHOP_CATEGORIES, getShopCategoryDef, resolveShopCategory } from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

const UNIT_SUGGESTIONS = ["bộ", "máy", "chiếc", "cái", "mét", "gói"] as const;

const toSpecRows = (specs?: Product["specs"]): SpecRow[] =>
  specs ? Object.entries(specs).map(([key, value]) => ({ key, value: String(value ?? "") })) : [];

export default function ProductForm({
  product,
  onSaved,
  onCancel,
}: {
  product: Product | null;
  onSaved: (saved: Product) => void;
  onCancel: () => void;
}) {
  const [f, setF] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    slugTouched: Boolean(product?.slug),
    sku: product?.sku ?? "",
    category: product ? resolveShopCategory(product) : SHOP_CATEGORIES[0].id,
    price: String(product?.price ?? 0),
    priceLabel: product?.price_label ?? "",
    unit: product?.unit ?? "bộ",
    warranty: product?.warranty_months ?? 12,
    spare: product?.spare_parts_policy ?? "",
    shortDesc: product?.short_desc ?? "",
    description: product?.description ?? "",
    imageId: product?.image_public_id ?? "",
    isNew: Boolean(product?.is_new),
    isFeatured: Boolean(product?.is_featured),
    isActive: product ? product.is_active : true,
    sortOrder: String(product?.sort_order ?? 10),
  });
  const [galleryIds, setGalleryIds] = useState<string[]>(() =>
    product?.gallery_public_ids?.length ? [...product.gallery_public_ids] : [],
  );
  const [specs, setSpecs] = useState<SpecRow[]>(() => toSpecRows(product?.specs));
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) =>
    setF((p) => ({ ...p, [k]: v }));

  const activeCategoryDef = getShopCategoryDef(f.category);

  function updateGalleryAt(index: number, value: string) {
    setGalleryIds((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function removeGalleryAt(index: number) {
    setGalleryIds((prev) => prev.filter((_, i) => i !== index));
  }

  function addGallerySlot() {
    if (galleryIds.length >= 4) return;
    setGalleryIds((prev) => [...prev, ""]);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    const specsObj = Object.fromEntries(
      specs
        .filter((r) => r.key.trim() && r.value.trim())
        .map((r) => [r.key.trim(), r.value.trim()]),
    );
    startTransition(async () => {
      const res = await saveProductAction({
        id: product?.id,
        name: f.name,
        slug: f.slug,
        sku: f.sku,
        category: f.category,
        price: Math.max(0, Number(f.price) || 0),
        price_label: f.priceLabel,
        unit: f.unit,
        warranty_months: f.warranty,
        spare_parts_policy: f.spare,
        short_desc: f.shortDesc,
        description: f.description,
        specs: specsObj,
        image_public_id: f.imageId,
        gallery_public_ids: galleryIds.map((id) => id.trim()).filter(Boolean),
        is_new: f.isNew,
        is_featured: f.isFeatured,
        is_active: f.isActive,
        sort_order: Math.max(0, Number(f.sortOrder) || 0),
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) onSaved(res.data);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Quay lại danh sách
        </button>
        <h2 className="text-lg font-extrabold text-navy">
          {product ? "Chỉnh sửa thông tin sản phẩm" : "Nhập sản phẩm mới vào Cửa hàng"}
        </h2>
      </div>
      <AdminFeedback feedback={feedback} />

      <div className={`${ADMIN_CARD} space-y-4`}>
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-navy">
          1. Định danh & phân nhóm thiết bị
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="p-name" className={ADMIN_LABEL}>
              Tên sản phẩm *
            </label>
            <input
              id="p-name"
              required
              value={f.name}
              placeholder="VD: Bộ điều khiển thanh toán QR BlinkPay v2"
              onChange={(e) =>
                setF((p) => ({
                  ...p,
                  name: e.target.value,
                  slug: p.slugTouched ? p.slug : slugifyVi(e.target.value),
                }))
              }
              className={ADMIN_INPUT}
            />
          </div>
          <div>
            <label htmlFor="p-slug" className={ADMIN_LABEL}>
              Đường dẫn URL (slug không dấu)
            </label>
            <input
              id="p-slug"
              value={f.slug}
              placeholder="bo-dieu-khien-qr-blinkpay-v2"
              onChange={(e) => setF((p) => ({ ...p, slugTouched: true, slug: e.target.value }))}
              className={`${ADMIN_INPUT} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="p-cat" className={ADMIN_LABEL}>
              Danh mục hệ thống (6 nhóm)
            </label>
            <select
              id="p-cat"
              value={f.category}
              onChange={(e) => {
                const nextCat = e.target.value;
                setF((p) => ({
                  ...p,
                  category: nextCat,
                  warranty: !product ? (nextCat === "bo-quet-qr" ? 12 : 6) : p.warranty,
                }));
              }}
              className={ADMIN_INPUT}
            >
              {SHOP_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-muted">{activeCategoryDef.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="p-sku" className={ADMIN_LABEL}>
                Mã SKU
              </label>
              <input
                id="p-sku"
                value={f.sku}
                onChange={(e) => set("sku", e.target.value)}
                placeholder="VD: BP-V2-1P"
                className={`${ADMIN_INPUT} font-mono uppercase`}
              />
            </div>
            <div>
              <label htmlFor="p-order" className={ADMIN_LABEL}>
                Thứ tự ưu tiên
              </label>
              <input
                id="p-order"
                type="number"
                min={0}
                value={f.sortOrder}
                onChange={(e) => set("sortOrder", e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
          </div>
        </div>
      </div>

      <div className={`${ADMIN_CARD} space-y-4`}>
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-navy">
          2. Giá bán, đơn vị & chính sách bảo hành
        </h3>
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label htmlFor="p-price" className={ADMIN_LABEL}>
              Giá niêm yết VNĐ (0 = Báo giá)
            </label>
            <input
              id="p-price"
              type="number"
              min={0}
              step={1000}
              value={f.price}
              onChange={(e) => set("price", e.target.value)}
              className={ADMIN_INPUT}
            />
          </div>
          <div>
            <label htmlFor="p-price-label" className={ADMIN_LABEL}>
              Nhãn giá hiển thị (tùy chọn)
            </label>
            <input
              id="p-price-label"
              value={f.priceLabel}
              onChange={(e) => set("priceLabel", e.target.value)}
              placeholder="Để trống = tự tạo từ giá VNĐ"
              className={ADMIN_INPUT}
            />
          </div>
          <div>
            <label htmlFor="p-unit" className={ADMIN_LABEL}>
              Đơn vị tính
            </label>
            <input
              id="p-unit"
              list="product-unit-options"
              value={f.unit}
              onChange={(e) => set("unit", e.target.value)}
              className={ADMIN_INPUT}
            />
            <datalist id="product-unit-options">
              {UNIT_SUGGESTIONS.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="p-warranty" className={ADMIN_LABEL}>
              Thời hạn bảo hành
            </label>
            <select
              id="p-warranty"
              value={f.warranty}
              onChange={(e) => set("warranty", Number(e.target.value))}
              className={ADMIN_INPUT}
            >
              <option value={12}>12 tháng (BlinkPay)</option>
              <option value={6}>6 tháng (Thiết bị khác)</option>
              <option value={24}>24 tháng</option>
              <option value={3}>3 tháng</option>
              <option value={0}>Vật tư tiêu hao (0 tháng)</option>
            </select>
          </div>
          <div className="md:col-span-4">
            <label htmlFor="p-spare" className={ADMIN_LABEL}>
              Chính sách linh kiện thay thế
            </label>
            <input
              id="p-spare"
              value={f.spare}
              placeholder="Để trống sẽ dùng chính sách chuẩn: sẵn kho linh kiện gửi nhanh 24–48 giờ"
              onChange={(e) => set("spare", e.target.value)}
              className={ADMIN_INPUT}
            />
          </div>
        </div>
      </div>

      <div className={`${ADMIN_CARD} space-y-4`}>
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-navy">
          3. Nội dung mô tả & bảng thông số kỹ thuật
        </h3>
        <div>
          <label htmlFor="p-short" className={ADMIN_LABEL}>
            Mô tả ngắn (hiển thị trên thẻ sản phẩm — tối đa 400 ký tự)
          </label>
          <input
            id="p-short"
            maxLength={400}
            value={f.shortDesc}
            placeholder="Tóm tắt công dụng, công suất, khả năng tương thích của thiết bị..."
            onChange={(e) => set("shortDesc", e.target.value)}
            className={ADMIN_INPUT}
          />
        </div>
        <div>
          <label htmlFor="p-desc" className={ADMIN_LABEL}>
            Mô tả chi tiết sản phẩm
          </label>
          <textarea
            id="p-desc"
            rows={4}
            value={f.description}
            placeholder="Trình bày chi tiết cấu tạo, ưu điểm vận hành ngoài trời 24/7, phụ kiện đi kèm..."
            onChange={(e) => set("description", e.target.value)}
            className={ADMIN_INPUT}
          />
        </div>
        <SpecsEditor
          rows={specs}
          suggestedKeys={activeCategoryDef.specTemplates}
          onChange={setSpecs}
        />
      </div>

      <div className={`${ADMIN_CARD} space-y-4`}>
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-navy">
          4. Hình ảnh đại diện & album góc nhìn phụ
        </h3>
        <ImageUploader
          label="Ảnh đại diện chính (4:3)"
          value={f.imageId}
          onChange={(v) => set("imageId", v)}
          folder="ruaxe24h/products"
          aspectClass="aspect-[4/3]"
        />

        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={ADMIN_LABEL.replace("mb-1.5 ", "")}>
              Ảnh góc nhìn phụ ({galleryIds.length}/4)
            </span>
            {galleryIds.length < 4 ? (
              <button type="button" onClick={addGallerySlot} className={ADMIN_BTN_SECONDARY}>
                <Plus className="size-4 text-accent" aria-hidden="true" />
                Thêm ảnh phụ
              </button>
            ) : null}
          </div>

          {galleryIds.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {galleryIds.map((gid, idx) => (
                <div key={idx} className="space-y-2">
                  <ImageUploader
                    label={`Ảnh phụ #${idx + 1}`}
                    value={gid}
                    onChange={(v) => updateGalleryAt(idx, v)}
                    folder="ruaxe24h/products"
                    aspectClass="aspect-square"
                  />
                  <button
                    type="button"
                    onClick={() => removeGalleryAt(idx)}
                    className={ADMIN_BTN_DANGER}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Bỏ ô ảnh phụ #{idx + 1}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-line p-3 text-xs text-muted">
              Có thể thêm tối đa 4 ảnh góc nhìn thực tế / sơ đồ đấu nối hiển thị tại trang chi tiết sản phẩm.
            </p>
          )}
        </div>
      </div>

      <div className={`${ADMIN_CARD} flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex flex-wrap gap-5">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy">
            <input
              type="checkbox"
              checked={f.isNew}
              onChange={(e) => set("isNew", e.target.checked)}
              className="size-4 accent-navy"
            />
            Gắn nhãn &ldquo;Mới&rdquo;
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy">
            <input
              type="checkbox"
              checked={f.isFeatured}
              onChange={(e) => set("isFeatured", e.target.checked)}
              className="size-4 accent-navy"
            />
            Đề xuất / Bán chạy
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy">
            <input
              type="checkbox"
              checked={f.isActive}
              onChange={(e) => set("isActive", e.target.checked)}
              className="size-4 accent-navy"
            />
            Xuất bản trên Cửa hàng
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>
            Hủy
          </button>
          <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {isPending ? "Đang lưu..." : "Lưu sản phẩm"}
          </button>
        </div>
      </div>
    </form>
  );
}
