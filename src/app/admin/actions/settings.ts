"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { executeResilientWrite, formatDbError, nullIfBlank, requireAdmin, type ActionResult } from "@/lib/admin-auth";
import { NAP } from "@/lib/default-data";

const statSchema = z.object({
  value: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(80),
});

const pricingItemSchema = z.object({
  name: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(60),
  unit: z.string().trim().max(40),
  note: z.string().trim().max(240),
});

const departmentSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(240).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  email: z.string().trim().max(120).optional().default(""),
});

const repSchema = z.object({
  name: z.string().trim().min(1).max(80),
  region: z.string().trim().max(120).optional().default(""),
  phone_display: z.string().trim().max(40).optional().default(""),
  zalo_url: z.string().trim().max(240).optional().default(""),
  email: z.string().trim().max(120).optional().default(""),
});

const settingsSchema = z.object({
  id: z.string().trim().optional(),
  brand_name: z.string().trim().min(1, "Vui lòng nhập tên thương hiệu.").max(120),
  brand_tagline: z.string().trim().max(120).default(""),
  site_description: z.string().trim().max(400).default(""),
  legal_name: z.string().trim().min(1, "Vui lòng nhập tên pháp nhân.").max(160),
  tax_id: z.string().trim().max(40).default(""),
  address: z.string().trim().min(1, "Vui lòng nhập địa chỉ.").max(300),
  street: z.string().trim().max(180).default(""),
  ward: z.string().trim().max(120).default(""),
  city: z.string().trim().max(120).default(""),
  maps_url: z.string().trim().max(400).default(""),
  phone_display: z.string().trim().min(8, "Hotline chưa hợp lệ.").max(40),
  email: z.string().trim().email("Email liên hệ chưa hợp lệ.").max(120),
  office_hours: z.string().trim().max(160).default(""),
  support_hours: z.string().trim().max(160).default(""),
  bank_name: z.string().trim().min(1, "Vui lòng nhập tên ngân hàng.").max(120),
  bank_account_number: z.string().trim().min(4, "Số tài khoản chưa hợp lệ.").max(60),
  bank_account_holder: z.string().trim().min(1, "Vui lòng nhập chủ tài khoản.").max(160),
  zalo_url: z.string().trim().max(300).default(""),
  facebook_url: z.string().trim().max(300).default(""),
  tiktok_url: z.string().trim().max(300).default(""),
  youtube_url: z.string().trim().max(300).default(""),
  hero_badge: z.string().trim().max(160).default(""),
  hero_title: z.string().trim().max(240).default(""),
  hero_subtitle: z.string().trim().max(500).default(""),
  hero_stats: z.array(statSchema).min(1).max(6),
  pricing: z.array(pricingItemSchema).min(1).max(6),
  full_payment_promo: z.string().trim().max(500).default(""),
  departments: z.array(departmentSchema).max(10),
  regional_reps: z.array(repSchema).max(10),
  hero_image_public_id: z.string().trim().max(1000).default(""),
  og_image_public_id: z.string().trim().max(1000).default(""),
  site_title: z.string().trim().max(160).default(""),
  site_title_template: z.string().trim().max(160).default(""),
  favicon_public_id: z.string().trim().max(1000).default(""),
  google_rating: z.number().min(1, "Điểm đánh giá từ 1 đến 5.").max(5, "Điểm đánh giá tối đa 5.").nullable().optional(),
  google_review_count: z.number().int().min(0).max(100000).nullable().optional(),
});

export type SiteSettingsInput = z.infer<typeof settingsSchema>;

function toE164(phoneDisplay: string): string {
  const digits = phoneDisplay.replace(/\D/g, "");
  if (digits.startsWith("84")) return `+${digits}`;
  if (digits.startsWith("0")) return `+84${digits.slice(1)}`;
  return digits ? `+${digits}` : NAP.phoneE164;
}

function revalidateSettingsPaths() {
  updateTag("site_settings");
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/site-builder");
  revalidatePath("/admin/settings");
}

function readExistingSocialLinks(row: unknown): Record<string, string | null> {
  if (!row || typeof row !== "object") return {};
  const raw = (row as { social_links?: unknown }).social_links;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, string | null> = {};
  for (const [key, val] of Object.entries(raw)) {
    out[key] = typeof val === "string" ? val : null;
  }
  return out;
}

export async function updateSiteSettingsAction(raw: SiteSettingsInput): Promise<ActionResult> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu cấu hình chưa hợp lệ." };
  }

  const d = parsed.data;
  const { data: existing } = await auth.supabase
    .from("site_settings")
    .select("id, social_links")
    .limit(1)
    .maybeSingle();
  const prevSocial = readExistingSocialLinks(existing);
  const payload: Record<string, unknown> = {
    brand_name: d.brand_name,
    brand_tagline: d.brand_tagline,
    site_description: d.site_description,
    legal_name: d.legal_name,
    tax_id: d.tax_id,
    address: d.address,
    street: d.street,
    ward: d.ward,
    city: d.city,
    maps_url: d.maps_url,
    phone_display: d.phone_display,
    phone_e164: toE164(d.phone_display),
    zalo_url: d.zalo_url,
    email: d.email,
    office_hours: d.office_hours,
    support_hours: d.support_hours,
    bank_name: d.bank_name,
    bank_account_number: d.bank_account_number,
    bank_account_holder: d.bank_account_holder,
    facebook_url: nullIfBlank(d.facebook_url),
    tiktok_url: nullIfBlank(d.tiktok_url),
    youtube_url: nullIfBlank(d.youtube_url),
    social_links: {
      ...prevSocial,
      zalo: nullIfBlank(d.zalo_url),
      facebook: nullIfBlank(d.facebook_url),
      tiktok: nullIfBlank(d.tiktok_url),
      youtube: nullIfBlank(d.youtube_url),
      _site_title: nullIfBlank(d.site_title),
      _site_title_template: nullIfBlank(d.site_title_template),
      _favicon_public_id: nullIfBlank(d.favicon_public_id),
    },
    hero_badge: nullIfBlank(d.hero_badge),
    hero_title: nullIfBlank(d.hero_title),
    hero_subtitle: nullIfBlank(d.hero_subtitle),
    hero_stats: d.hero_stats,
    stats: d.hero_stats,
    pricing: d.pricing,
    full_payment_promo: nullIfBlank(d.full_payment_promo),
    departments: d.departments,
    regional_reps: d.regional_reps,
    hero_image_public_id: nullIfBlank(d.hero_image_public_id),
    og_image_public_id: nullIfBlank(d.og_image_public_id),
    site_title: nullIfBlank(d.site_title),
    site_title_template: nullIfBlank(d.site_title_template),
    favicon_public_id: nullIfBlank(d.favicon_public_id),
    updated_at: new Date().toISOString(),
  };

  const targetId = (existing?.id as string | undefined) ?? (d.id && d.id !== "default" ? d.id : undefined);

  const { error } = await executeResilientWrite(payload, async (body) =>
    targetId
      ? auth.supabase.from("site_settings").update(body).eq("id", targetId).select("id").maybeSingle()
      : auth.supabase.from("site_settings").insert(body).select("id").maybeSingle(),
  );

  if (error) return { ok: false, message: formatDbError(error, "Không thể lưu cấu hình chung.") };

  revalidateSettingsPaths();
  return { ok: true, message: "Đã lưu cấu hình chung và làm mới dữ liệu toàn trang." };
}
