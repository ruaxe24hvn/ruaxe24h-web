import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import type { SiteSettingsInput } from "@/app/admin/actions/settings";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import GlobalChromeSwitches from "@/components/admin/GlobalChromeSwitches";
import SettingsForm from "@/components/admin/SettingsForm";
import { createSupabaseAdmin } from "@/lib/admin-auth";
import { resolveDepartments, resolveRegionalReps } from "@/lib/contact-helpers";
import { DEFAULT_GLOBAL_SECTIONS } from "@/lib/default-data";
import { resolveHeroStats, resolvePricingOverview } from "@/lib/page-helpers";
import { getSiteSettings } from "@/lib/queries";
import {
  resolveFaviconPublicId,
  resolveSiteTitle,
  resolveSiteTitleTemplate,
} from "@/lib/site-meta";
import type { PageSectionRow, SiteSettings } from "@/types/database";

export const metadata: Metadata = {
  title: "Cài đặt",
};

async function SettingsContent() {
  await connection();
  const [fallback, supabase] = await Promise.all([
    getSiteSettings(),
    createSupabaseAdmin(),
  ]);

  let live: SiteSettings = fallback;
  const globalMap = new Map<string, PageSectionRow>(
    DEFAULT_GLOBAL_SECTIONS.map((s) => [s.key, { ...s }]),
  );

  if (supabase) {
    const [settingsRes, globalSecRes] = await Promise.all([
      supabase.from("site_settings").select("*").limit(1).maybeSingle(),
      supabase
        .from("page_sections")
        .select("key, page, label, sort_order, show_desktop, show_mobile")
        .eq("page", "global")
        .order("sort_order", { ascending: true }),
    ]);

    if (settingsRes.data) {
      live = { ...fallback, ...(settingsRes.data as Partial<SiteSettings>) };
    }

    for (const row of (globalSecRes.data as PageSectionRow[] | null) ?? []) {
      const base = globalMap.get(row.key);
      if (base) {
        globalMap.set(row.key, { ...base, ...row });
      }
    }
  }

  const globalSections: PageSectionRow[] = DEFAULT_GLOBAL_SECTIONS.map(
    (s) => globalMap.get(s.key) ?? { ...s },
  );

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
  const reps = resolveRegionalReps(live).map((r) => ({
    name: r.name,
    region: r.region,
    phone_display: r.phoneDisplay,
    zalo_url: r.zaloHref,
    email: r.email,
  }));
  const socialMap = live.social_links ?? {};

  const initial: SiteSettingsInput = {
    id: live.id,
    brand_name: live.brand_name,
    brand_tagline: live.brand_tagline,
    site_description: live.site_description,
    legal_name: live.legal_name,
    tax_id: live.tax_id,
    address: live.address,
    street: live.street,
    ward: live.ward,
    city: live.city,
    maps_url: live.maps_url,
    phone_display: live.phone_display,
    email: live.email,
    office_hours: live.office_hours,
    support_hours: live.support_hours,
    bank_name: live.bank_name,
    bank_account_number: live.bank_account_number,
    bank_account_holder: live.bank_account_holder,
    zalo_url: socialMap.zalo || live.zalo_url || "",
    facebook_url: socialMap.facebook || live.facebook_url || "",
    tiktok_url: socialMap.tiktok || live.tiktok_url || "",
    youtube_url: socialMap.youtube || live.youtube_url || "",
    hero_badge: live.hero_badge ?? "",
    hero_title: live.hero_title ?? "",
    hero_subtitle: live.hero_subtitle ?? "",
    hero_stats: heroStats.map((s) => ({ value: s.value, label: s.label })),
    pricing,
    full_payment_promo: live.full_payment_promo ?? "",
    departments,
    regional_reps: reps,
    hero_image_public_id: live.hero_image_public_id ?? "",
    og_image_public_id: live.og_image_public_id ?? "",
    site_title: resolveSiteTitle(live),
    site_title_template: resolveSiteTitleTemplate(live),
    favicon_public_id: resolveFaviconPublicId(live),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Cài đặt chung toàn site</h1>
        <p className="mt-1 text-sm text-muted">
          Bật/tắt khung toàn trang (Header / Footer / Nút nổi) và cập nhật thông tin nhận diện, SEO, NAP, ngân hàng, mạng xã hội & đội ngũ.
        </p>
      </div>
      <GlobalChromeSwitches initialSections={globalSections} />
      <SettingsForm initial={initial} />
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Cài đặt chung toàn site" />}>
      <SettingsContent />
    </Suspense>
  );
}
