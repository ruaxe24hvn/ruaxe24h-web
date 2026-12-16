"use client";

import { ArrowUpDown, Search, SlidersHorizontal } from "lucide-react";
import ShopProductCard from "@/components/shop/ShopProductCard";
import { SHOP_CATEGORIES, getProductSku, resolveShopCategory } from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

export type ShopSortMode = "newest" | "price_asc" | "price_desc";

export interface ShopCatalogProps {
  products: readonly Product[];
  selectedCategory: string;
  searchQuery: string;
  sortMode: ShopSortMode;
  onCategoryChange: (cat: string) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (mode: ShopSortMode) => void;
}

export default function ShopCatalog({
  products, selectedCategory, searchQuery, sortMode,
  onCategoryChange, onSearchChange, onSortChange,
}: ShopCatalogProps) {
  const q = searchQuery.trim().toLowerCase();

  const filtered = products
    .filter((item) => {
      if (selectedCategory !== "all" && resolveShopCategory(item) !== selectedCategory) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || getProductSku(item).toLowerCase().includes(q);
    })
    .toSorted((a, b) => {
      if (sortMode === "price_asc") {
        const pa = a.price && a.price > 0 ? a.price : Number.MAX_SAFE_INTEGER;
        const pb = b.price && b.price > 0 ? b.price : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      }
      if (sortMode === "price_desc") {
        const pa = a.price && a.price > 0 ? a.price : -1;
        const pb = b.price && b.price > 0 ? b.price : -1;
        return pb - pa;
      }
      const newDiff = Number(Boolean(b.is_new)) - Number(Boolean(a.is_new));
      return newDiff !== 0 ? newDiff : a.sort_order - b.sort_order;
    });

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              <SlidersHorizontal className="size-4 text-accent" aria-hidden="true" />
              Toàn bộ sản phẩm ({filtered.length})
            </p>
            <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
              DANH MỤC THIẾT BỊ CỬA HÀNG
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Lọc theo tên hoặc SKU..."
                aria-label="Tìm theo tên hoặc mã SKU"
                className="min-h-11 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-accent focus:outline-none sm:w-64"
              />
            </div>

            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-accent" aria-hidden="true" />
              <select
                value={sortMode}
                onChange={(e) => onSortChange(e.target.value as ShopSortMode)}
                aria-label="Sắp xếp sản phẩm"
                className="min-h-11 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-sm font-semibold text-navy focus:border-accent focus:outline-none sm:w-48"
              >
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Lọc theo danh mục">
          {[{ id: "all", label: "Tất cả" }, ...SHOP_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat.id)}
                className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
                  active
                    ? "bg-navy text-white shadow-sm"
                    : "border border-line bg-white text-navy hover:border-navy hover:bg-accent-soft"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-line bg-white p-10 text-center">
            <p className="text-base font-bold text-navy">Không tìm thấy sản phẩm phù hợp.</p>
            <button
              type="button"
              onClick={() => { onCategoryChange("all"); onSearchChange(""); }}
              className="btn-cta mt-4"
            >
              Xem toàn bộ thiết bị
            </button>
          </div>
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <ShopProductCard key={product.id} product={product} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
