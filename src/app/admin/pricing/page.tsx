import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import PricingManager from "@/components/admin/PricingManager";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { PricingAddon, PricingPackage } from "@/types/database";

export const metadata: Metadata = {
  title: "Gói & Tuỳ chọn tính giá",
};

async function PricingContent() {
  let packages: PricingPackage[] = [];
  let addons: PricingAddon[] = [];
  const supabase = await createSupabaseServer();
  if (supabase) {
    const [pkgRes, addonRes] = await Promise.all([
      supabase.from("pricing_packages").select("*").order("sort_order", { ascending: true }),
      supabase.from("pricing_addons").select("*").order("sort_order", { ascending: true }),
    ]);
    packages = (pkgRes.data as PricingPackage[] | null) ?? [];
    addons = (addonRes.data as PricingAddon[] | null) ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Gói & Tuỳ chọn tính giá</h1>
        <p className="mt-1 text-sm text-muted">
          Cập nhật 3 gói cấu hình bộ điều khiển BlinkPay và danh mục tùy chọn nâng cấp thêm cho công cụ tính giá trang Sản phẩm.
        </p>
      </div>
      <PricingManager initialPackages={packages} initialAddons={addons} />
    </div>
  );
}

export default function AdminPricingPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Gói & Tuỳ chọn tính giá" />}>
      <PricingContent />
    </Suspense>
  );
}
