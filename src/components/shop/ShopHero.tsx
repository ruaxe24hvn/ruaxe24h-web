"use client";

import { Search, ShieldCheck, Tag, Truck, Verified, X } from "lucide-react";
import { SHOP_CATEGORIES, SHOP_QUICK_KEYWORDS } from "@/lib/shop-helpers";

export interface ShopHeroProps {
  searchQuery: string;
  selectedCategory: string;
  totalProducts: number;
  matchedCount: number;
  onSearchChange: (value: string) => void;
  onSelectCategory: (categoryId: string) => void;
  onQuickSearchSubmit: () => void;
}

const HIGHLIGHTS = [
  { icon: Verified, text: "Chính hãng BlinkPay & EZ Wash" },
  { icon: ShieldCheck, text: "Bảo hành 12/6 tháng, 1 đổi 1 lỗi kỹ thuật" },
  { icon: Truck, text: "Miễn phí lắp đặt nội thành TP.HCM & Hà Nội" },
] as const;

export default function ShopHero({
  searchQuery,
  selectedCategory,
  totalProducts,
  matchedCount,
  onSearchChange,
  onSelectCategory,
  onQuickSearchSubmit,
}: ShopHeroProps) {
  const hasFilter = searchQuery.trim().length > 0 || selectedCategory !== "all";

  return (
    <div className="hero-surface">
      <div className="container-site pb-14 pt-12 md:pb-20 md:pt-16">
        <div className="max-w-3xl space-y-5">
          <p className="eyebrow-pill border border-accent/35 bg-navy-light/90 text-accent">
            <Verified className="size-4 shrink-0" aria-hidden="true" />
            Cửa hàng chính hãng · Rửa xe 24h by EZ Wash
          </p>
          <h1 className="heading-hero">
            THIẾT BỊ VÀ PHỤ KIỆN CHO ĐIỂM RỬA XE
          </h1>
          <ul className="grid gap-3 pt-1 sm:grid-cols-3">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-start gap-2.5 rounded-2xl border border-white/15 bg-navy-light/75 p-3.5 text-sm font-medium text-slate-100"
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-cta" aria-hidden="true" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onQuickSearchSubmit();
          }}
          className="mt-8 max-w-3xl space-y-3"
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
                  placeholder="Tìm bộ quét QR BlinkPay, máy cao áp, bọt tuyết hoặc mã SKU..."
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
              Tìm thiết bị
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                <Tag className="size-3.5 text-accent" aria-hidden="true" />
                Gợi ý nhanh:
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
