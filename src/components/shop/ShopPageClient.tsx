"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import SectionGate from "@/components/layout/SectionGate";
import ShopCatalog, { type ShopPriceFilter, type ShopSortMode } from "@/components/shop/ShopCatalog";
import ShopCategories from "@/components/shop/ShopCategories";
import ShopHero from "@/components/shop/ShopHero";
import ShopNewArrivals from "@/components/shop/ShopNewArrivals";
import ShopOrderSteps from "@/components/shop/ShopOrderSteps";
import { pickSection } from "@/lib/page-helpers";
import {
  buildProductSearchText,
  isPricedProduct,
  matchesProductQuery,
  normalizeViSearch,
  resolveShopCategory,
} from "@/lib/shop-helpers";
import type { PageSectionsMap, Product } from "@/types/database";

export interface ShopPageClientProps {
  products: readonly Product[];
  sections: PageSectionsMap;
  faqSlot: ReactNode;
}

export default function ShopPageClient({ products, sections, faqSlot }: ShopPageClientProps) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<ShopSortMode>("featured");
  const [priceFilter, setPriceFilter] = useState<ShopPriceFilter>("all");

  const deferredQuery = useDeferredValue(searchQuery);
  const normalizedQuery = normalizeViSearch(deferredQuery);

  const indexedProducts = useMemo(
    () =>
      products.map((product) => ({
        product,
        categoryId: resolveShopCategory(product),
        priced: isPricedProduct(product),
        searchText: buildProductSearchText(product),
      })),
    [products],
  );

  const { categoryCounts, filteredProducts } = useMemo(() => {
    const counts = new Map<string, number>();
    const matched: Product[] = [];

    for (const entry of indexedProducts) {
      const matchQuery = matchesProductQuery(entry.searchText, normalizedQuery);
      const matchPrice =
        priceFilter === "all" ||
        (priceFilter === "priced" ? entry.priced : !entry.priced);

      if (matchQuery && matchPrice) {
        counts.set(entry.categoryId, (counts.get(entry.categoryId) ?? 0) + 1);
        if (selectedCategory === "all" || entry.categoryId === selectedCategory) {
          matched.push(entry.product);
        }
      }
    }

    const sorted = matched.toSorted((a, b) => {
      if (sortMode === "price_asc") {
        const pa = isPricedProduct(a) ? (a.price as number) : Number.MAX_SAFE_INTEGER;
        const pb = isPricedProduct(b) ? (b.price as number) : Number.MAX_SAFE_INTEGER;
        return pa !== pb ? pa - pb : a.sort_order - b.sort_order;
      }
      if (sortMode === "price_desc") {
        const pa = isPricedProduct(a) ? (a.price as number) : -1;
        const pb = isPricedProduct(b) ? (b.price as number) : -1;
        return pa !== pb ? pb - pa : a.sort_order - b.sort_order;
      }
      if (sortMode === "newest") {
        const newDiff = Number(Boolean(b.is_new)) - Number(Boolean(a.is_new));
        return newDiff !== 0 ? newDiff : a.sort_order - b.sort_order;
      }
      const featDiff = Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
      if (featDiff !== 0) return featDiff;
      const newDiff = Number(Boolean(b.is_new)) - Number(Boolean(a.is_new));
      return newDiff !== 0 ? newDiff : a.sort_order - b.sort_order;
    });

    return { categoryCounts: counts, filteredProducts: sorted };
  }, [indexedProducts, normalizedQuery, priceFilter, selectedCategory, sortMode]);

  const sec = (name: string) => pickSection(sections, "shop", name);
  const heroSec = sec("hero");
  const catSec = sec("categories");
  const newSec = sec("new_arrivals");
  const stepsSec = sec("order_steps");
  const catalogSec = sec("catalog");

  function scrollToCatalog() {
    document.getElementById("danh-muc-san-pham")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleSelectCategoryCard(catId: string) {
    if (catId === "all") {
      setSelectedCategory("all");
      return;
    }
    setSelectedCategory((prev) => (prev === catId ? "all" : catId));
    scrollToCatalog();
  }

  function handleResetFilters() {
    setSelectedCategory("all");
    setSearchQuery("");
    setPriceFilter("all");
  }

  return (
    <>
      <SectionGate id="hero-cua-hang" showDesktop={heroSec?.show_desktop} showMobile={heroSec?.show_mobile}>
        <ShopHero
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          totalProducts={products.length}
          matchedCount={filteredProducts.length}
          onSearchChange={setSearchQuery}
          onSelectCategory={setSelectedCategory}
          onQuickSearchSubmit={scrollToCatalog}
        />
      </SectionGate>

      <SectionGate id="nhom-san-pham" showDesktop={catSec?.show_desktop} showMobile={catSec?.show_mobile}>
        <ShopCategories
          products={products}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategoryCard}
        />
      </SectionGate>

      <SectionGate id="san-pham-moi" showDesktop={newSec?.show_desktop} showMobile={newSec?.show_mobile}>
        <ShopNewArrivals products={products} />
      </SectionGate>

      <SectionGate id="quy-trinh-dat-hang" showDesktop={stepsSec?.show_desktop} showMobile={stepsSec?.show_mobile}>
        <ShopOrderSteps />
      </SectionGate>

      <SectionGate id="danh-muc-san-pham" showDesktop={catalogSec?.show_desktop} showMobile={catalogSec?.show_mobile}>
        <ShopCatalog
          totalCount={products.length}
          filteredProducts={filteredProducts}
          categoryCounts={categoryCounts}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          sortMode={sortMode}
          priceFilter={priceFilter}
          onCategoryChange={setSelectedCategory}
          onSearchChange={setSearchQuery}
          onSortChange={setSortMode}
          onPriceFilterChange={setPriceFilter}
          onResetFilters={handleResetFilters}
        />
      </SectionGate>

      {faqSlot}
    </>
  );
}
