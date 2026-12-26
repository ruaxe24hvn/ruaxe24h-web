"use client";

import { useState } from "react";
import { Package, Tags } from "lucide-react";
import PricingManager from "@/components/admin/PricingManager";
import ProductsManager from "@/components/admin/ProductsManager";
import type { PricingAddon, PricingPackage, Product } from "@/types/database";

export type ProductsWorkspaceTab = "products" | "pricing";

export default function ProductsWorkspace({
  initialProducts,
  initialPackages,
  initialAddons,
  initialTab = "products",
}: {
  initialProducts: readonly Product[];
  initialPackages: readonly PricingPackage[];
  initialAddons: readonly PricingAddon[];
  initialTab?: ProductsWorkspaceTab;
}) {
  const [activeTab, setActiveTab] = useState<ProductsWorkspaceTab>(initialTab);

  function switchTab(next: ProductsWorkspaceTab) {
    setActiveTab(next);
    if (typeof window !== "undefined") {
      const url = next === "pricing" ? "/admin/products?tab=pricing" : "/admin/products";
      window.history.replaceState(null, "", url);
    }
  }

  const pricingCount = initialPackages.length + initialAddons.length;

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Quản lý sản phẩm và bảng giá"
        className="flex flex-wrap gap-2 border-b border-line pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "products"}
          onClick={() => switchTab("products")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
            activeTab === "products"
              ? "bg-navy text-white shadow-sm"
              : "border border-line bg-white text-navy hover:bg-accent-soft"
          }`}
        >
          <Package className="size-4" aria-hidden="true" />
          Sản phẩm & Thiết bị
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              activeTab === "products" ? "bg-white/20 text-white" : "bg-surface-alt text-muted"
            }`}
          >
            {initialProducts.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "pricing"}
          onClick={() => switchTab("pricing")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
            activeTab === "pricing"
              ? "bg-navy text-white shadow-sm"
              : "border border-line bg-white text-navy hover:bg-accent-soft"
          }`}
        >
          <Tags className="size-4" aria-hidden="true" />
          Bảng giá & Gói lắp đặt
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              activeTab === "pricing" ? "bg-white/20 text-white" : "bg-surface-alt text-muted"
            }`}
          >
            {pricingCount}
          </span>
        </button>
      </div>

      {activeTab === "products" ? (
        <ProductsManager initialProducts={initialProducts} />
      ) : (
        <PricingManager initialPackages={initialPackages} initialAddons={initialAddons} />
      )}
    </div>
  );
}
