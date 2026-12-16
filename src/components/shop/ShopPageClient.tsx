"use client";

import { useState, type ReactNode } from "react";
import SectionGate from "@/components/layout/SectionGate";
import ShopCatalog, { type ShopSortMode } from "@/components/shop/ShopCatalog";
import ShopCategories from "@/components/shop/ShopCategories";
import ShopHero from "@/components/shop/ShopHero";
import ShopNewArrivals from "@/components/shop/ShopNewArrivals";
import ShopOrderSection from "@/components/shop/ShopOrderSection";
import ShopOrderSteps from "@/components/shop/ShopOrderSteps";
import { pickSection } from "@/lib/page-helpers";
import type { PageSectionsMap, Product, SiteSettings } from "@/types/database";

export interface ShopPageClientProps {
  products: readonly Product[];
  sections: PageSectionsMap;
  settings: SiteSettings;
  faqSlot: ReactNode;
}

export default function ShopPageClient({ products, sections, settings, faqSlot }: ShopPageClientProps) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<ShopSortMode>("newest");

  const sec = (name: string) => pickSection(sections, "shop", name);
  const heroSec = sec("hero");
  const catSec = sec("categories");
  const newSec = sec("new_arrivals");
  const stepsSec = sec("order_steps");
  const catalogSec = sec("catalog");
  const orderSec = sec("order_form");

  function scrollToCatalog() {
    document.getElementById("danh-muc-san-pham")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleSelectCategory(catId: string) {
    setSelectedCategory((prev) => (prev === catId ? "all" : catId));
    scrollToCatalog();
  }

  return (
    <>
      <SectionGate id="hero-cua-hang" showDesktop={heroSec?.show_desktop} showMobile={heroSec?.show_mobile}>
        <ShopHero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickSearchSubmit={scrollToCatalog}
        />
      </SectionGate>

      <SectionGate id="nhom-san-pham" showDesktop={catSec?.show_desktop} showMobile={catSec?.show_mobile}>
        <ShopCategories
          products={products}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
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
          products={products}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          sortMode={sortMode}
          onCategoryChange={setSelectedCategory}
          onSearchChange={setSearchQuery}
          onSortChange={setSortMode}
        />
      </SectionGate>

      {faqSlot}

      <SectionGate id="dat-hang" showDesktop={orderSec?.show_desktop} showMobile={orderSec?.show_mobile}>
        <ShopOrderSection
          phoneDisplay={settings.phone_display}
          bankName={settings.bank_name}
          bankAccountNumber={settings.bank_account_number}
          bankAccountHolder={settings.bank_account_holder}
        />
      </SectionGate>
    </>
  );
}
