"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { executeResilientWrite, formatDbError, nullIfBlank, requireAdmin, type ActionResult } from "@/lib/admin-auth";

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

const settingsPatchSchema = settingsSchema.partial();

export type SiteSettingsInput = z.infer<typeof settingsSchema>;
export type SiteSettingsPatchInput = z.input<typeof settingsPatchSchema>;

function toE164(phoneDisplay: string): string {
  const digits = phoneDisplay.replace(/\D/g, "");
  if (digits.startsWith("84")) return `+${digits}`;
  if (digits.startsWith("0")) return `+84${digits.slice(1)}`;
  return digits ? `+${digits}` : "+84818050721";
}

function revalidateSettingsPaths() {
  updateTag("site_settings");
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/site-builder");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/pages");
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

/**
 * Lưu nhanh từng nhóm trường từ trình chỉnh sửa trực quan `/admin/pages`
 * mà không ghi đè các nhóm dữ liệu khác của `site_settings`.
 */
export async function updateSiteSettingsPatchAction(
  raw: SiteSettingsPatchInput,
): Promise<ActionResult> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = settingsPatchSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật chưa hợp lệ.",
    };
  }

  const d = parsed.data;
  const { data: existing } = await auth.supabase
    .from("site_settings")
    .select("id, social_links")
    .limit(1)
    .maybeSingle();

  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (d.brand_name !== undefined) payload.brand_name = d.brand_name;
  if (d.brand_tagline !== undefined) payload.brand_tagline = d.brand_tagline;
  if (d.site_description !== undefined) payload.site_description = d.site_description;
  if (d.legal_name !== undefined) payload.legal_name = d.legal_name;
  if (d.tax_id !== undefined) payload.tax_id = d.tax_id;
  if (d.address !== undefined) payload.address = d.address;
  if (d.street !== undefined) payload.street = d.street;
  if (d.ward !== undefined) payload.ward = d.ward;
  if (d.city !== undefined) payload.city = d.city;
  if (d.maps_url !== undefined) payload.maps_url = d.maps_url;
  if (d.phone_display !== undefined) {
    payload.phone_display = d.phone_display;
    payload.phone_e164 = toE164(d.phone_display);
  }
  if (d.email !== undefined) payload.email = d.email;
  if (d.office_hours !== undefined) payload.office_hours = d.office_hours;
  if (d.support_hours !== undefined) payload.support_hours = d.support_hours;
  if (d.bank_name !== undefined) payload.bank_name = d.bank_name;
  if (d.bank_account_number !== undefined) payload.bank_account_number = d.bank_account_number;
  if (d.bank_account_holder !== undefined) payload.bank_account_holder = d.bank_account_holder;
  if (d.hero_badge !== undefined) payload.hero_badge = nullIfBlank(d.hero_badge);
  if (d.hero_title !== undefined) payload.hero_title = nullIfBlank(d.hero_title);
  if (d.hero_subtitle !== undefined) payload.hero_subtitle = nullIfBlank(d.hero_subtitle);
  if (d.hero_stats !== undefined) {
    payload.hero_stats = d.hero_stats;
    payload.stats = d.hero_stats;
  }
  if (d.pricing !== undefined) payload.pricing = d.pricing;
  if (d.full_payment_promo !== undefined) payload.full_payment_promo = nullIfBlank(d.full_payment_promo);
  if (d.departments !== undefined) payload.departments = d.departments;
  if (d.regional_reps !== undefined) payload.regional_reps = d.regional_reps;
  if (d.hero_image_public_id !== undefined) payload.hero_image_public_id = nullIfBlank(d.hero_image_public_id);
  if (d.og_image_public_id !== undefined) payload.og_image_public_id = nullIfBlank(d.og_image_public_id);
  if (d.site_title !== undefined) payload.site_title = nullIfBlank(d.site_title);
  if (d.site_title_template !== undefined) payload.site_title_template = nullIfBlank(d.site_title_template);
  if (d.favicon_public_id !== undefined) payload.favicon_public_id = nullIfBlank(d.favicon_public_id);
  if (d.google_rating !== undefined) payload.google_rating = d.google_rating;
  if (d.google_review_count !== undefined) payload.google_review_count = d.google_review_count;

  if (d.zalo_url !== undefined) payload.zalo_url = d.zalo_url;
  if (d.facebook_url !== undefined) payload.facebook_url = nullIfBlank(d.facebook_url);
  if (d.tiktok_url !== undefined) payload.tiktok_url = nullIfBlank(d.tiktok_url);
  if (d.youtube_url !== undefined) payload.youtube_url = nullIfBlank(d.youtube_url);

  const shouldMergeSocial =
    d.zalo_url !== undefined ||
    d.facebook_url !== undefined ||
    d.tiktok_url !== undefined ||
    d.youtube_url !== undefined ||
    d.site_title !== undefined ||
    d.site_title_template !== undefined ||
    d.favicon_public_id !== undefined;

  if (shouldMergeSocial) {
    const mergedSocial: Record<string, string | null> = {
      ...readExistingSocialLinks(existing),
    };
    if (d.zalo_url !== undefined) mergedSocial.zalo = nullIfBlank(d.zalo_url);
    if (d.facebook_url !== undefined) mergedSocial.facebook = nullIfBlank(d.facebook_url);
    if (d.tiktok_url !== undefined) mergedSocial.tiktok = nullIfBlank(d.tiktok_url);
    if (d.youtube_url !== undefined) mergedSocial.youtube = nullIfBlank(d.youtube_url);
    if (d.site_title !== undefined) mergedSocial._site_title = nullIfBlank(d.site_title);
    if (d.site_title_template !== undefined) mergedSocial._site_title_template = nullIfBlank(d.site_title_template);
    if (d.favicon_public_id !== undefined) mergedSocial._favicon_public_id = nullIfBlank(d.favicon_public_id);
    payload.social_links = mergedSocial;
  }

  const targetId = (existing?.id as string | undefined) ?? (d.id && d.id !== "default" ? d.id : undefined);

  const { error } = await executeResilientWrite(payload, async (body) =>
    targetId
      ? auth.supabase.from("site_settings").update(body).eq("id", targetId).select("id").maybeSingle()
      : auth.supabase.from("site_settings").insert(body).select("id").maybeSingle(),
  );

  if (error) return { ok: false, message: formatDbError(error, "Không thể lưu thay đổi.") };

  revalidateSettingsPaths();
  return { ok: true, message: "Đã lưu thay đổi và làm mới cache trang web." };
}
