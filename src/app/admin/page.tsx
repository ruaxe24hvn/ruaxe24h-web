import type { Metadata } from "next";
import { Suspense } from "react";
import { FileText, Inbox, Package } from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import LeadsManager from "@/components/admin/LeadsManager";
import { ADMIN_CARD } from "@/lib/admin-helpers";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { Lead } from "@/types/database";

export const metadata: Metadata = {
  title: "Khách hàng & Đơn hàng",
};

async function DashboardContent() {
  const supabase = await createSupabaseServer();
  let leads: Lead[] = [];
  let newLeadsCount = 0;
  let productsCount = 0;
  let postsCount = 0;

  if (supabase) {
    const [leadsRes, newRes, prodRes, postRes] = await Promise.all([
      supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("posts").select("id", { count: "exact", head: true }),
    ]);

    leads = (leadsRes.data as Lead[] | null) ?? [];
    newLeadsCount = newRes.count ?? leads.filter((l) => l.status === "new").length;
    productsCount = prodRes.count ?? 0;
    postsCount = postRes.count ?? 0;
  }

  const stats = [
    { label: "Khách hàng mới", value: newLeadsCount, icon: Inbox, highlight: true },
    { label: "Tổng sản phẩm", value: productsCount, icon: Package, highlight: false },
    { label: "Tổng bài viết", value: postsCount, icon: FileText, highlight: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Khách hàng & Đơn hàng</h1>
        <p className="mt-1 text-sm text-muted">
          Theo dõi yêu cầu tư vấn, cấu hình máy BlinkPay và đơn đặt hàng SKU mới nhất.
        </p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, highlight }) => (
          <div key={label} className={`${ADMIN_CARD} flex items-center justify-between`}>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-muted">{label}</dt>
              <dd className={`mt-1 text-3xl font-extrabold ${highlight ? "text-cta-hover" : "text-navy"}`}>
                {value}
              </dd>
            </div>
            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Icon className="size-6" aria-hidden="true" />
            </span>
          </div>
        ))}
      </dl>

      <LeadsManager initialLeads={leads} />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Khách hàng & Đơn hàng" />}>
      <DashboardContent />
    </Suspense>
  );
}
