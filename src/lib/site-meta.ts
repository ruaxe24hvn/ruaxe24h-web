import { BRAND } from "@/lib/default-data";
import type { SiteSettings } from "@/types/database";

export const DEFAULT_TITLE_SUFFIX = "Thiết bị rửa xe tự phục vụ thanh toán QR";

export type SiteMetaSource = Pick<
  SiteSettings,
  | "brand_name"
  | "brand_tagline"
  | "site_title"
  | "site_title_template"
  | "favicon_public_id"
  | "og_image_public_id"
  | "social_links"
>;

function readNonEmpty(value?: string | null): string {
  return value?.trim() ?? "";
}

function getFullBrandName(settings: Pick<SiteMetaSource, "brand_name" | "brand_tagline">): string {
  return `${settings.brand_name} ${settings.brand_tagline}`.trim() || BRAND.fullName;
}

/** Đọc tiêu đề mặc định của website (ưu tiên cột riêng, fallback JSONB social_links, cuối cùng là tên thương hiệu mặc định). */
export function resolveSiteTitle(
  settings: Pick<SiteMetaSource, "brand_name" | "brand_tagline" | "site_title" | "social_links">,
): string {
  const explicit = readNonEmpty(settings.site_title);
  if (explicit) return explicit;
  const nested = readNonEmpty(settings.social_links?._site_title);
  if (nested) return nested;
  return `${getFullBrandName(settings)} | ${DEFAULT_TITLE_SUFFIX}`;
}

/** Chuẩn hóa template tiêu đề cho các trang con (luôn đảm bảo chứa `%s`). */
export function normalizeTitleTemplate(raw: string, fallbackFullName: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return `%s | ${fallbackFullName}`;
  if (trimmed.includes("%s")) return trimmed;
  return `%s | ${trimmed}`;
}

/** Đọc mẫu tiêu đề trang con cho Next.js `metadata.title.template`. */
export function resolveSiteTitleTemplate(
  settings: Pick<SiteMetaSource, "brand_name" | "brand_tagline" | "site_title_template" | "social_links">,
): string {
  const fullName = getFullBrandName(settings);
  const explicit = readNonEmpty(settings.site_title_template);
  if (explicit) return normalizeTitleTemplate(explicit, fullName);
  const nested = readNonEmpty(settings.social_links?._site_title_template);
  if (nested) return normalizeTitleTemplate(nested, fullName);
  return `%s | ${fullName}`;
}

/** Đọc public_id hoặc đường dẫn favicon đã lưu. */
export function resolveFaviconPublicId(
  settings: Pick<SiteMetaSource, "favicon_public_id" | "social_links">,
): string {
  const explicit = readNonEmpty(settings.favicon_public_id);
  if (explicit) return explicit;
  return readNonEmpty(settings.social_links?._favicon_public_id);
}

/** Chuyển Cloudinary public_id hoặc đường dẫn cục bộ / URL đầy đủ thành URL ảnh hợp lệ. */
export function resolveMediaUrl(
  publicIdOrPath: string | null | undefined,
  fallback: string,
  transform = "f_auto,q_auto",
): string {
  const cleaned = readNonEmpty(publicIdOrPath);
  if (!cleaned) return fallback;
  if (cleaned.startsWith("/") || /^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "";
  if (!cloudName || cloudName.toLowerCase().includes("your_cloudinary")) {
    return fallback;
  }
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transform}/${cleaned}`;
}

export function resolveFaviconHref(
  settings: Pick<SiteMetaSource, "favicon_public_id" | "social_links">,
): string {
  return resolveMediaUrl(resolveFaviconPublicId(settings), "/favicon.ico", "f_png,q_auto,w_64,h_64,c_fill");
}

export function resolveAppleIconHref(
  settings: Pick<SiteMetaSource, "favicon_public_id" | "social_links">,
): string {
  return resolveMediaUrl(resolveFaviconPublicId(settings), BRAND.logo, "f_png,q_auto,w_180,h_180,c_fill");
}

export function resolveOgImageHref(
  settings: Pick<SiteMetaSource, "og_image_public_id">,
): string {
  return resolveMediaUrl(settings.og_image_public_id, BRAND.logo, "f_auto,q_auto,w_1200,h_630,c_fill");
}
