"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Check, Cog, Cpu, Gauge, LayoutDashboard, Plus, Search, Wrench, X } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import {
  SHOP_CATEGORIES,
  formatProductPrice,
  getProductSku,
  getShopCategoryLabel,
  getWarrantyMonths,
  resolveShopCategory,
} from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

export type ConfiguratorProduct = Pick<
  Product,
  | "id"
  | "slug"
  | "sku"
  | "name"
  | "category"
  | "short_desc"
  | "price"
  | "price_label"
  | "unit"
  | "image_public_id"
  | "warranty_months"
  | "sort_order"
>;

export interface ProductPickerModalProps {
  open: boolean;
  products: readonly ConfiguratorProduct[];
  quantities: Readonly<Record<string, number>>;
  totalUnits: number;
  onAdd: (id: string) => void;
  onClose: () => void;
}

const CATEGORY_ICONS = {
  "bo-quet-qr": Cpu,
  "thiet-bi-tram-rua": Gauge,
  "phu-kien-lap-dat": Wrench,
  "linh-kien-thay-the": Cog,
  "dich-vu-phan-mem": LayoutDashboard,
} as const;

export default function ProductPickerModal({
  open,
  products,
  quantities,
  totalUnits,
  onAdd,
  onClose,
}: ProductPickerModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const deferredQuery = useDeferredValue(searchQuery.trim().toLowerCase());

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const { categoryCounts, enrichedProducts } = useMemo(() => {
    const counts = new Map<string, number>();
    const enriched = products.map((product) => {
      const catId = resolveShopCategory(product);
      const sku = getProductSku(product);
      counts.set(catId, (counts.get(catId) ?? 0) + 1);
      return {
        product,
        catId,
        catLabel: getShopCategoryLabel(catId),
        sku,
        searchKey: `${product.name} ${sku} ${product.short_desc ?? ""}`.toLowerCase(),
      };
    });
    return { categoryCounts: counts, enrichedProducts: enriched };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return enrichedProducts.filter((entry) => {
      if (selectedCategory !== "all" && entry.catId !== selectedCategory) return false;
      if (deferredQuery && !entry.searchKey.includes(deferredQuery)) return false;
      return true;
    });
  }, [enrichedProducts, selectedCategory, deferredQuery]);

  if (!open) return null;

  const categoryTabs = [
    { id: "all", label: "Tất cả", count: products.length },
    ...SHOP_CATEGORIES.map((cat) => ({
      id: cat.id,
      label: cat.label,
      count: categoryCounts.get(cat.id) ?? 0,
    })).filter((cat) => cat.count > 0),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-picker-title"
    >
      <button
        type="button"
        aria-label="Đóng danh sách chọn thiết bị"
        onClick={onClose}
        className="absolute inset-0 bg-navy/65 backdrop-blur-xs"
      />

      <div className="relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-navy px-5 py-4 text-white sm:px-6">
          <div>
            <h3 id="product-picker-title" className="font-display text-lg font-extrabold uppercase">
              Chọn thiết bị & linh kiện từ Cửa hàng
            </h3>
            <p className="mt-0.5 text-xs text-slate-300">
              Nhấn thêm từng hạng mục cần đưa vào bảng báo giá
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="tap-target rounded-xl text-slate-200 transition-colors duration-200 hover:bg-navy-light hover:text-white"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 border-b border-line bg-surface-alt px-5 py-4 sm:px-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên thiết bị, linh kiện hoặc mã SKU..."
              aria-label="Tìm thiết bị hoặc linh kiện"
              className="min-h-11 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-500 focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Nhóm sản phẩm cửa hàng">
            {categoryTabs.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors duration-200 ${
                    active
                      ? "bg-navy text-white"
                      : "border border-line bg-white text-navy hover:border-navy hover:bg-accent-soft"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                      active ? "bg-white/15 text-slate-100" : "bg-surface-alt text-muted"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface-alt p-8 text-center">
              <p className="text-sm font-bold text-navy">Không tìm thấy sản phẩm phù hợp.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="btn-cta mt-4 text-sm"
              >
                Xem toàn bộ sản phẩm
              </button>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {filteredProducts.map(({ product, catId, catLabel, sku }) => {
                const qty = quantities[product.id] ?? 0;
                const hasImage = Boolean(product.image_public_id?.trim());
                const FallbackIcon =
                  CATEGORY_ICONS[catId as keyof typeof CATEGORY_ICONS] ?? Gauge;
                const warranty = getWarrantyMonths(product);

                return (
                  <li
                    key={product.id}
                    className={`flex flex-col gap-3 rounded-2xl border p-3.5 transition-colors duration-200 sm:flex-row sm:items-center sm:justify-between ${
                      qty > 0
                        ? "border-accent bg-accent-soft/30"
                        : "border-line bg-white hover:border-accent/60"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      {hasImage ? (
                        <SmartImage
                          publicId={product.image_public_id}
                          alt={product.name}
                          aspectClass="aspect-square"
                          sizes="56px"
                          className="size-14 shrink-0 rounded-xl border border-line bg-white"
                          imgClassName="object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-navy text-accent"
                        >
                          <FallbackIcon className="size-6" />
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-navy">
                            {catLabel}
                          </span>
                          <span className="text-[11px] font-medium text-muted">BH {warranty} tháng</span>
                          <span className="font-mono text-[11px] text-muted">{sku}</span>
                        </div>
                        <p className="mt-1 text-sm font-extrabold text-navy">{product.name}</p>
                        {product.short_desc ? (
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted">{product.short_desc}</p>
                        ) : null}
                        <p className="mt-1 text-sm font-extrabold text-navy tabular-nums">
                          {formatProductPrice(product)}
                          {product.unit ? (
                            <span className="ml-1 text-xs font-medium text-muted">/ {product.unit}</span>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAdd(product.id)}
                      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
                        qty > 0
                          ? "border border-navy bg-white text-navy hover:bg-accent-soft"
                          : "bg-navy text-white hover:bg-navy-light"
                      }`}
                    >
                      {qty > 0 ? (
                        <>
                          <Check className="size-4 text-accent" aria-hidden="true" />
                          Đã thêm ({qty}) · +1
                        </>
                      ) : (
                        <>
                          <Plus className="size-4 text-cta" aria-hidden="true" />
                          Thêm vào báo giá
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-alt px-5 py-3.5 sm:px-6">
          <p className="text-xs font-semibold text-muted sm:text-sm">
            Đang có <strong className="text-navy tabular-nums">{totalUnits}</strong> thiết bị / linh kiện trong bảng báo giá
          </p>
          <button type="button" onClick={onClose} className="btn-cta px-5 text-sm">
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
