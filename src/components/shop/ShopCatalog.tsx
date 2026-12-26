"use client";

import { ArrowUpDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import ShopProductCard from "@/components/shop/ShopProductCard";
import { SHOP_CATEGORIES, SHOP_QUICK_KEYWORDS, getShopCategoryLabel } from "@/lib/shop-helpers";
import { getShopCatalogDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Product } from "@/types/database";

export type ShopSortMode = "featured" | "newest" | "price_asc" | "price_desc";
export type ShopPriceFilter = "all" | "priced" | "contact";

export interface ShopCatalogProps {
  totalCount: number;
  filteredProducts: readonly Product[];
  categoryCounts: ReadonlyMap<string, number>;
  selectedCategory: string;
  searchQuery: string;
  sortMode: ShopSortMode;
  priceFilter: ShopPriceFilter;
  onCategoryChange: (cat: string) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (mode: ShopSortMode) => void;
  onPriceFilterChange: (filter: ShopPriceFilter) => void;
  onResetFilters: () => void;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const PRICE_FILTER_LABELS: Record<ShopPriceFilter, string> = {
  all: "Mọi mức giá",
  priced: "Có giá niêm yết",
  contact: "Báo giá theo cấu hình",
};

export default function ShopCatalog({
  totalCount,
  filteredProducts,
  categoryCounts,
  selectedCategory,
  searchQuery,
  sortMode,
  priceFilter,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onPriceFilterChange,
  onResetFilters,
  overrides,
  onSelectField,
  activeField,
}: ShopCatalogProps) {
  const trimmedQuery = searchQuery.trim();
  const hasActiveFilters =
    selectedCategory !== "all" || trimmedQuery.length > 0 || priceFilter !== "all";
  const data = mergeSectionData(getShopCatalogDefaultData(), overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const searchAttr = studioEditAttr(onSelectField, "search", activeField);

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div
            className={headerAttr.className}
            onClick={headerAttr.onClick}
            title={headerAttr.title}
            data-studio-field={headerAttr["data-studio-field"]}
          >
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <SlidersHorizontal className="size-4 text-accent" aria-hidden="true" />
              Hiển thị {filteredProducts.length} / {totalCount} thiết bị
            </p>
            <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <div
              className={`relative flex-1 sm:flex-initial ${searchAttr.className}`}
              onClick={searchAttr.onClick}
              title={searchAttr.title}
              data-studio-field={searchAttr["data-studio-field"]}
            >
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={data.searchPlaceholder}
                aria-label="Tìm theo tên, thông số kỹ thuật hoặc mã SKU"
                className="min-h-11 w-full rounded-xl border border-line bg-white pl-10 pr-9 text-sm text-ink placeholder:text-slate-500 focus:border-accent focus:outline-none sm:w-64"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Xóa ô lọc từ khóa"
                  className="tap-target absolute right-0.5 top-1/2 -translate-y-1/2 rounded-lg text-muted hover:text-navy"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <select
              value={priceFilter}
              onChange={(e) => onPriceFilterChange(e.target.value as ShopPriceFilter)}
              aria-label="Lọc theo hình thức báo giá"
              className="min-h-11 rounded-xl border border-line bg-white px-3.5 text-sm font-semibold text-navy focus:border-accent focus:outline-none"
            >
              {(Object.keys(PRICE_FILTER_LABELS) as ShopPriceFilter[]).map((key) => (
                <option key={key} value={key}>
                  {PRICE_FILTER_LABELS[key]}
                </option>
              ))}
            </select>

            <div className="relative">
              <ArrowUpDown
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-accent"
                aria-hidden="true"
              />
              <select
                value={sortMode}
                onChange={(e) => onSortChange(e.target.value as ShopSortMode)}
                aria-label="Sắp xếp sản phẩm"
                className="min-h-11 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-sm font-semibold text-navy focus:border-accent focus:outline-none sm:w-48"
              >
                <option value="featured">Đề xuất & nổi bật</option>
                <option value="newest">Mới cập nhật</option>
                <option value="price_asc">Giá thấp đến cao</option>
                <option value="price_desc">Giá cao đến thấp</option>
              </select>
            </div>
          </div>
        </div>

        <div
          className="mt-6 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Lọc theo danh mục thiết bị"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => onCategoryChange("all")}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
              selectedCategory === "all"
                ? "bg-navy text-white shadow-sm"
                : "border border-line bg-white text-navy hover:border-navy hover:bg-accent-soft"
            }`}
          >
            <span>{data.allTabLabel}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                selectedCategory === "all" ? "bg-cta text-navy" : "bg-surface-alt text-muted"
              }`}
            >
              {totalCount}
            </span>
          </button>

          {SHOP_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            const count = categoryCounts.get(cat.id) ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
                  active
                    ? "bg-navy text-white shadow-sm"
                    : "border border-line bg-white text-navy hover:border-navy hover:bg-accent-soft"
                }`}
              >
                <span>{cat.shortLabel}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active ? "bg-cta text-navy" : "bg-surface-alt text-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {hasActiveFilters ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-muted">Đang lọc:</span>
            {selectedCategory !== "all" ? (
              <button
                type="button"
                onClick={() => onCategoryChange("all")}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-navy/20 bg-white px-3 py-1 font-bold text-navy hover:border-navy"
              >
                Nhóm: {getShopCategoryLabel(selectedCategory)}
                <X className="size-3.5 text-muted" aria-hidden="true" />
              </button>
            ) : null}
            {trimmedQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-navy/20 bg-white px-3 py-1 font-bold text-navy hover:border-navy"
              >
                Từ khóa: &ldquo;{trimmedQuery}&rdquo;
                <X className="size-3.5 text-muted" aria-hidden="true" />
              </button>
            ) : null}
            {priceFilter !== "all" ? (
              <button
                type="button"
                onClick={() => onPriceFilterChange("all")}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-navy/20 bg-white px-3 py-1 font-bold text-navy hover:border-navy"
              >
                {PRICE_FILTER_LABELS[priceFilter]}
                <X className="size-3.5 text-muted" aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 font-bold text-navy underline hover:text-cta-hover"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {data.resetLabel}
            </button>
          </div>
        ) : null}

        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-line bg-white p-8 text-center md:p-12">
            <p className="text-lg font-extrabold text-navy">
              {data.emptyTitle}
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted">
              {data.emptyDescription}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {SHOP_QUICK_KEYWORDS.slice(0, 4).map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    onCategoryChange("all");
                    onPriceFilterChange("all");
                    onSearchChange(kw);
                  }}
                  className="min-h-10 rounded-xl border border-line bg-surface-alt px-3.5 text-xs font-bold text-navy hover:border-accent hover:bg-white"
                >
                  Tìm &ldquo;{kw}&rdquo;
                </button>
              ))}
            </div>
            <button type="button" onClick={onResetFilters} className="btn-cta mt-6">
              Xem toàn bộ {totalCount} thiết bị
            </button>
          </div>
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ShopProductCard key={product.id} product={product} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
