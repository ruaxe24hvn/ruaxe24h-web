import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  ArrowRight,
  FileText,
  Globe,
  HelpCircle,
  Home,
  Inbox,
  Layers,
  MapPin,
  Monitor,
  Package,
  Phone,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Users,
  Video,
} from "lucide-react";
import { loadAdminAccounts } from "@/app/admin/actions/users";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import { createSupabaseAdmin } from "@/lib/admin-auth";
import { ADMIN_CARD, formatDateTimeVi } from "@/lib/admin-helpers";
import { DEFAULT_PAGE_SECTIONS } from "@/lib/default-data";
import { getSiteSettings } from "@/lib/queries";
import { resolveSiteTitle } from "@/lib/site-meta";
import type { Lead, PageSectionRow, SiteSettings } from "@/types/database";

export const metadata: Metadata = {
  title: "Tổng quan",
};

const DEFAULT_GLOBAL_SECTIONS: readonly PageSectionRow[] = [
  { key: "global_header", page: "global", label: "Header đầu trang", sort_order: 1, show_desktop: true, show_mobile: true },
  { key: "global_footer", page: "global", label: "Footer chân trang", sort_order: 2, show_desktop: true, show_mobile: true },
  { key: "global_floating", page: "global", label: "Nút liên hệ nổi", sort_order: 3, show_desktop: true, show_mobile: true },
];

const LEAD_STATUS_META: Record<string, { label: string; cls: string }> = {
  new: { label: "Mới", cls: "bg-cta/20 text-navy" },
  contacted: { label: "Đã gọi", cls: "bg-accent-soft text-navy" },
  closed: { label: "Đã chốt", cls: "bg-emerald-50 text-emerald-800" },
};

const STUDIO_SHORTCUTS = [
  { href: "/admin/site-builder?page=branding", label: "Nhận diện & SEO", desc: "Favicon, title, MXH", icon: Globe },
  { href: "/admin/site-builder?page=home", label: "Trang chủ", desc: "Hero, mô hình, bảng giá", icon: Home },
  { href: "/admin/site-builder?page=product", label: "Sản phẩm", desc: "Cấu hình & ưu đãi", icon: Sparkles },
  { href: "/admin/site-builder?page=shop", label: "Cửa hàng", desc: "Thiết bị & linh kiện", icon: Store },
  { href: "/admin/site-builder?page=blog", label: "Bài viết", desc: "Cẩm nang & lộ trình", icon: FileText },
  { href: "/admin/site-builder?page=reviews", label: "Đánh giá", desc: "Google, video, điểm lắp", icon: Star },
  { href: "/admin/site-builder?page=contact", label: "Liên hệ", desc: "NAP, STK, đội ngũ", icon: Phone },
] as const;

async function OverviewContent() {
  await connection();
  const [fallbackSettings, supabase, accountsState] = await Promise.all([
    getSiteSettings(),
    createSupabaseAdmin(),
    loadAdminAccounts(),
  ]);

  let liveSettings: SiteSettings = fallbackSettings;
  let allLeads: Pick<Lead, "id" | "full_name" | "phone" | "interest" | "status" | "created_at">[] = [];
  let productsTotal = 0;
  let productsActive = 0;
  let postsTotal = 0;
  let postsPublished = 0;
  let stationsCount = 0;
  let reviewsCount = 0;
  let videosCount = 0;
  let faqsCount = 0;

  const baseSections: PageSectionRow[] = [...DEFAULT_GLOBAL_SECTIONS, ...DEFAULT_PAGE_SECTIONS];
  const sectionsMap = new Map<string, PageSectionRow>(baseSections.map((s) => [s.key, s]));

  if (supabase) {
    const [
      settingsRes,
      leadsRes,
      prodTotalRes,
      prodActiveRes,
      postTotalRes,
      postPubRes,
      stationRes,
      reviewRes,
      videoRes,
      faqRes,
      secRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("*").limit(1).maybeSingle(),
      supabase
        .from("leads")
        .select("id, full_name, phone, interest, status, created_at")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("posts").select("id", { count: "exact", head: true }),
      supabase.from("posts").select("id", { count: "exact", head: true }).eq("is_published", true),
      supabase.from("stations").select("id", { count: "exact", head: true }),
      supabase.from("reviews").select("id", { count: "exact", head: true }),
      supabase.from("videos").select("id", { count: "exact", head: true }),
      supabase.from("faqs").select("id", { count: "exact", head: true }).in("scope", ["home", "product", "shop"]),
      supabase.from("page_sections").select("key, page, label, sort_order, show_desktop, show_mobile"),
    ]);

    if (settingsRes.data) {
      liveSettings = { ...fallbackSettings, ...(settingsRes.data as Partial<SiteSettings>) };
    }
    allLeads = (leadsRes.data as typeof allLeads | null) ?? [];
    productsTotal = prodTotalRes.count ?? 0;
    productsActive = prodActiveRes.count ?? 0;
    postsTotal = postTotalRes.count ?? 0;
    postsPublished = postPubRes.count ?? 0;
    stationsCount = stationRes.count ?? 0;
    reviewsCount = reviewRes.count ?? 0;
    videosCount = videoRes.count ?? 0;
    faqsCount = faqRes.count ?? 0;

    for (const row of (secRes.data as PageSectionRow[] | null) ?? []) {
      const existing = sectionsMap.get(row.key);
      sectionsMap.set(row.key, { ...(existing ?? row), ...row });
    }
  }

  let newLeads = 0;
  let contactedLeads = 0;
  let closedLeads = 0;
  for (const lead of allLeads) {
    if (lead.status === "new") newLeads += 1;
    else if (lead.status === "contacted") contactedLeads += 1;
    else if (lead.status === "closed") closedLeads += 1;
  }

  const totalLeads = allLeads.length;
  const recentLeads = allLeads.slice(0, 5);
  const allSections = Array.from(sectionsMap.values());
  const desktopVisible = allSections.filter((s) => s.show_desktop).length;
  const mobileVisible = allSections.filter((s) => s.show_mobile).length;
  const pct = (count: number) => (totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0);

  const inventoryItems = [
    { label: "Điểm vận hành", count: stationsCount, href: "/admin/content", icon: MapPin },
    { label: "Đánh giá khách", count: reviewsCount, href: "/admin/content", icon: Star },
    { label: "Video YouTube", count: videosCount, href: "/admin/content", icon: Video },
    { label: "FAQ (3 trang)", count: faqsCount, href: "/admin/content", icon: HelpCircle },
    { label: "Sản phẩm", count: productsTotal, href: "/admin/products", icon: Package },
    { label: "Tài khoản quản trị", count: accountsState.accounts.length, href: "/admin/users", icon: Users },
  ];

  const siteTitle = resolveSiteTitle(liveSettings);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Tổng quan toàn website</h1>
          <p className="mt-1 text-sm text-muted">
            Toàn bộ số liệu bên dưới phản ánh đúng các bảng dữ liệu đang hoạt động trên các trang chính của ruaxe24h.vn.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/users"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-bold text-navy hover:border-accent hover:bg-accent-soft"
          >
            <Users className="size-4 text-accent" aria-hidden="true" />
            Phân quyền
          </Link>
          <Link href="/admin/site-builder" className="btn-cta text-sm">
            <Layers className="size-4" aria-hidden="true" />
            Mở EZ Wash Studio
          </Link>
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/leads" className={`${ADMIN_CARD} group flex flex-col justify-between transition-colors hover:border-accent`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-muted">Khách hàng & Yêu cầu</dt>
              <dd className="mt-1 text-3xl font-extrabold text-navy">{totalLeads}</dd>
            </div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-cta/15 text-cta-hover">
              <Inbox className="size-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs font-semibold text-cta-hover">
            <span>{newLeads} khách mới chờ xử lý</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </p>
        </Link>

        <Link href="/admin/products" className={`${ADMIN_CARD} group flex flex-col justify-between transition-colors hover:border-accent`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-muted">Sản phẩm & Cửa hàng</dt>
              <dd className="mt-1 text-3xl font-extrabold text-navy">
                {productsActive}
                <span className="ml-1 text-base font-bold text-muted">/ {productsTotal}</span>
              </dd>
            </div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Package className="size-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs font-semibold text-muted">
            <span>Dùng cho cả /san-pham & /cua-hang</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </p>
        </Link>

        <Link href="/admin/posts" className={`${ADMIN_CARD} group flex flex-col justify-between transition-colors hover:border-accent`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-muted">Bài viết & Kiến thức</dt>
              <dd className="mt-1 text-3xl font-extrabold text-navy">
                {postsPublished}
                <span className="ml-1 text-base font-bold text-muted">/ {postsTotal}</span>
              </dd>
            </div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <FileText className="size-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs font-semibold text-muted">
            <span>Đã xuất bản công khai</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </p>
        </Link>

        <Link href="/admin/site-builder?page=sections" className={`${ADMIN_CARD} group flex flex-col justify-between transition-colors hover:border-accent`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-muted">Khối giao diện đang bật</dt>
              <dd className="mt-1 flex items-center gap-3 text-lg font-extrabold text-navy">
                <span className="inline-flex items-center gap-1">
                  <Monitor className="size-4 text-accent" aria-hidden="true" />
                  {desktopVisible}/{allSections.length}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Smartphone className="size-4 text-accent" aria-hidden="true" />
                  {mobileVisible}/{allSections.length}
                </span>
              </dd>
            </div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Layers className="size-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 flex items-center justify-between text-xs font-semibold text-muted">
            <span>Kiểm soát trong EZ Wash Studio</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </p>
        </Link>
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={`${ADMIN_CARD} flex flex-col justify-between space-y-5`}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-navy">Tình hình xử lý khách hàng</h2>
              <Link href="/admin/leads" className="text-xs font-bold text-accent hover:text-navy">
                Xem tất cả →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {[
                { label: "Mới tiếp nhận", count: newLeads, barCls: "bg-cta" },
                { label: "Đã gọi tư vấn", count: contactedLeads, barCls: "bg-accent" },
                { label: "Đã chốt đơn", count: closedLeads, barCls: "bg-emerald-500" },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-navy">
                    <span>{row.label}</span>
                    <span>
                      {row.count} ({pct(row.count)}%)
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-surface-alt">
                    <div
                      className={`h-full rounded-full ${row.barCls}`}
                      style={{ width: `${pct(row.count)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-muted">5 yêu cầu gần nhất</h3>
              {recentLeads.length === 0 ? (
                <p className="mt-3 rounded-xl bg-surface-alt px-4 py-5 text-center text-xs text-muted">
                  Chưa có yêu cầu khách hàng nào trong cơ sở dữ liệu.
                </p>
              ) : (
                <ul className="mt-2.5 divide-y divide-line">
                  {recentLeads.map((lead) => {
                    const meta = LEAD_STATUS_META[lead.status] ?? { label: lead.status, cls: "bg-slate-100 text-slate-700" };
                    return (
                      <li key={lead.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-bold text-navy">{lead.full_name}</p>
                          <p className="truncate text-xs text-muted">
                            {lead.phone} · {lead.interest || "Tư vấn chung"} · {formatDateTimeVi(lead.created_at)}
                          </p>
                        </div>
                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.cls}`}>
                          {meta.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <Link
            href="/admin/leads"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-alt px-4 text-xs font-bold text-navy transition-colors hover:border-accent hover:bg-accent-soft"
          >
            Mở trang Khách hàng & Đơn hàng
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </section>

        <div className="space-y-6">
          <section className={ADMIN_CARD}>
            <h2 className="text-base font-extrabold text-navy">Kho dữ liệu đang dùng trên web</h2>
            <p className="mt-1 text-xs text-muted">Đã loại bỏ các mục thừa không còn hiển thị trên trang chính.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {inventoryItems.map(({ label, count, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="rounded-xl border border-line bg-surface-alt p-3.5 transition-colors hover:border-accent hover:bg-accent-soft/60"
                >
                  <Icon className="size-4 text-accent" aria-hidden="true" />
                  <p className="mt-2 text-2xl font-extrabold text-navy">{count}</p>
                  <p className="mt-0.5 text-xs font-semibold text-muted">{label}</p>
                </Link>
              ))}
            </div>
          </section>

          <section className={ADMIN_CARD}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-navy">Nhận diện & Liên hệ đang áp dụng</h2>
                <p className="mt-1 text-xs text-muted">Tóm tắt cấu hình SEO & NAP hiện tại.</p>
              </div>
              <Link
                href="/admin/site-builder?page=branding"
                className="shrink-0 text-xs font-bold text-accent hover:text-navy"
              >
                Chỉnh sửa →
              </Link>
            </div>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex flex-col gap-0.5 rounded-xl bg-surface-alt px-3.5 py-2.5">
                <dt className="font-bold uppercase tracking-wide text-muted">Tiêu đề trang mặc định</dt>
                <dd className="font-semibold text-navy">{siteTitle}</dd>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl bg-surface-alt px-3.5 py-2.5">
                  <dt className="font-bold uppercase tracking-wide text-muted">Hotline & Zalo</dt>
                  <dd className="mt-0.5 font-semibold text-navy">{liveSettings.phone_display}</dd>
                </div>
                <div className="rounded-xl bg-surface-alt px-3.5 py-2.5">
                  <dt className="font-bold uppercase tracking-wide text-muted">Email</dt>
                  <dd className="mt-0.5 truncate font-semibold text-navy">{liveSettings.email}</dd>
                </div>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <section className={ADMIN_CARD}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-navy">Lối tắt EZ Wash Studio theo từng trang chính</h2>
            <p className="text-xs text-muted">
              Bấm vào đúng trang để mở Live Preview Desktop/Mobile và chỉnh sửa trực tiếp từng khối.
            </p>
          </div>
          <Link
            href="/admin/site-builder"
            className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-accent hover:text-navy"
          >
            Mở EZ Wash Studio
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {STUDIO_SHORTCUTS.map(({ href, label, desc, icon: Icon }) => (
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
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Tổng quan toàn website" />}>
      <OverviewContent />
    </Suspense>
  );
}
