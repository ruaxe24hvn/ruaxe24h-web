import { z } from "zod";
import { slugifyVi } from "@/lib/admin-helpers";
import { SYSTEM_SECTION_KEYS } from "@/lib/studio/system-sections";

export const studioHeroThemeSchema = z.enum(["navy", "light", "blue-gradient"]);
export const studioSurfaceThemeSchema = z.enum(["white", "soft"]);
export const studioProcessThemeSchema = z.enum(["white", "soft", "navy"]);
export const studioCtaThemeSchema = z.enum(["navy", "blue-gradient", "soft"]);
export const studioLeadThemeSchema = z.enum(["navy", "soft"]);
export const studioLeadTypeSchema = z.enum(["consultation", "quote", "contact", "order"]);
export const systemSectionKeySchema = z.enum(SYSTEM_SECTION_KEYS);

const baseBlockFields = {
  id: z.string().trim().min(1).max(80),
  visibleDesktop: z.boolean().default(true),
  visibleMobile: z.boolean().default(true),
};

export const heroBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("hero"),
  props: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1, "Tiêu đề Hero không được để trống").max(180),
    highlightText: z.string().trim().max(140),
    description: z.string().trim().max(500),
    primaryCtaLabel: z.string().trim().max(60),
    primaryCtaHref: z.string().trim().max(300),
    secondaryCtaLabel: z.string().trim().max(60),
    secondaryCtaHref: z.string().trim().max(300),
    imagePublicId: z.string().trim().max(400),
    imageAlt: z.string().trim().max(200),
    theme: studioHeroThemeSchema,
  }),
});

export const mediaTextBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("media_text"),
  props: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1, "Tiêu đề không được để trống").max(180),
    body: z.string().trim().max(2000),
    bullets: z.array(z.string().trim().max(240)).max(10),
    ctaLabel: z.string().trim().max(60),
    ctaHref: z.string().trim().max(300),
    imagePublicId: z.string().trim().max(400),
    imageAlt: z.string().trim().max(200),
    imagePosition: z.enum(["left", "right"]),
    theme: studioSurfaceThemeSchema,
  }),
});

export const featureGridItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  badge: z.string().trim().max(60),
  title: z.string().trim().min(1, "Tên tính năng không được để trống").max(120),
  description: z.string().trim().max(400),
});

export const featureGridBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("feature_grid"),
  props: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1, "Tiêu đề không được để trống").max(180),
    description: z.string().trim().max(500),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]),
    theme: studioSurfaceThemeSchema,
    items: z.array(featureGridItemSchema).min(1, "Cần ít nhất 1 thẻ tính năng").max(12),
  }),
});

export const pricingPlanSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1, "Tên gói không được để trống").max(100),
  badge: z.string().trim().max(60),
  price: z.string().trim().min(1, "Giá không được để trống").max(80),
  unit: z.string().trim().max(50),
  description: z.string().trim().max(300),
  features: z.array(z.string().trim().max(200)).max(12),
  highlighted: z.boolean(),
  ctaLabel: z.string().trim().max(60),
  ctaHref: z.string().trim().max(300),
});

export const pricingBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("pricing"),
  props: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1, "Tiêu đề bảng giá không được để trống").max(180),
    description: z.string().trim().max(500),
    theme: studioSurfaceThemeSchema,
    plans: z.array(pricingPlanSchema).min(1, "Cần ít nhất 1 gói giá").max(6),
  }),
});

export const processStepItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  stepLabel: z.string().trim().max(40),
  title: z.string().trim().min(1, "Tiêu đề bước không được để trống").max(120),
  description: z.string().trim().max(400),
});

export const processStepsBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("process_steps"),
  props: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1, "Tiêu đề quy trình không được để trống").max(180),
    description: z.string().trim().max(500),
    theme: studioProcessThemeSchema,
    steps: z.array(processStepItemSchema).min(1, "Cần ít nhất 1 bước quy trình").max(8),
  }),
});

export const faqItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  question: z.string().trim().min(1, "Câu hỏi không được để trống").max(260),
  answer: z.string().trim().min(1, "Câu trả lời không được để trống").max(1200),
});

export const faqBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("faq"),
  props: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1, "Tiêu đề hỏi đáp không được để trống").max(180),
    description: z.string().trim().max(500),
    theme: studioSurfaceThemeSchema,
    enableJsonLd: z.boolean().default(true),
    items: z.array(faqItemSchema).min(1, "Cần ít nhất 1 câu hỏi").max(20),
  }),
});

export const ctaBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("cta"),
  props: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1, "Tiêu đề kêu gọi không được để trống").max(180),
    description: z.string().trim().max(500),
    primaryCtaLabel: z.string().trim().max(60),
    primaryCtaHref: z.string().trim().max(300),
    secondaryCtaLabel: z.string().trim().max(60),
    secondaryCtaHref: z.string().trim().max(300),
    showHotline: z.boolean().default(true),
    showZalo: z.boolean().default(true),
    theme: studioCtaThemeSchema,
  }),
});

export const leadFormBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("lead_form"),
  props: z.object({
    eyebrow: z.string().trim().max(100),
    title: z.string().trim().min(1, "Tiêu đề form không được để trống").max(180),
    description: z.string().trim().max(500),
    leadType: studioLeadTypeSchema,
    submitLabel: z.string().trim().max(80),
    prefillNote: z.string().trim().max(400),
    showContactInfo: z.boolean().default(true),
    theme: studioLeadThemeSchema,
  }),
});

export const studioOverridePrimitiveSchema = z.union([
  z.string().max(4000),
  z.number().finite(),
  z.boolean(),
]);

export const studioOverrideItemSchema = z.record(
  z.string(),
  z.union([studioOverridePrimitiveSchema, z.array(z.string().max(1000)).max(20)]),
);

export const studioOverrideValueSchema = z.union([
  studioOverridePrimitiveSchema,
  z.array(z.string().max(1000)).max(30),
  z.array(studioOverrideItemSchema).max(30),
]);

export const systemSectionBlockSchema = z.object({
  ...baseBlockFields,
  type: z.literal("system_section"),
  props: z.object({
    sectionKey: systemSectionKeySchema,
    overrides: z.record(z.string(), studioOverrideValueSchema).default({}),
  }),
});

export const studioBlockSchema = z.discriminatedUnion("type", [
  heroBlockSchema,
  mediaTextBlockSchema,
  featureGridBlockSchema,
  pricingBlockSchema,
  processStepsBlockSchema,
  faqBlockSchema,
  ctaBlockSchema,
  leadFormBlockSchema,
  systemSectionBlockSchema,
]);

export const studioBlocksArraySchema = z.array(studioBlockSchema).max(60);

export type StudioOverridePrimitive = z.infer<typeof studioOverridePrimitiveSchema>;
export type StudioOverrideItem = z.infer<typeof studioOverrideItemSchema>;
export type StudioOverrideValue = z.infer<typeof studioOverrideValueSchema>;
export type StudioBlock = z.infer<typeof studioBlockSchema>;
export type StudioBlockType = StudioBlock["type"];
export type StudioFreeformBlockType = Exclude<StudioBlockType, "system_section">;
export type StudioBlockByType<T extends StudioBlockType> = Extract<StudioBlock, { type: T }>;
export type StudioHeroTheme = z.infer<typeof studioHeroThemeSchema>;
export type StudioSurfaceTheme = z.infer<typeof studioSurfaceThemeSchema>;
export type StudioProcessTheme = z.infer<typeof studioProcessThemeSchema>;
export type StudioCtaTheme = z.infer<typeof studioCtaThemeSchema>;
export type StudioLeadTheme = z.infer<typeof studioLeadThemeSchema>;
export type StudioLeadType = z.infer<typeof studioLeadTypeSchema>;

export type StudioPageType = "system" | "custom";
export type StudioPageStatus = "draft" | "published";

export interface StudioPageRecord {
  id: string;
  slug: string;
  title: string;
  page_type: StudioPageType;
  seo_title: string | null;
  seo_description: string | null;
  og_image: string | null;
  is_indexable: boolean;
  status: StudioPageStatus;
  draft_blocks: StudioBlock[];
  published_blocks: StudioBlock[] | null;
  updated_at: string;
  published_at: string | null;
}

export interface StudioPageRevisionRecord {
  id: string;
  page_id: string;
  blocks: StudioBlock[];
  note: string | null;
  created_at: string;
}

export const STUDIO_PAGES_TAG = "studio_pages";
export const STUDIO_PAGE_TAG = (slug: string) => `studio_page:${slug}`;

const RESERVED_SLUG_PREFIXES = [
  "/admin",
  "/api",
  "/_next",
  "/sitemap",
  "/robots",
  "/sitemap.xml",
  "/robots.txt",
  "/favicon.ico",
  "/cua-hang",
  "/bai-viet",
  "/danh-gia",
  "/lien-he",
  "/chinh-sach-bao-hanh",
  "/chinh-sach-bao-mat",
] as const;

let fallbackSeq = 0;

/** Sinh mã định danh ngắn duy nhất cho block và mục con bên trong block. */
export function generateStudioId(prefix = "blk"): string {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function") {
    return `${prefix}_${globalThis.crypto.randomUUID().slice(0, 8)}`;
  }
  fallbackSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${fallbackSeq.toString(36)}`;
}

/** Đọc mảng JSONB an toàn, chỉ giữ lại các block hợp lệ theo schema Zod. */
export function safeParseStudioBlocks(raw: unknown): StudioBlock[] {
  if (!Array.isArray(raw)) return [];
  const valid: StudioBlock[] = [];
  for (const item of raw) {
    const parsed = studioBlockSchema.safeParse(item);
    if (parsed.success) {
      valid.push(parsed.data);
    }
  }
  return valid;
}

/** Chuẩn hóa slug trang tùy chỉnh về dạng 1 cấp `/duong-dan-khong-dau` khớp `src/app/[slug]/page.tsx`. */
export function normalizeStudioSlug(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === "/") return "/";
  const flattened = trimmed.replace(/^\/+|\/+$/g, "").replace(/\/+/g, "-");
  const slugified = slugifyVi(flattened);
  if (!slugified) return "";
  const normalized = `/${slugified}`;
  return normalized.length > 160 ? normalized.slice(0, 160) : normalized;
}

export function isReservedStudioSlug(slug: string): boolean {
  const lower = slug.trim().toLowerCase();
  return RESERVED_SLUG_PREFIXES.some((prefix) => lower === prefix || lower.startsWith(`${prefix}/`));
}

/** Kiểm tra slug bị cấm khi tạo/đổi tên/nhân bản trang tùy chỉnh (gồm cả `/` và `/san-pham`). */
export function isReservedCustomSlug(slug: string): boolean {
  const lower = slug.trim().toLowerCase();
  if (lower === "/" || lower === "/san-pham") return true;
  return isReservedStudioSlug(lower);
}

/** Chỉ cho phép đường dẫn an toàn nội bộ hoặc http/https/tel/mailto; mặc định về `/lien-he`. */
export function sanitizeStudioHref(href: string, fallback = "/lien-he"): string {
  const trimmed = href.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (trimmed.startsWith("#")) return trimmed;
  if (/^(https?:\/\/|tel:|mailto:)/i.test(trimmed)) return trimmed;
  return fallback;
}

export function isExternalStudioHref(href: string): boolean {
  return /^(https?:\/\/)/i.test(href.trim());
}

/** Nhãn trạng thái hiển thị thống nhất trên Header Studio. */
export function getStudioPageStatusMeta(page: Pick<StudioPageRecord, "page_type" | "status" | "published_blocks">): {
  label: string;
  badgeClass: string;
} {
  if (page.status === "published" && page.published_blocks !== null) {
    return {
      label: "Đã xuất bản Studio",
      badgeClass: "border-emerald-300 bg-emerald-50 text-emerald-800",
    };
  }
  if (page.page_type === "system") {
    return {
      label: "Đang dùng code gốc",
      badgeClass: "border-accent/40 bg-accent-soft text-navy",
    };
  }
  return {
    label: "Bản nháp",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
  };
}
