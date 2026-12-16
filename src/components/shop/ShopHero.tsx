"use client";

import { Search, ShieldCheck, ShoppingCart, Truck, Verified } from "lucide-react";
import { useCart } from "@/components/shop/CartContext";

export interface ShopHeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onQuickSearchSubmit: () => void;
}

const HIGHLIGHTS = [
  { icon: Verified, text: "Chính hãng BlinkPay & EZ Wash" },
  { icon: ShieldCheck, text: "Bảo hành 12/6 tháng, 1 đổi 1 lỗi kỹ thuật" },
  { icon: Truck, text: "Miễn phí lắp đặt nội thành TP.HCM & Hà Nội" },
] as const;

export default function ShopHero({ searchQuery, onSearchChange, onQuickSearchSubmit }: ShopHeroProps) {
  const { totalCount, openCart } = useCart();

  return (
    <div className="bg-navy text-white">
      <div className="container-site py-14 md:py-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-navy-light px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
              <Verified className="size-4" aria-hidden="true" />
              Cửa hàng chính hãng · Rửa xe 24h by EZ Wash
            </p>
            <h1 className="text-3xl font-extrabold uppercase leading-[1.15] tracking-tight md:text-5xl">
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

          <button
            type="button"
            onClick={openCart}
            className="btn-cta w-fit shrink-0"
            aria-label={`Mở giỏ hàng hiện có ${totalCount} sản phẩm`}
          >
            <ShoppingCart className="size-5" aria-hidden="true" />
            Giỏ hàng ({totalCount})
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onQuickSearchSubmit();
          }}
          className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
          role="search"
          aria-label="Tìm kiếm nhanh thiết bị và phụ kiện"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm bộ quét QR BlinkPay, máy cao áp, súng phun hoặc mã SKU..."
              aria-label="Từ khóa tìm kiếm sản phẩm"
              className="min-h-12 w-full rounded-xl border border-white/20 bg-white pl-11 pr-4 text-sm text-ink placeholder:text-slate-500 focus:border-accent focus:outline-none"
            />
          </div>
          <button type="submit" className="btn-cta shrink-0">
            Tìm thiết bị
          </button>
        </form>
      </div>
    </div>
  );
}
