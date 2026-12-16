"use client";

import { Cpu, Droplets, Laptop, PackageCheck, QrCode, Wrench } from "lucide-react";
import { SHOP_CATEGORIES, resolveShopCategory } from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

export interface ShopCategoriesProps {
  products: readonly Product[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

const ICONS: Record<string, typeof QrCode> = {
  "bo-quet-qr": QrCode,
  "thiet-bi-tram-rua": Droplets,
  "phu-kien-lap-dat": Wrench,
  "linh-kien-thay-the": Cpu,
  "dich-vu-phan-mem": Laptop,
};

export default function ShopCategories({ products, selectedCategory, onSelectCategory }: ShopCategoriesProps) {
  const counts = new Map<string, number>();
  for (const product of products) {
    const id = resolveShopCategory(product);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <PackageCheck className="size-4 text-accent" aria-hidden="true" />
            Danh mục sản phẩm chính hãng
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            5 NHÓM THIẾT BỊ & PHỤ KIỆN
          </h2>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SHOP_CATEGORIES.map((cat) => {
            const Icon = ICONS[cat.id] ?? PackageCheck;
            const count = counts.get(cat.id) ?? 0;
            const active = selectedCategory === cat.id;

            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`flex h-full w-full flex-col justify-between rounded-2xl border p-5 text-left transition-colors duration-200 ${
                    active
                      ? "border-navy bg-navy text-white shadow-md"
                      : "border-line bg-surface-alt text-navy shadow-sm hover:border-accent hover:bg-white hover:shadow-md"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex size-11 items-center justify-center rounded-xl ${
                          active ? "bg-navy-light text-cta" : "bg-accent-soft text-accent"
                        }`}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          active ? "bg-cta text-navy" : "bg-white text-navy"
                        }`}
                      >
                        {count} sản phẩm
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-extrabold">{cat.label}</h3>
                    <p className={`mt-1.5 text-xs leading-relaxed ${active ? "text-slate-200" : "text-muted"}`}>
                      {cat.description}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
