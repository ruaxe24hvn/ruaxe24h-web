import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import ProductsManager from "@/components/admin/ProductsManager";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { Product } from "@/types/database";

export const metadata: Metadata = {
  title: "Sản phẩm & Cửa hàng",
};

async function ProductsContent() {
  let products: Product[] = [];
  const supabase = await createSupabaseServer();
  if (supabase) {
    const { data } = await supabase.from("products").select("*").order("sort_order", { ascending: true });
    products = (data as Product[] | null) ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Sản phẩm & Cửa hàng</h1>
        <p className="mt-1 text-sm text-muted">
          Quản lý thiết bị, phụ kiện, linh kiện thay thế và dịch vụ phần mềm hiển thị tại Cửa hàng.
        </p>
      </div>
      <ProductsManager initialProducts={products} />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Sản phẩm & Cửa hàng" />}>
      <ProductsContent />
    </Suspense>
  );
}
