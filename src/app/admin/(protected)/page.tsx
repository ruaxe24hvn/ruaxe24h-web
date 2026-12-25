import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  FileText,
  Globe,
  Home,
  Inbox,
  Package,
  Phone,
  Sparkles,
  Star,
  Store,
} from "lucide-react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import LeadsManager from "@/components/admin/LeadsManager";
import { ADMIN_CARD } from "@/lib/admin-helpers";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { Lead } from "@/types/database";

export const metadata: Metadata = {
  title: "Khách hàng & Đơn hàng",
};

const QUICK_PAGE_LINKS = [
  { href: "/admin/pages?tab=branding", label: "Favicon & Tiêu đề", desc: "Tab trình duyệt, SEO", icon: Globe },
  { href: "/admin/pages?tab=home", label: "Trang chủ", desc: "Hero, chỉ số, bảng giá", icon: Home },
  { href: "/admin/pages?tab=product", label: "Sản phẩm", desc: "Gói BlinkPay & tùy chọn", icon: Sparkles },
  { href: "/admin/pages?tab=shop", label: "Cửa hàng", desc: "Thiết bị & linh kiện", icon: Store },
  { href: "/admin/pages?tab=blog", label: "Bài viết", desc: "Markdown & lộ trình đọc", icon: FileText },
  { href: "/admin/pages?tab=reviews", label: "Đánh giá", desc: "Điểm lắp, video, FAQ", icon: Star },
  { href: "/admin/pages?tab=contact", label: "Liên hệ", desc: "Hotline, ngân hàng, đội ngũ", icon: Phone },
] as const;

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

      <section className={ADMIN_CARD}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-navy">Chỉnh sửa nhanh từng trang lớn</h2>
            <p className="text-xs text-muted">
              Bấm vào từng trang để mở trình chỉnh sửa trực quan kèm xem trước và bật/tắt khối.
            </p>
          </div>
          <Link
            href="/admin/pages"
            className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-accent hover:text-navy"
          >
            Mở trình chỉnh sửa đầy đủ
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {QUICK_PAGE_LINKS.map(({ href, label, desc, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col gap-1.5 rounded-xl border border-line bg-surface-alt p-3 transition-colors duration-200 hover:border-accent hover:bg-accent-soft/60"
            >
              <Icon className="size-4 text-accent" aria-hidden="true" />
              <span className="text-xs font-extrabold text-navy group-hover:text-accent">{label}</span>
              <span className="text-[11px] leading-snug text-muted">{desc}</span>
            </Link>
          ))}
        </div>
      </section>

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
