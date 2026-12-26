import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import ProductsWorkspace, { type ProductsWorkspaceTab } from "@/components/admin/ProductsWorkspace";
import { createSupabaseAdmin } from "@/lib/admin-auth";
import type { PricingAddon, PricingPackage, Product } from "@/types/database";

export const metadata: Metadata = {
  title: "Sản phẩm & Bảng giá",
};

async function ProductsContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  await connection();
  const [params, supabase] = await Promise.all([
    searchParams,
    createSupabaseAdmin(),
  ]);

  const rawTab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const initialTab: ProductsWorkspaceTab = rawTab?.trim().toLowerCase() === "pricing" ? "pricing" : "products";

  let products: Product[] = [];
  let packages: PricingPackage[] = [];
  let addons: PricingAddon[] = [];

  if (supabase) {
    const [prodRes, pkgRes, addonRes] = await Promise.all([
      supabase.from("products").select("*").order("sort_order", { ascending: true }),
      supabase.from("pricing_packages").select("*").order("sort_order", { ascending: true }),
      supabase.from("pricing_addons").select("*").order("sort_order", { ascending: true }),
    ]);
    products = (prodRes.data as Product[] | null) ?? [];
    packages = (pkgRes.data as PricingPackage[] | null) ?? [];
    addons = (addonRes.data as PricingAddon[] | null) ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Sản phẩm & Bảng giá</h1>
        <p className="mt-1 text-sm text-muted">
          Quản lý thiết bị, phụ kiện, linh kiện thay thế cùng các gói lắp đặt và tùy chọn tính giá trên website.
        </p>
      </div>
      <ProductsWorkspace
        initialProducts={products}
        initialPackages={packages}
        initialAddons={addons}
        initialTab={initialTab}
      />
    </div>
  );
}

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Sản phẩm & Bảng giá" />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
