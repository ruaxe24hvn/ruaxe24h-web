"use client";

import { Search, ShieldCheck, Tag, Truck, Verified, X } from "lucide-react";
import { SHOP_CATEGORIES, SHOP_QUICK_KEYWORDS } from "@/lib/shop-helpers";
import { resolveShopHeroData } from "@/lib/studio/system-defaults";
import {
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface ShopHeroProps {
  searchQuery: string;
  selectedCategory: string;
  totalProducts: number;
  matchedCount: number;
  onSearchChange: (value: string) => void;
  onSelectCategory: (categoryId: string) => void;
  onQuickSearchSubmit: () => void;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const HIGHLIGHT_ICON_MAP = {
  verified: Verified,
  shield: ShieldCheck,
  truck: Truck,
} as const;
const HIGHLIGHT_ICONS = [Verified, ShieldCheck, Truck] as const;

export default function ShopHero({
  searchQuery,
  selectedCategory,
  totalProducts,
  matchedCount,
  onSearchChange,
  onSelectCategory,
  onQuickSearchSubmit,
  overrides,
  onSelectField,
  activeField,
}: ShopHeroProps) {
  const hasFilter = searchQuery.trim().length > 0 || selectedCategory !== "all";
  const data = resolveShopHeroData(overrides);

  const eyebrowAttr = studioEditAttr(onSelectField, "eyebrow", activeField);
  const titleAttr = studioEditAttr(onSelectField, "title", activeField);
  const searchAttr = studioEditAttr(onSelectField, "search", activeField);

  return (
    <div className="hero-surface">
      <div className="container-site pb-14 pt-12 md:pb-20 md:pt-16">
        <div className="max-w-3xl space-y-5">
          <p
            className={`eyebrow-pill border border-accent/35 bg-navy-light/90 text-accent ${eyebrowAttr.className}`}
            onClick={eyebrowAttr.onClick}
            title={eyebrowAttr.title}
            data-studio-field={eyebrowAttr["data-studio-field"]}
          >
            <Verified className="size-4 shrink-0" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h1
            className={`heading-hero ${titleAttr.className}`}
            onClick={titleAttr.onClick}
            title={titleAttr.title}
            data-studio-field={titleAttr["data-studio-field"]}
          >
            {data.title}
          </h1>
          <ul className="grid gap-3 pt-1 sm:grid-cols-3">
            {data.highlights.map((item, idx) => {
              const Icon =
                HIGHLIGHT_ICON_MAP[item.icon as keyof typeof HIGHLIGHT_ICON_MAP] ??
                HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
              const hlAttr = studioEditAttr(onSelectField, `highlights:${idx}`, activeField);
              return (
                <li
                  key={`${idx}-${item.text}`}
                  className={`flex items-start gap-2.5 rounded-2xl border border-white/15 bg-navy-light/75 p-3.5 text-sm font-medium text-slate-100 ${hlAttr.className}`}
                  onClick={hlAttr.onClick}
                  title={hlAttr.title}
                  data-studio-field={hlAttr["data-studio-field"]}
                >
                  <Icon className="mt-0.5 size-5 shrink-0 text-cta" aria-hidden="true" />
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onQuickSearchSubmit();
          }}
          className={`mt-8 max-w-3xl space-y-3 ${searchAttr.className}`}
          onClick={searchAttr.onClick}
          title={searchAttr.title}
          data-studio-field={searchAttr["data-studio-field"]}
          role="search"
          aria-label="Tìm kiếm nhanh thiết bị và phụ kiện"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex min-h-12 flex-1 flex-col overflow-hidden rounded-xl border border-white/20 bg-white focus-within:border-accent sm:flex-row sm:items-center">
              <div className="relative flex flex-1 items-center">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={data.searchPlaceholder}
                  aria-label="Từ khóa tìm kiếm sản phẩm"
                  className="min-h-12 w-full bg-transparent pl-11 pr-10 text-sm text-ink placeholder:text-slate-500 focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="tap-target absolute right-1 top-1/2 -translate-y-1/2 rounded-lg text-muted hover:text-navy"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="border-t border-line sm:border-l sm:border-t-0">
                <select
                  value={selectedCategory}
                  onChange={(e) => onSelectCategory(e.target.value)}
                  aria-label="Chọn nhóm thiết bị cần tìm"
                  className="min-h-11 w-full bg-surface-alt px-3.5 text-sm font-semibold text-navy focus:outline-none sm:min-h-12 sm:w-48"
                >
                  <option value="all">Tất cả danh mục ({totalProducts})</option>
                  {SHOP_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn-cta min-h-12 shrink-0">
              {data.searchButtonLabel}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                <Tag className="size-3.5 text-accent" aria-hidden="true" />
                {data.quickHintLabel}
              </span>
              {SHOP_QUICK_KEYWORDS.map((kw) => {
                const isSelected = searchQuery.trim().toLowerCase() === kw.toLowerCase();
                return (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => {
                      onSearchChange(isSelected ? "" : kw);
                      if (!isSelected) onQuickSearchSubmit();
                    }}
                    className={`min-h-8 rounded-full border px-3 py-1 text-xs font-semibold transition-colors duration-200 ${
                      isSelected
                        ? "border-cta bg-cta text-navy"
                        : "border-white/20 bg-navy-light/80 text-slate-100 hover:border-accent hover:text-white"
                    }`}
                  >
                    {kw}
                  </button>
                );
              })}
            </div>

            {hasFilter ? (
              <span className="font-semibold text-accent" aria-live="polite">
                Khớp {matchedCount} / {totalProducts} thiết bị
              </span>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}
