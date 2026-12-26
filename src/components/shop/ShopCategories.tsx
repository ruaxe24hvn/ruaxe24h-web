"use client";

import { ArrowRight, Droplets, Fan, Gauge, PackageCheck, QrCode, Sparkles, Wrench } from "lucide-react";
import { SHOP_CATEGORIES, resolveShopCategory } from "@/lib/shop-helpers";
import { getShopCategoriesDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Product } from "@/types/database";

export interface ShopCategoriesProps {
  products: readonly Product[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const ICONS: Record<string, typeof QrCode> = {
  "bo-quet-qr": QrCode,
  "may-rua-xe-cao-ap": Droplets,
  "bo-tao-bot-tuyet": Sparkles,
  "may-nen-khi": Gauge,
  "may-hut-bui": Fan,
  "phu-kien-linh-kien": Wrench,
};

export default function ShopCategories({
  products,
  selectedCategory,
  onSelectCategory,
  overrides,
  onSelectField,
  activeField,
}: ShopCategoriesProps) {
  const counts = new Map<string, number>();
  for (const product of products) {
    const id = resolveShopCategory(product);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  const data = mergeSectionData(getShopCategoriesDefaultData(), overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const labelsAttr = studioEditAttr(onSelectField, "labels", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div
            className={`max-w-2xl ${headerAttr.className}`}
            onClick={headerAttr.onClick}
            title={headerAttr.title}
            data-studio-field={headerAttr["data-studio-field"]}
          >
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <PackageCheck className="size-4 text-accent" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
            <p className="mt-3 text-base leading-relaxed text-muted">{data.description}</p>
          </div>

          {selectedCategory !== "all" ? (
            <button
              type="button"
              onClick={() => onSelectCategory("all")}
              className={`inline-flex min-h-11 w-fit shrink-0 items-center justify-center rounded-xl border border-line bg-surface-alt px-4 text-sm font-bold text-navy transition-colors duration-200 hover:border-navy hover:bg-white ${labelsAttr.className}`}
            >
              {data.viewAllPrefix} ({products.length})
            </button>
          ) : null}
        </div>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SHOP_CATEGORIES.map((cat, idx) => {
            const Icon = ICONS[cat.id] ?? PackageCheck;
            const count = counts.get(cat.id) ?? 0;
            const active = selectedCategory === cat.id;

            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  aria-pressed={active}
                  className={`group flex h-full w-full flex-col justify-between rounded-2xl border p-5 text-left transition-colors duration-200 md:p-6 ${
                    active
                      ? "border-navy bg-navy text-white shadow-md"
                      : "border-line bg-surface-alt text-navy shadow-sm hover:border-accent hover:bg-white hover:shadow-md"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex size-12 items-center justify-center rounded-xl ${
                          active ? "bg-navy-light text-cta" : "bg-navy text-accent"
                        }`}
                      >
                        <Icon className="size-6" aria-hidden="true" />
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-xs font-bold ${
                            active ? "text-accent" : "text-muted"
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            active ? "bg-cta text-navy" : "border border-line bg-white text-navy"
                          }`}
                        >
                          {count} sản phẩm
                        </span>
                      </div>
                    </div>
                    <h3 className="mt-4 text-lg font-extrabold leading-snug">{cat.label}</h3>
                    <p className={`mt-2 text-sm leading-relaxed ${active ? "text-slate-200" : "text-muted"}`}>
                      {cat.description}
                    </p>
                  </div>

                  <div
                    className={`mt-5 flex items-center justify-between gap-2 border-t pt-3.5 text-xs font-bold ${
                      active ? "border-white/15 text-cta" : "border-line text-navy"
                    }`}
                  >
                    <span className={active ? "text-slate-200" : "text-muted"}>{cat.specHint}</span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 ${labelsAttr.className}`}
                      onClick={labelsAttr.onClick}
                      title={labelsAttr.title}
                      data-studio-field={labelsAttr["data-studio-field"]}
                    >
                      {active ? data.activeFilterLabel : data.viewGroupLabel}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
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
