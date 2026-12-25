/** Kiểu TypeScript cho 11 bảng Supabase của ruaxe24h.vn. */

export interface HeroStat {
  value: string;
  label: string;
}

export interface DepartmentItem {
  name: string;
  description?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface RegionalRepItem {
  name: string;
  region?: string | null;
  phone?: string | null;
  phone_display?: string | null;
  zalo_url?: string | null;
  email?: string | null;
}

export interface SiteSettings {
  id: string; brand_name: string; brand_tagline: string; site_description: string;
  legal_name: string; tax_id: string; address: string; street: string; ward: string; city: string;
  maps_url: string; phone_display: string; phone_e164: string; zalo_url: string; email: string;
  office_hours: string; support_hours: string;
  bank_name: string; bank_account_number: string; bank_account_holder: string;
  facebook_url: string | null; youtube_url: string | null; tiktok_url: string | null;
  social_links?: Record<string, string | null | undefined> | null;
  departments?: Array<string | DepartmentItem> | null;
  regional_reps?: RegionalRepItem[] | null;
  google_rating?: number | null; google_review_count?: number | null;
  logo_public_id: string | null; partner_logo_public_id: string | null;
  hero_badge: string | null; hero_title: string | null; hero_subtitle: string | null;
  hero_stats: HeroStat[] | null; hero_image_public_id?: string | null;
  og_image_public_id?: string | null;
  site_title?: string | null;
  site_title_template?: string | null;
  favicon_public_id?: string | null;
  stats?: HeroStat[] | Record<string, string> | null; pricing?: unknown;
  full_payment_promo?: string | null; updated_at?: string;
}

export interface PageSectionRow {
  id?: string; key: string; page: string; label: string; sort_order: number;
  show_desktop: boolean; show_mobile: boolean;
  config?: Record<string, unknown> | null; updated_at?: string;
}

export type PageSectionsMap = Record<string, PageSectionRow>;

export interface Product {
  id: string; slug: string; sku?: string | null; name: string; category: string;
  short_desc: string | null; description: string | null;
  price: number | null; price_label: string | null; unit?: string | null;
  specs: Record<string, string | number | boolean> | null;
  image_public_id: string | null; gallery_public_ids: string[] | null;
  warranty_months: number | null; spare_parts_policy?: string | null;
  is_new?: boolean | null; is_featured: boolean; is_active: boolean;
  sort_order: number; created_at?: string; updated_at?: string;
}

export interface PricingPackage {
  id: string; slug: string; name: string; badge: string | null;
  price: number | null; price_label: string; unit: string; prefix: string | null;
  description: string | null; features: string[] | null;
  is_popular: boolean; is_active: boolean; sort_order: number; updated_at?: string;
}

export type AddonPricingType = "per_machine" | "one_time" | "monthly";

export interface PricingAddon {
  id: string; name: string; category?: string | null; group?: string | null;
  price: number | null; price_label: string; unit: string | null;
  pricing_type?: AddonPricingType | null;
  description: string | null; is_active: boolean; sort_order: number; updated_at?: string;
}

export interface Post {
  id: string; slug: string; title: string;
  excerpt: string | null; content: string | null; content_md?: string | null;
  category: string | null; topic?: string | null;
  cover_public_id: string | null; author: string | null;
  read_time_minutes?: number | null; is_featured?: boolean | null;
  is_roadmap: boolean; roadmap_step: number | null;
  is_published: boolean; published_at: string | null;
  created_at?: string; updated_at?: string;
}

export interface Station {
  id: string; name: string; address: string;
  district: string | null; province: string | null;
  maps_url: string | null; phone: string | null;
  bays_count: number | null; status: string | null;
  lat?: number | null; lng?: number | null;
  image_public_id: string | null; is_active: boolean; sort_order: number;
  created_at?: string;
}

export interface Review {
  id: string; customer_name: string; role_or_location: string | null;
  station_name: string | null; rating: number; content: string;
  avatar_public_id: string | null; is_featured: boolean; is_active: boolean;
  sort_order: number; created_at?: string;
}

export interface VideoItem {
  id: string; title: string; description: string | null;
  youtube_id?: string | null; youtube_url: string | null;
  cloudinary_public_id: string | null; thumbnail_public_id: string | null;
  duration: string | null; is_featured: boolean; is_active: boolean;
  sort_order: number; created_at?: string;
}

export interface FaqItem {
  id: string; scope: string; question: string; answer: string;
  is_active: boolean; sort_order: number; updated_at?: string;
}

export interface Lead {
  id: string; full_name: string; phone: string; email: string | null;
  province: string | null; department: string | null; interest: string | null;
  budget: string | null; message: string | null; source_page: string | null;
  payload?: Record<string, unknown> | null;
  status: string; created_at?: string;
}

export type LeadInsert = Omit<Lead, "id" | "status" | "created_at"> & { status?: string };
