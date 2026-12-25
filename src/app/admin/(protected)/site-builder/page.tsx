import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import EzWashStudio from "@/components/admin/studio/EzWashStudio";
import { createSupabaseAdmin } from "@/lib/admin-auth";
import { resolveDepartments, resolveRegionalReps } from "@/lib/contact-helpers";
import { DEFAULT_PAGE_SECTIONS } from "@/lib/default-data";
import { resolveHeroStats, resolvePricingOverview } from "@/lib/page-helpers";
import { getSiteSettings } from "@/lib/queries";
import {
  resolveFaviconPublicId,
  resolveSiteTitle,
  resolveSiteTitleTemplate,
} from "@/lib/site-meta";
import type {
  FaqItem,
  PageSectionRow,
  Post,
  Product,
  Review,
  SiteSettings,
  Station,
  VideoItem,
} from "@/types/database";

export const metadata: Metadata = {
  title: "EZ Wash Studio",
};

const DEFAULT_GLOBAL_SECTIONS: readonly PageSectionRow[] = [
  { key: "global_header", page: "global", label: "Header đầu trang", sort_order: 1, show_desktop: true, show_mobile: true },
  { key: "global_footer", page: "global", label: "Footer chân trang", sort_order: 2, show_desktop: true, show_mobile: true },
  { key: "global_floating", page: "global", label: "Nút liên hệ nổi", sort_order: 3, show_desktop: true, show_mobile: true },
];

async function StudioContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; tab?: string | string[] }>;
}) {
  await connection();
  const [params, fallbackSettings, supabase] = await Promise.all([
    searchParams,
    getSiteSettings(),
    createSupabaseAdmin(),
  ]);

  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const rawTab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const initialPage = rawPage || rawTab || "home";

  const baseRows: PageSectionRow[] = [...DEFAULT_GLOBAL_SECTIONS, ...DEFAULT_PAGE_SECTIONS];
  const mergedSectionsMap = new Map<string, PageSectionRow>(baseRows.map((row) => [row.key, row]));

  let live: SiteSettings = fallbackSettings;
  let products: Product[] = [];
  let posts: Post[] = [];
  let stations: Station[] = [];
  let reviews: Review[] = [];
  let videos: VideoItem[] = [];
  let faqs: FaqItem[] = [];

  if (supabase) {
    const [
      settingsRes,
      sectionsRes,
      productsRes,
      postsRes,
      stationsRes,
      reviewsRes,
      videosRes,
      faqsRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("*").limit(1).maybeSingle(),
      supabase.from("page_sections").select("*").order("sort_order", { ascending: true }),
      supabase.from("products").select("*").order("sort_order", { ascending: true }),
      supabase.from("posts").select("*").order("created_at", { ascending: false }),
      supabase.from("stations").select("*").order("sort_order", { ascending: true }),
      supabase.from("reviews").select("*").order("sort_order", { ascending: true }),
      supabase.from("videos").select("*").order("sort_order", { ascending: true }),
      supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
    ]);

    if (settingsRes.data) {
      live = { ...fallbackSettings, ...(settingsRes.data as Partial<SiteSettings>) };
    }
    for (const row of (sectionsRes.data as PageSectionRow[] | null) ?? []) {
      const existing = mergedSectionsMap.get(row.key);
      mergedSectionsMap.set(row.key, {
        ...(existing ?? row),
        ...row,
        label: row.label || existing?.label || row.key,
      });
    }
    products = (productsRes.data as Product[] | null) ?? [];
    posts = (postsRes.data as Post[] | null) ?? [];
    stations = (stationsRes.data as Station[] | null) ?? [];
    reviews = (reviewsRes.data as Review[] | null) ?? [];
    videos = (videosRes.data as VideoItem[] | null) ?? [];
    faqs = (faqsRes.data as FaqItem[] | null) ?? [];
  }

  const sections = Array.from(mergedSectionsMap.values()).sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const modelsCfg = (mergedSectionsMap.get("home_models")?.config ?? {}) as Record<string, unknown>;
  const socialMap = live.social_links ?? {};
  const heroStats = resolveHeroStats(live).slice(0, 3);
  const pricing = resolvePricingOverview(live).map((p) => ({
    name: p.label,
    value: p.value,
    unit: p.unit,
    note: p.note,
  }));
  const departments = resolveDepartments(live).map((d) => ({
    name: d.name,
    description: d.description,
    phone: d.phoneDisplay,
    email: d.email,
  }));
  const regionalReps = resolveRegionalReps(live).map((r) => ({
    name: r.name,
    region: r.region,
    phone_display: r.phoneDisplay,
    zalo_url: r.zaloHref,
    email: r.email,
  }));

  return (
    <EzWashStudio
      initialPage={initialPage}
      initialDraft={{
        brand_name: live.brand_name,
        brand_tagline: live.brand_tagline,
        site_title: resolveSiteTitle(live),
        site_title_template: resolveSiteTitleTemplate(live),
        site_description: live.site_description,
        favicon_public_id: resolveFaviconPublicId(live),
        og_image_public_id: live.og_image_public_id ?? "",
        zalo_url: socialMap.zalo || live.zalo_url || "",
        facebook_url: socialMap.facebook || live.facebook_url || "",
        tiktok_url: socialMap.tiktok || live.tiktok_url || "",
        youtube_url: socialMap.youtube || live.youtube_url || "",
        hero_badge: live.hero_badge ?? "",
        hero_subtitle: live.hero_subtitle ?? "",
        hero_stats: heroStats.map((s) => ({ value: s.value, label: s.label })),
        hero_image_public_id: live.hero_image_public_id ?? "",
        pricing,
        full_payment_promo: live.full_payment_promo ?? "",
        google_rating: live.google_rating ? String(live.google_rating) : "",
        google_review_count:
          typeof live.google_review_count === "number" ? String(live.google_review_count) : "",
        phone_display: live.phone_display,
        email: live.email,
        legal_name: live.legal_name,
        tax_id: live.tax_id,
        address: live.address,
        maps_url: live.maps_url,
        office_hours: live.office_hours,
        support_hours: live.support_hours,
        bank_name: live.bank_name,
        bank_account_number: live.bank_account_number,
        bank_account_holder: live.bank_account_holder,
        departments,
        regional_reps: regionalReps,
        models_single_image:
          typeof modelsCfg.single_image_public_id === "string" ? modelsCfg.single_image_public_id : "",
        models_chain_image:
          typeof modelsCfg.chain_image_public_id === "string" ? modelsCfg.chain_image_public_id : "",
      }}
      sections={sections}
      products={products}
      posts={posts}
      stations={stations}
      reviews={reviews}
      videos={videos}
      faqs={faqs}
    />
  );
}

export default function AdminSiteBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; tab?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton title="EZ Wash Studio" />}>
      <StudioContent searchParams={searchParams} />
    </Suspense>
  );
}
