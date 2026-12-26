"use client";

import {
  createContext,
  useContext,
  useDeferredValue,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import ShopCatalog, { type ShopPriceFilter, type ShopSortMode } from "@/components/shop/ShopCatalog";
import ShopCategories from "@/components/shop/ShopCategories";
import ShopHero from "@/components/shop/ShopHero";
import {
  buildProductSearchText,
  isPricedProduct,
  matchesProductQuery,
  normalizeViSearch,
  resolveShopCategory,
} from "@/lib/shop-helpers";
import type { SystemSectionOverrides } from "@/lib/studio/system-sections";
import type { Product } from "@/types/database";

interface ShopFilterState {
  products: readonly Product[];
  selectedCategory: string;
  searchQuery: string;
  sortMode: ShopSortMode;
  priceFilter: ShopPriceFilter;
  filteredProducts: Product[];
  categoryCounts: Map<string, number>;
  setSelectedCategory: (cat: string) => void;
  setSearchQuery: (q: string) => void;
  setSortMode: (mode: ShopSortMode) => void;
  setPriceFilter: (filter: ShopPriceFilter) => void;
  scrollToCatalog: () => void;
  handleSelectCategoryCard: (catId: string) => void;
  handleResetFilters: () => void;
}

const ShopFilterContext = createContext<ShopFilterState | null>(null);

function useShopFilterState(products: readonly Product[]): ShopFilterState {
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
        priceFilter === "all" || (priceFilter === "priced" ? entry.priced : !entry.priced);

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

  function scrollToCatalog() {
    document
      .getElementById("danh-muc-san-pham")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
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

  return {
    products,
    selectedCategory,
    searchQuery,
    sortMode,
    priceFilter,
    filteredProducts,
    categoryCounts,
    setSelectedCategory,
    setSearchQuery,
    setSortMode,
    setPriceFilter,
    scrollToCatalog,
    handleSelectCategoryCard,
    handleResetFilters,
  };
}

export function ShopFilterProvider({
  products,
  children,
}: {
  products: readonly Product[];
  children: ReactNode;
}) {
  const value = useShopFilterState(products);
  return <ShopFilterContext.Provider value={value}>{children}</ShopFilterContext.Provider>;
}

interface BridgeBaseProps {
  products: readonly Product[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

function ShopHeroLocal({ products, overrides, onSelectField, activeField }: BridgeBaseProps) {
  const s = useShopFilterState(products);
  return (
    <ShopHero
      searchQuery={s.searchQuery}
      selectedCategory={s.selectedCategory}
      totalProducts={s.products.length}
      matchedCount={s.filteredProducts.length}
      onSearchChange={s.setSearchQuery}
      onSelectCategory={s.setSelectedCategory}
      onQuickSearchSubmit={s.scrollToCatalog}
      overrides={overrides}
      onSelectField={onSelectField}
      activeField={activeField}
    />
  );
}

export function ShopHeroBridge(props: BridgeBaseProps) {
  const ctx = useContext(ShopFilterContext);
  if (!ctx) return <ShopHeroLocal {...props} />;
  return (
    <ShopHero
      searchQuery={ctx.searchQuery}
      selectedCategory={ctx.selectedCategory}
      totalProducts={ctx.products.length}
      matchedCount={ctx.filteredProducts.length}
      onSearchChange={ctx.setSearchQuery}
      onSelectCategory={ctx.setSelectedCategory}
      onQuickSearchSubmit={ctx.scrollToCatalog}
      overrides={props.overrides}
      onSelectField={props.onSelectField}
      activeField={props.activeField}
    />
  );
}

function ShopCategoriesLocal({ products, overrides, onSelectField, activeField }: BridgeBaseProps) {
  const s = useShopFilterState(products);
  return (
    <ShopCategories
      products={s.products}
      selectedCategory={s.selectedCategory}
      onSelectCategory={s.handleSelectCategoryCard}
      overrides={overrides}
      onSelectField={onSelectField}
      activeField={activeField}
    />
  );
}

export function ShopCategoriesBridge(props: BridgeBaseProps) {
  const ctx = useContext(ShopFilterContext);
  if (!ctx) return <ShopCategoriesLocal {...props} />;
  return (
    <ShopCategories
      products={ctx.products}
      selectedCategory={ctx.selectedCategory}
      onSelectCategory={ctx.handleSelectCategoryCard}
      overrides={props.overrides}
      onSelectField={props.onSelectField}
      activeField={props.activeField}
    />
  );
}

function ShopCatalogLocal({ products, overrides, onSelectField, activeField }: BridgeBaseProps) {
  const s = useShopFilterState(products);
  return (
    <ShopCatalog
      totalCount={s.products.length}
      filteredProducts={s.filteredProducts}
      categoryCounts={s.categoryCounts}
      selectedCategory={s.selectedCategory}
      searchQuery={s.searchQuery}
      sortMode={s.sortMode}
      priceFilter={s.priceFilter}
      onCategoryChange={s.setSelectedCategory}
      onSearchChange={s.setSearchQuery}
      onSortChange={s.setSortMode}
      onPriceFilterChange={s.setPriceFilter}
      onResetFilters={s.handleResetFilters}
      overrides={overrides}
      onSelectField={onSelectField}
      activeField={activeField}
    />
  );
}

export function ShopCatalogBridge(props: BridgeBaseProps) {
  const ctx = useContext(ShopFilterContext);
  if (!ctx) return <ShopCatalogLocal {...props} />;
  return (
    <ShopCatalog
      totalCount={ctx.products.length}
      filteredProducts={ctx.filteredProducts}
      categoryCounts={ctx.categoryCounts}
      selectedCategory={ctx.selectedCategory}
      searchQuery={ctx.searchQuery}
      sortMode={ctx.sortMode}
      priceFilter={ctx.priceFilter}
      onCategoryChange={ctx.setSelectedCategory}
      onSearchChange={ctx.setSearchQuery}
      onSortChange={ctx.setSortMode}
      onPriceFilterChange={ctx.setPriceFilter}
      onResetFilters={ctx.handleResetFilters}
      overrides={props.overrides}
      onSelectField={props.onSelectField}
      activeField={props.activeField}
    />
  );
}
