import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { BANK, BRAND, DEFAULT_PAGE_SECTIONS, HERO_STATS, NAP, PRICING, PRODUCT_GROUPS, SOCIAL_LINKS } from "@/lib/default-data";
import { createSupabasePublic } from "@/lib/supabase/server";
import type { FaqItem, PageSectionRow, PageSectionsMap, Post, PricingAddon, PricingPackage, Product, Review, SiteSettings, Station, VideoItem } from "@/types/database";

export type ProductFilters = { category?: string; featured?: boolean; limit?: number };
export type PostFilters = { category?: string; limit?: number };
export type PricingConfig = { packages: PricingPackage[]; addons: PricingAddon[] };

const DEFAULT_SETTINGS: SiteSettings = {
  id: "default", brand_name: BRAND.name, brand_tagline: BRAND.tagline, site_description: BRAND.description,
  legal_name: NAP.legalName, tax_id: NAP.taxId, address: NAP.address, street: NAP.street, ward: NAP.ward,
  city: NAP.city, maps_url: NAP.mapsUrl, phone_display: NAP.phoneDisplay, phone_e164: NAP.phoneE164,
  zalo_url: NAP.zaloHref, email: NAP.email, office_hours: NAP.officeHours, support_hours: NAP.supportHours,
  bank_name: BANK.bankName, bank_account_number: BANK.accountNumber, bank_account_holder: BANK.accountHolder,
  facebook_url: SOCIAL_LINKS.facebook || null, youtube_url: SOCIAL_LINKS.youtube || null, tiktok_url: SOCIAL_LINKS.tiktok || null,
  logo_public_id: null, partner_logo_public_id: null, hero_badge: `Thanh toán QR với thiết bị ${BRAND.paymentPartner}`,
  hero_title: "Trọn bộ hệ thống rửa xe tự phục vụ vận hành 24/7",
  hero_subtitle: "Khách tự quét QR, tự rửa xe. Chủ điểm nhận tiền ngay vào tài khoản ngân hàng, không cần nhân viên thu ngân.",
  hero_stats: HERO_STATS.map((s) => ({ value: s.value, label: s.label })),
};

const DEFAULT_GLOBAL: PageSectionRow[] = [
  { key: "global_header", page: "global", label: "Header", sort_order: 1, show_desktop: true, show_mobile: true },
  { key: "global_footer", page: "global", label: "Footer", sort_order: 2, show_desktop: true, show_mobile: true },
  { key: "global_floating", page: "global", label: "Nút liên hệ nổi", sort_order: 3, show_desktop: true, show_mobile: true },
];

const DEFAULT_PRICING: PricingPackage[] = PRICING.map((p, i) => ({
  id: `default-pricing-${i + 1}`, slug: `goi-${i + 1}`, name: p.name, badge: null, price: null,
  price_label: p.price, unit: p.unit, prefix: p.prefix || null, description: null, features: null,
  is_popular: i === 0, is_active: true, sort_order: i + 1,
}));

const DEFAULT_CATEGORY_IDS = [
  "bo-quet-qr",
  "may-rua-xe-cao-ap",
  "bo-tao-bot-tuyet",
  "may-nen-khi",
  "may-hut-bui",
  "phu-kien-linh-kien",
] as const;

const DEFAULT_PRODUCTS: Product[] = PRODUCT_GROUPS.map((g, i) => ({
  id: `default-product-${i + 1}`,
  slug: `nhom-thiet-bi-${i + 1}`,
  sku: `EZ-G0${i + 1}`,
  name: g.name,
  category: DEFAULT_CATEGORY_IDS[i] ?? "phu-kien-linh-kien",
  short_desc: g.detail || null,
  description: g.detail || null,
  price: i === 0 ? 5000000 : null,
  price_label: i === 0 ? "Từ 5.000.000 đ / máy" : "Liên hệ báo giá",
  unit: i === 5 ? "bộ" : "máy",
  specs: null,
  image_public_id: null,
  gallery_public_ids: null,
  warranty_months: i === 0 ? 12 : 6,
  is_featured: true,
  is_active: true,
  sort_order: i + 1,
}));

const toSectionMap = (rows: readonly PageSectionRow[]): PageSectionsMap =>
  Object.fromEntries(rows.map((r) => [r.key, r]));

async function withDb<T>(fallback: T, run: (sb: NonNullable<ReturnType<typeof createSupabasePublic>>) => Promise<T>): Promise<T> {
  const sb = createSupabasePublic();
  if (!sb) return fallback;
  try { return await run(sb); } catch { return fallback; }
}

async function fetchSiteSettings(): Promise<SiteSettings> {
  "use cache"; cacheLife("minutes"); cacheTag("site_settings");
  return withDb(DEFAULT_SETTINGS, async (sb) => {
    const { data, error } = await sb.from("site_settings").select("*").limit(1).maybeSingle();
    return error || !data ? DEFAULT_SETTINGS : { ...DEFAULT_SETTINGS, ...(data as Partial<SiteSettings>) };
  });
}
export const getSiteSettings = cache(fetchSiteSettings);

async function fetchPageSectionsMap(pageKey: string): Promise<PageSectionsMap> {
  "use cache"; cacheLife("minutes"); cacheTag("page_sections", `page_sections:${pageKey}`);
  const fb = toSectionMap(pageKey === "global" ? DEFAULT_GLOBAL : DEFAULT_PAGE_SECTIONS.filter((s) => s.page === pageKey));
  return withDb(fb, async (sb) => {
    const { data, error } = await sb.from("page_sections").select("*").eq("page", pageKey).order("sort_order", { ascending: true });
    return error || !data?.length ? fb : toSectionMap(data as PageSectionRow[]);
  });
}
export const getPageSectionsMap = cache(fetchPageSectionsMap);

async function fetchProducts(category: string, featured: boolean, limit: number): Promise<Product[]> {
  "use cache"; cacheLife("minutes"); cacheTag("products");
  const list = DEFAULT_PRODUCTS.filter((p) => (!category || p.category === category) && (!featured || p.is_featured));
  const fb = limit > 0 ? list.slice(0, limit) : list;
  return withDb(fb, async (sb) => {
    let q = sb.from("products").select("*").eq("is_active", true).order("sort_order", { ascending: true });
    if (category) q = q.eq("category", category);
    if (featured) q = q.eq("is_featured", true);
    if (limit > 0) q = q.limit(limit);
    const { data, error } = await q;
    return error || !data?.length ? fb : (data as Product[]);
  });
}
const cachedProducts = cache(fetchProducts);
export const getProducts = (f?: ProductFilters) => cachedProducts(f?.category ?? "", Boolean(f?.featured), f?.limit ?? 0);

async function fetchProductBySlug(slug: string): Promise<Product | null> {
  "use cache"; cacheLife("minutes"); cacheTag("products", `product:${slug}`);
  const fb = DEFAULT_PRODUCTS.find((p) => p.slug === slug) ?? null;
  return withDb(fb, async (sb) => {
    const { data, error } = await sb.from("products").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
    return error || !data ? fb : (data as Product);
  });
}
export const getProductBySlug = cache(fetchProductBySlug);

async function fetchPricingConfig(): Promise<PricingConfig> {
  "use cache"; cacheLife("minutes"); cacheTag("pricing");
  return withDb({ packages: DEFAULT_PRICING, addons: [] }, async (sb) => {
    const [pkgRes, addonRes] = await Promise.all([
      sb.from("pricing_packages").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
      sb.from("pricing_addons").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
    ]);
    return {
      packages: pkgRes.error || !pkgRes.data?.length ? DEFAULT_PRICING : (pkgRes.data as PricingPackage[]),
      addons: addonRes.error || !addonRes.data ? [] : (addonRes.data as PricingAddon[]),
    };
  });
}
export const getPricingConfig = cache(fetchPricingConfig);

async function fetchPosts(category: string, limit: number, roadmapOnly = false): Promise<Post[]> {
  "use cache"; cacheLife("minutes"); cacheTag("posts", roadmapOnly ? "roadmap" : "posts:all");
  return withDb([], async (sb) => {
    let q = sb.from("posts").select("*").eq("is_published", true);
    if (roadmapOnly) q = q.eq("is_roadmap", true).order("roadmap_step", { ascending: true });
    else q = q.order("published_at", { ascending: false });
    if (category) q = q.eq("category", category);
    if (limit > 0) q = q.limit(limit);
    const { data, error } = await q;
    return error || !data ? [] : (data as Post[]);
  });
}
const cachedPosts = cache(fetchPosts);
export const getPosts = (f?: PostFilters) => cachedPosts(f?.category ?? "", f?.limit ?? 0, false);
export const getRoadmapPosts = cache(() => fetchPosts("", 0, true));

async function fetchPostBySlug(slug: string): Promise<Post | null> {
  "use cache"; cacheLife("minutes"); cacheTag("posts", `post:${slug}`);
  return withDb(null, async (sb) => {
    const { data, error } = await sb.from("posts").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
    return error || !data ? null : (data as Post);
  });
}
export const getPostBySlug = cache(fetchPostBySlug);

async function fetchList<T>(table: "stations" | "reviews" | "videos" | "faqs", scope = ""): Promise<T[]> {
  "use cache"; cacheLife("minutes"); cacheTag(table, scope ? `${table}:${scope}` : table);
  return withDb([], async (sb) => {
    let q = sb.from(table).select("*").eq("is_active", true).order("sort_order", { ascending: true });
    if (table === "faqs" && scope) q = q.eq("scope", scope);
    const { data, error } = await q;
    return error || !data ? [] : (data as T[]);
  });
}
export const getStations = cache(() => fetchList<Station>("stations"));
export const getReviews = cache(() => fetchList<Review>("reviews"));
export const getVideos = cache(() => fetchList<VideoItem>("videos"));
export const getFaqs = cache((scope = "") => fetchList<FaqItem>("faqs", scope));
