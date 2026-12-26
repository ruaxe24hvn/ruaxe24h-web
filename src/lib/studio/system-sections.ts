import type { MouseEvent } from "react";
import { BRAND, NAP } from "@/lib/default-data";
import type {
  StudioOverrideItem,
  StudioOverridePrimitive,
  StudioOverrideValue,
} from "@/lib/studio/schema";
import type {
  FaqItem,
  PageSectionsMap,
  Post,
  Product,
  Review,
  SiteSettings,
  Station,
  VideoItem,
} from "@/types/database";

export type { StudioOverrideItem, StudioOverridePrimitive, StudioOverrideValue };

export const SYSTEM_PAGE_SLUGS = [
  "/",
  "/san-pham",
  "/cua-hang",
  "/bai-viet",
  "/danh-gia",
  "/lien-he",
  "/chinh-sach-bao-hanh",
  "/chinh-sach-bao-mat",
] as const;

export type SystemPageSlug = (typeof SYSTEM_PAGE_SLUGS)[number];

export function isSystemPageSlug(slug: string): slug is SystemPageSlug {
  const normalized = slug.trim().toLowerCase();
  return (SYSTEM_PAGE_SLUGS as readonly string[]).includes(normalized);
}

export const HOME_SYSTEM_SECTION_KEYS = [
  "home.hero",
  "home.models",
  "home.pricing",
  "home.journey",
  "home.stations",
  "home.cashless_chart",
  "home.faq",
  "home.lead_form",
] as const;

export const PRODUCT_SYSTEM_SECTION_KEYS = [
  "product.hero",
  "product.system_overview",
  "product.configurator",
  "product.accessories",
  "product.why_choose",
  "product.software",
  "product.payment_terms",
  "product.faq",
] as const;

export const SHOP_SYSTEM_SECTION_KEYS = [
  "shop.hero",
  "shop.categories",
  "shop.new_arrivals",
  "shop.order_steps",
  "shop.catalog",
  "shop.faq",
] as const;

export const BLOG_SYSTEM_SECTION_KEYS = [
  "blog.hero",
  "blog.topics",
  "blog.roadmap",
  "blog.post_grid",
] as const;

export const REVIEWS_SYSTEM_SECTION_KEYS = [
  "reviews.hero",
  "reviews.featured_stations",
  "reviews.social_channels",
  "reviews.list",
  "reviews.videos",
  "reviews.google_maps",
] as const;

export const CONTACT_SYSTEM_SECTION_KEYS = [
  "contact.info_cards",
  "contact.departments",
  "contact.regional_reps",
  "contact.office_map",
  "contact.lead_form",
] as const;

export const WARRANTY_POLICY_SYSTEM_SECTION_KEYS = [
  "policy_warranty.header",
  "policy_warranty.terms",
  "policy_warranty.footer",
] as const;

export const PRIVACY_POLICY_SYSTEM_SECTION_KEYS = [
  "policy_privacy.header",
  "policy_privacy.terms",
  "policy_privacy.footer",
] as const;

export const SYSTEM_SECTION_KEYS = [
  ...HOME_SYSTEM_SECTION_KEYS,
  ...PRODUCT_SYSTEM_SECTION_KEYS,
  ...SHOP_SYSTEM_SECTION_KEYS,
  ...BLOG_SYSTEM_SECTION_KEYS,
  ...REVIEWS_SYSTEM_SECTION_KEYS,
  ...CONTACT_SYSTEM_SECTION_KEYS,
  ...WARRANTY_POLICY_SYSTEM_SECTION_KEYS,
  ...PRIVACY_POLICY_SYSTEM_SECTION_KEYS,
] as const;

export type SystemSectionKey = (typeof SYSTEM_SECTION_KEYS)[number];
export type SystemSectionOverrides = Record<string, StudioOverrideValue>;

export function getSystemSectionKeysForSlug(slug: string): readonly SystemSectionKey[] {
  switch (slug.trim().toLowerCase()) {
    case "/":
      return HOME_SYSTEM_SECTION_KEYS;
    case "/san-pham":
      return PRODUCT_SYSTEM_SECTION_KEYS;
    case "/cua-hang":
      return SHOP_SYSTEM_SECTION_KEYS;
    case "/bai-viet":
      return BLOG_SYSTEM_SECTION_KEYS;
    case "/danh-gia":
      return REVIEWS_SYSTEM_SECTION_KEYS;
    case "/lien-he":
      return CONTACT_SYSTEM_SECTION_KEYS;
    case "/chinh-sach-bao-hanh":
      return WARRANTY_POLICY_SYSTEM_SECTION_KEYS;
    case "/chinh-sach-bao-mat":
      return PRIVACY_POLICY_SYSTEM_SECTION_KEYS;
    default:
      return [];
  }
}

export interface StudioSystemData {
  settings: SiteSettings;
  homeSections?: PageSectionsMap;
  stations?: readonly Station[];
  products?: readonly Product[];
  homeFaqs?: readonly FaqItem[];
  productFaqs?: readonly FaqItem[];
  shopFaqs?: readonly FaqItem[];
  posts?: readonly Post[];
  roadmapPosts?: readonly Post[];
  activeBlogTopic?: string;
  reviews?: readonly Review[];
  videos?: readonly VideoItem[];
}

export interface SystemFieldDef {
  key: string;
  label: string;
  type: "text" | "textarea" | "href" | "image" | "number" | "boolean" | "string_list";
  placeholder?: string;
  hint?: string;
  aspectClass?: string;
  folder?: string;
  min?: number;
  max?: number;
  rows?: number;
}

export interface SystemListConfig {
  overrideKey: string;
  itemLabel: string;
  titleField: string;
  subtitleField?: string;
  minItems?: number;
  maxItems?: number;
  itemFields: SystemFieldDef[];
  newItemTemplate: StudioOverrideItem;
}

export interface SystemSectionGroupDef {
  key: string;
  label: string;
  previewKeys: string[];
  fields: SystemFieldDef[];
  list?: SystemListConfig;
}

export interface SystemSectionMeta {
  key: SystemSectionKey;
  pageSlug: SystemPageSlug;
  anchorId: string;
  label: string;
  shortDesc: string;
  manageLink?: { label: string; href: string };
  groups: SystemSectionGroupDef[];
}

/** Đọc giá trị chuỗi ghi đè từ `overrides`, rỗng hoặc không phải chuỗi thì giữ nguyên nội dung gốc. */
export function pickOverride(
  overrides: SystemSectionOverrides | undefined,
  key: string,
  fallback: string,
): string {
  const raw = overrides?.[key];
  if (typeof raw === "string" && raw.trim().length > 0) {
    return raw.trim();
  }
  return fallback;
}

/** Đọc giá trị chuỗi ghi đè tùy chọn (cho phép kiểm tra có override hay không). */
export function readStringOverride(
  overrides: SystemSectionOverrides | undefined,
  key: string,
): string {
  const raw = overrides?.[key];
  return typeof raw === "string" ? raw.trim() : "";
}

/** Kiểm tra mảng có phải mảng object (`StudioOverrideItem[]`) hay không. */
export function isOverrideItemArray(value: unknown): value is StudioOverrideItem[] {
  return (
    Array.isArray(value) &&
    value.every((entry) => entry !== null && typeof entry === "object" && !Array.isArray(entry))
  );
}

/** Kiểm tra mảng có phải mảng chuỗi (`string[]`) hay không. */
export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

/**
 * Gộp an toàn dữ liệu mặc định (`defaultData`) với `overrides` từ Studio.
 * - Trường chuỗi rỗng hoặc thiếu sẽ tự giữ nguyên 100% nội dung gốc.
 * - Mảng chuỗi và mảng object thay thế nguyên danh sách khi có phần tử hợp lệ để hỗ trợ thêm/xóa/sắp xếp.
 */
export function mergeSectionData<T extends Record<string, unknown>>(
  defaultData: T,
  overrides?: SystemSectionOverrides,
): T {
  const result: Record<string, unknown> = { ...defaultData };
  if (!overrides) return result as T;

  for (const [key, raw] of Object.entries(overrides)) {
    if (raw === undefined || raw === null) continue;
    if (typeof raw === "string") {
      if (raw.trim().length > 0) {
        result[key] = raw.trim();
      }
      continue;
    }
    if (typeof raw === "number" || typeof raw === "boolean") {
      result[key] = raw;
      continue;
    }
    if (isStringArray(raw)) {
      const cleaned = raw.map((s) => s.trim()).filter(Boolean);
      if (cleaned.length > 0) {
        result[key] = cleaned;
      }
      continue;
    }
    if (isOverrideItemArray(raw) && raw.length > 0) {
      result[key] = raw.map((item) => ({ ...item }));
    }
  }
  return result as T;
}

/**
 * Gắn điểm chạm click-to-edit (viền nét đứt `#0095E8`) CHỈ khi đang ở trong Studio Canvas.
 * Trên trang công khai (`onSelectField === undefined`), trả về object rỗng — 0 overhead DOM/CSS.
 */
export function studioEditAttr(
  onSelectField: ((groupKey: string) => void) | undefined,
  groupKey: string,
  activeField: string | null | undefined,
): {
  className: string;
  onClick?: (e: MouseEvent) => void;
  title?: string;
  "data-studio-field"?: string;
} {
  if (!onSelectField) {
    return { className: "" };
  }
  const active =
    activeField === groupKey ||
    (Boolean(activeField) &&
      !groupKey.includes(":") &&
      Boolean(activeField?.startsWith(`${groupKey}:`)));
  return {
    "data-studio-field": groupKey,
    title: "Nhấp để chỉnh sửa thành phần này bên cột phải",
    className: `cursor-pointer rounded-md transition-all hover:outline-dashed hover:outline-1 hover:outline-offset-2 hover:outline-[#0095E8] ${
      active ? "outline-dashed outline-2 outline-offset-2 outline-[#0095E8]" : ""
    }`,
    onClick: (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      onSelectField(groupKey);
    },
  };
}

export const SYSTEM_SECTION_META: Record<SystemSectionKey, SystemSectionMeta> = {
  /* ───────────── / Trang chủ (8 khối) ───────────── */
  "home.hero": {
    key: "home.hero",
    pageSlug: "/",
    anchorId: "hero",
    label: "Trang bìa (Hero)",
    shortDesc: "Khối mở đầu giao diện thật của Trang chủ với nhãn, tiêu đề, 3 pill cam kết, 3 chỉ số, 2 nút CTA và ảnh bìa.",
    groups: [
      {
        key: "badge",
        label: "Nhãn thương hiệu",
        previewKeys: ["badge"],
        fields: [
          { key: "badge", label: "Nhãn eyebrow trên cùng", type: "text" },
        ],
      },
      {
        key: "title",
        label: "Tiêu đề chính (H1)",
        previewKeys: ["title", "highlightTitle"],
        fields: [
          { key: "title", label: "Dòng tiêu đề trắng", type: "textarea", rows: 2 },
          { key: "highlightTitle", label: "Dòng nhấn màu cam (#F27121)", type: "textarea", rows: 2 },
        ],
      },
      {
        key: "subtitle",
        label: "Mô tả ngắn",
        previewKeys: ["subtitle"],
        fields: [
          { key: "subtitle", label: "Đoạn mô tả dưới H1", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "pills",
        label: "Nhãn cam kết nổi bật",
        previewKeys: ["pills"],
        fields: [],
        list: {
          overrideKey: "pills",
          itemLabel: "nhãn",
          titleField: "label",
          minItems: 1,
          maxItems: 6,
          itemFields: [
            { key: "label", label: "Nội dung nhãn", type: "text" },
          ],
          newItemTemplate: { icon: "qr", label: "Ưu điểm vận hành mới" },
        },
      },
      {
        key: "stats",
        label: "Chỉ số nổi bật (KPI)",
        previewKeys: ["stats"],
        fields: [],
        list: {
          overrideKey: "stats",
          itemLabel: "chỉ số",
          titleField: "value",
          subtitleField: "label",
          minItems: 1,
          maxItems: 4,
          itemFields: [
            { key: "label", label: "Tên chỉ số", type: "text" },
            { key: "value", label: "Giá trị hiển thị", type: "text" },
          ],
          newItemTemplate: { label: "Chỉ số mới", value: "24/7" },
        },
      },
      {
        key: "primary_cta",
        label: "Nút hành động chính",
        previewKeys: ["primaryCtaLabel", "primaryCtaHref"],
        fields: [
          { key: "primaryCtaLabel", label: "Nhãn nút chính (Cam CTA)", type: "text" },
          { key: "primaryCtaHref", label: "Đường dẫn nút chính", type: "href" },
        ],
      },
      {
        key: "secondary_cta",
        label: "Nút hành động phụ",
        previewKeys: ["secondaryCtaLabel", "secondaryCtaHref"],
        fields: [
          { key: "secondaryCtaLabel", label: "Nhãn nút phụ", type: "text" },
          { key: "secondaryCtaHref", label: "Đường dẫn nút phụ", type: "href" },
        ],
      },
      {
        key: "image",
        label: "Ảnh bìa Hero",
        previewKeys: ["heroImage", "heroImageAlt"],
        fields: [
          {
            key: "heroImage",
            label: "Ảnh Hero (Cloudinary / đường dẫn)",
            type: "image",
            folder: "ruaxe24h/site",
            aspectClass: "aspect-[4/3]",
            hint: "Khôi phục mặc định để dùng lại ảnh Hero gốc của website.",
          },
          { key: "heroImageAlt", label: "Mô tả ảnh (Alt chuẩn SEO)", type: "text" },
        ],
      },
    ],
  },

  "home.models": {
    key: "home.models",
    pageSlug: "/",
    anchorId: "mo-hinh",
    label: "Mô hình vận hành",
    shortDesc: "Danh sách thẻ mô hình vận hành linh hoạt (mặc định: 1–5 máy & chuỗi nhiều điểm).",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "cards",
        label: "Danh sách thẻ mô hình",
        previewKeys: ["cards"],
        fields: [],
        list: {
          overrideKey: "cards",
          itemLabel: "thẻ mô hình",
          titleField: "title",
          subtitleField: "badge",
          minItems: 1,
          maxItems: 4,
          itemFields: [
            { key: "badge", label: "Nhãn quy mô", type: "text" },
            { key: "title", label: "Tiêu đề thẻ", type: "text" },
            { key: "description", label: "Mô tả thẻ", type: "textarea", rows: 3 },
            { key: "ctaLabel", label: "Nhãn nút liên kết", type: "text" },
            { key: "ctaHref", label: "Đường dẫn liên kết", type: "href" },
            { key: "image", label: "Ảnh minh họa thẻ", type: "image", folder: "ruaxe24h/models", aspectClass: "aspect-[16/10]" },
            { key: "imageAlt", label: "Mô tả ảnh (Alt SEO)", type: "text" },
          ],
          newItemTemplate: {
            key: "custom",
            badge: "Quy mô mới",
            title: "Mô hình triển khai mới",
            description: "Mô tả ngắn gọn ưu thế vận hành cho nhóm khách hàng mục tiêu.",
            ctaLabel: "Nhận tư vấn mô hình",
            ctaHref: "#tu-van",
            image: "",
            imageAlt: `Mô hình rửa xe tự phục vụ ${BRAND.name}`,
          },
        },
      },
    ],
  },

  "home.pricing": {
    key: "home.pricing",
    pageSlug: "/",
    anchorId: "chi-phi",
    label: "Chi phí minh bạch",
    shortDesc: "3 thẻ chi phí chính cùng dải 3 cam kết vận hành phía dưới.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "cards",
        label: "Danh sách thẻ chi phí",
        previewKeys: ["cards"],
        fields: [],
        list: {
          overrideKey: "cards",
          itemLabel: "thẻ chi phí",
          titleField: "label",
          subtitleField: "value",
          minItems: 1,
          maxItems: 6,
          itemFields: [
            { key: "label", label: "Tên hạng mục", type: "text" },
            { key: "value", label: "Mức giá", type: "text" },
            { key: "unit", label: "Đơn vị", type: "text" },
            { key: "note", label: "Ghi chú ngắn", type: "textarea", rows: 2 },
            { key: "featured", label: "Làm nổi bật viền xanh (gói chính)", type: "boolean" },
          ],
          newItemTemplate: {
            icon: "qr",
            label: "Hạng mục chi phí mới",
            value: "Liên hệ",
            unit: "/ điểm",
            note: "Báo giá minh bạch trước khi triển khai lắp đặt.",
            featured: false,
          },
        },
      },
      {
        key: "highlights",
        label: "Dải cam kết bên dưới",
        previewKeys: ["highlights"],
        fields: [],
        list: {
          overrideKey: "highlights",
          itemLabel: "cam kết",
          titleField: "text",
          minItems: 1,
          maxItems: 6,
          itemFields: [
            { key: "text", label: "Nội dung cam kết", type: "textarea", rows: 2 },
          ],
          newItemTemplate: {
            icon: "check",
            text: `Cam kết dịch vụ rõ ràng từ ${NAP.legalName}.`,
          },
        },
      },
    ],
  },

  "home.journey": {
    key: "home.journey",
    pageSlug: "/",
    anchorId: "hanh-trinh",
    label: "Hành trình triển khai",
    shortDesc: "6 bước triển khai từ A đến Z trên nền Navy cùng 2 thẻ kêu gọi cuối khối.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "steps",
        label: "Các bước hành trình",
        previewKeys: ["steps"],
        fields: [],
        list: {
          overrideKey: "steps",
          itemLabel: "bước",
          titleField: "title",
          subtitleField: "num",
          minItems: 1,
          maxItems: 9,
          itemFields: [
            { key: "num", label: "Nhãn số bước", type: "text" },
            { key: "title", label: "Tiêu đề bước", type: "text" },
            { key: "desc", label: "Mô tả chi tiết", type: "textarea", rows: 3 },
          ],
          newItemTemplate: {
            num: "07 / 07",
            icon: "wrench",
            title: "Bước triển khai mới",
            desc: "Mô tả công việc và thời gian hoàn thiện cho bước này.",
          },
        },
      },
      {
        key: "cta_card_1",
        label: "Thẻ kêu gọi 1 (Cam CTA)",
        previewKeys: ["ctaCard1Title", "ctaCard1Label"],
        fields: [
          { key: "ctaCard1Eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "ctaCard1Title", label: "Tiêu đề thẻ", type: "text" },
          { key: "ctaCard1Description", label: "Mô tả", type: "textarea", rows: 3 },
          { key: "ctaCard1Label", label: "Nhãn nút", type: "text" },
          { key: "ctaCard1Href", label: "Đường dẫn", type: "href" },
        ],
      },
      {
        key: "cta_card_2",
        label: "Thẻ kêu gọi 2 (Nền trắng)",
        previewKeys: ["ctaCard2Title", "ctaCard2Label"],
        fields: [
          { key: "ctaCard2Eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "ctaCard2Title", label: "Tiêu đề thẻ", type: "text" },
          { key: "ctaCard2Description", label: "Mô tả", type: "textarea", rows: 3 },
          { key: "ctaCard2Label", label: "Nhãn nút", type: "text" },
          { key: "ctaCard2Href", label: "Đường dẫn", type: "href" },
        ],
      },
    ],
  },

  "home.stations": {
    key: "home.stations",
    pageSlug: "/",
    anchorId: "diem-van-hanh",
    label: "Điểm vận hành & Bản đồ",
    shortDesc: "Bản đồ Google My Maps & dải thẻ điểm rửa xe thực tế lấy trực tiếp từ DB gốc.",
    manageLink: { label: "Mở quản lý điểm rửa xe →", href: "/admin/content" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "controls",
        label: "Nhãn nút lọc & trạng thái trống",
        previewKeys: ["allFilterLabel", "resetMapLabel", "emptyText"],
        fields: [
          { key: "allFilterLabel", label: "Nhãn nút lọc tất cả", type: "text" },
          { key: "resetMapLabel", label: "Nhãn nút đặt lại bản đồ", type: "text" },
          { key: "emptyText", label: "Thông báo khi chưa có điểm", type: "text" },
        ],
      },
    ],
  },

  "home.cashless_chart": {
    key: "home.cashless_chart",
    pageSlug: "/",
    anchorId: "xu-huong-qr",
    label: "Xu hướng thanh toán QR",
    shortDesc: "Biểu đồ tăng trưởng thanh toán QR (cột năm + chỉ số), 3 thẻ số liệu thị trường & thẻ kêu gọi.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "chart",
        label: "Tiêu đề, đơn vị & ghi chú biểu đồ",
        previewKeys: ["chartTitle", "chartUnit", "chartNote"],
        fields: [
          { key: "chartTitle", label: "Tiêu đề biểu đồ", type: "text" },
          { key: "chartUnit", label: "Nhãn đơn vị góc phải", type: "text" },
          { key: "chartNote", label: "Ghi chú chân biểu đồ", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "chart_bars",
        label: "Dữ liệu cột biểu đồ",
        previewKeys: ["chartBars"],
        fields: [],
        list: {
          overrideKey: "chartBars",
          itemLabel: "cột năm",
          titleField: "year",
          subtitleField: "label",
          minItems: 2,
          maxItems: 10,
          itemFields: [
            { key: "year", label: "Năm hiển thị", type: "text" },
            { key: "label", label: "Nhãn trên đỉnh cột", type: "text" },
            { key: "index", label: "Chiều cao cột (1–100%)", type: "number", min: 1, max: 100 },
            { key: "highlight", label: "Nhấn màu Deep Navy (cột nổi bật)", type: "boolean" },
          ],
          newItemTemplate: { year: "2027", index: 100, label: "9,0×", highlight: true },
        },
      },
      {
        key: "metrics",
        label: "Thẻ số liệu thị trường",
        previewKeys: ["metrics"],
        fields: [],
        list: {
          overrideKey: "metrics",
          itemLabel: "thẻ chỉ số",
          titleField: "value",
          subtitleField: "label",
          minItems: 1,
          maxItems: 5,
          itemFields: [
            { key: "value", label: "Số liệu nổi bật", type: "text" },
            { key: "label", label: "Tiêu đề chỉ số", type: "text" },
            { key: "desc", label: "Mô tả ngắn", type: "textarea", rows: 2 },
          ],
          newItemTemplate: {
            value: "24/7",
            label: "Chỉ số vận hành mới",
            desc: "Mô tả ngắn xu hướng thanh toán không tiền mặt.",
          },
        },
      },
      {
        key: "cta",
        label: "Thẻ kêu gọi Navy",
        previewKeys: ["ctaLabel", "ctaDescription", "ctaHref"],
        fields: [
          { key: "ctaDescription", label: "Nội dung kêu gọi", type: "textarea", rows: 3 },
          { key: "ctaLabel", label: "Nhãn nút", type: "text" },
          { key: "ctaHref", label: "Đường dẫn", type: "href" },
        ],
      },
    ],
  },

  "home.faq": {
    key: "home.faq",
    pageSlug: "/",
    anchorId: "hoi-dap",
    label: "Câu hỏi thường gặp",
    shortDesc: "Accordion hỏi đáp Trang chủ (danh sách câu hỏi lấy từ bảng faqs, scope: home).",
    manageLink: { label: "Mở quản lý câu hỏi FAQ →", href: "/admin/content" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description", "emptyText"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
          { key: "emptyText", label: "Thông báo khi chưa có câu hỏi", type: "text" },
        ],
      },
    ],
  },

  "home.lead_form": {
    key: "home.lead_form",
    pageSlug: "/",
    anchorId: "tu-van",
    label: "Form nhận tư vấn",
    shortDesc: "Banner Navy kèm biểu mẫu LeadForm chuẩn của hệ thống (Supabase + Telegram/Resend).",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả",
        previewKeys: ["eyebrow", "title", "description", "hotlineCardLabel"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề banner (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
          { key: "hotlineCardLabel", label: "Nhãn khung Hotline bên trái", type: "text" },
        ],
      },
      {
        key: "form_cta",
        label: "Nút gửi biểu mẫu",
        previewKeys: ["submitLabel"],
        fields: [
          { key: "submitLabel", label: "Nhãn nút gửi", type: "text" },
        ],
      },
    ],
  },

  /* ───────────── /san-pham (8 khối) ───────────── */
  "product.hero": {
    key: "product.hero",
    pageSlug: "/san-pham",
    anchorId: "hero-san-pham",
    label: `Hero sản phẩm ${BRAND.paymentPartner}`,
    shortDesc: "Khối mở đầu trang /san-pham với nhãn thiết bị, mức giá khởi điểm, 2 CTA và ảnh.",
    groups: [
      {
        key: "badge",
        label: "Nhãn thiết bị",
        previewKeys: ["badge"],
        fields: [
          { key: "badge", label: "Nhãn eyebrow", type: "text" },
        ],
      },
      {
        key: "title",
        label: "Tiêu đề chính (H1)",
        previewKeys: ["title"],
        fields: [
          { key: "title", label: "Tiêu đề chính", type: "textarea", rows: 2 },
        ],
      },
      {
        key: "description",
        label: "Mô tả ngắn",
        previewKeys: ["description"],
        fields: [
          { key: "description", label: "Mô tả dưới tiêu đề", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "price",
        label: "Thẻ chi phí khởi điểm",
        previewKeys: ["priceLabel", "priceValue"],
        fields: [
          { key: "priceLabel", label: "Nhãn nhỏ", type: "text" },
          { key: "priceValue", label: "Mức giá hiển thị", type: "text" },
        ],
      },
      {
        key: "primary_cta",
        label: "Nút hành động chính",
        previewKeys: ["primaryCtaLabel", "primaryCtaHref"],
        fields: [
          { key: "primaryCtaLabel", label: "Nhãn nút chính", type: "text" },
          { key: "primaryCtaHref", label: "Đường dẫn", type: "href" },
        ],
      },
      {
        key: "secondary_cta",
        label: "Nút hành động phụ",
        previewKeys: ["secondaryCtaLabel", "secondaryCtaHref"],
        fields: [
          { key: "secondaryCtaLabel", label: "Nhãn nút phụ", type: "text" },
          { key: "secondaryCtaHref", label: "Đường dẫn", type: "href" },
        ],
      },
      {
        key: "image",
        label: "Ảnh Hero sản phẩm",
        previewKeys: ["heroImage", "heroImageAlt"],
        fields: [
          { key: "heroImage", label: "Ảnh Hero", type: "image", folder: "ruaxe24h/site", aspectClass: "aspect-[4/3]" },
          { key: "heroImageAlt", label: "Mô tả ảnh (Alt chuẩn SEO)", type: "text" },
        ],
      },
    ],
  },

  "product.system_overview": {
    key: "product.system_overview",
    pageSlug: "/san-pham",
    anchorId: "thiet-bi",
    label: "Tổng quan hệ thống",
    shortDesc: "Trọn bộ 6 nhóm thiết bị đồng bộ cho trạm rửa xe tự phục vụ.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & ghi chú tương thích",
        previewKeys: ["eyebrow", "title", "compatNote"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "compatNote", label: "Ghi chú 1 pha / 3 pha", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "items",
        label: "Danh sách thiết bị hệ thống",
        previewKeys: ["items"],
        fields: [],
        list: {
          overrideKey: "items",
          itemLabel: "nhóm thiết bị",
          titleField: "name",
          subtitleField: "tag",
          minItems: 1,
          maxItems: 9,
          itemFields: [
            { key: "code", label: "Mã số thứ tự", type: "text" },
            { key: "name", label: "Tên nhóm thiết bị", type: "text" },
            { key: "tag", label: "Nhãn kỹ thuật ngắn", type: "text" },
            { key: "desc", label: "Mô tả công dụng", type: "textarea", rows: 3 },
          ],
          newItemTemplate: {
            code: "07",
            icon: "wrench",
            name: "Thiết bị mở rộng mới",
            tag: "Tùy chọn theo điểm",
            desc: `Mô tả ngắn công năng và khả năng đấu nối cùng ${BRAND.paymentPartner}.`,
          },
        },
      },
    ],
  },

  "product.configurator": {
    key: "product.configurator",
    pageSlug: "/san-pham",
    anchorId: "cau-hinh",
    label: "Bảng báo giá cấu hình",
    shortDesc: "Bộ chọn cấu hình & tính giá tự động đồng bộ trực tiếp từ bảng products.",
    manageLink: { label: "Mở quản lý sản phẩm →", href: "/admin/products" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "sheet",
        label: "Đầu phiếu dự toán",
        previewKeys: ["sheetTitle", "sheetSubtitle", "addButtonLabel", "clearButtonLabel"],
        fields: [
          { key: "sheetTitle", label: "Tiêu đề phiếu dự toán", type: "text" },
          { key: "sheetSubtitle", label: "Phụ đề đơn giá", type: "text" },
          { key: "addButtonLabel", label: "Nhãn nút thêm thiết bị", type: "text" },
          { key: "clearButtonLabel", label: "Nhãn nút xóa tất cả", type: "text" },
        ],
      },
      {
        key: "empty_state",
        label: "Trạng thái bảng trống & chân phiếu",
        previewKeys: ["emptyTitle", "totalLabel", "quoteButtonLabel"],
        fields: [
          { key: "emptyTitle", label: "Tiêu đề khi bảng trống", type: "text" },
          { key: "emptyDescription", label: "Mô tả khi bảng trống", type: "textarea", rows: 2 },
          { key: "emptyButtonLabel", label: "Nút thêm thiết bị khi trống", type: "text" },
          { key: "addMoreButtonLabel", label: "Nút thêm thiết bị khác", type: "text" },
          { key: "totalLabel", label: "Nhãn tổng cộng tạm tính", type: "text" },
          { key: "totalNote", label: "Ghi chú dưới tổng giá", type: "text" },
          { key: "shopButtonLabel", label: "Nhãn nút xem Cửa hàng", type: "text" },
          { key: "quoteButtonLabel", label: "Nhãn nút nhận báo giá chi tiết", type: "text" },
        ],
      },
    ],
  },

  "product.accessories": {
    key: "product.accessories",
    pageSlug: "/san-pham",
    anchorId: "phu-kien",
    label: "Phụ kiện & vật tư nổi bật",
    shortDesc: "Hiển thị 3 sản phẩm nổi bật từ bảng products kèm thẻ dẫn sang /cua-hang.",
    manageLink: { label: "Mở quản lý sản phẩm →", href: "/admin/products" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "shop_card",
        label: "Thẻ dẫn sang Cửa hàng",
        previewKeys: ["shopCardTitle", "shopCtaLabel", "shopCtaHref"],
        fields: [
          { key: "shopCardTitle", label: "Tiêu đề thẻ Navy", type: "text" },
          { key: "shopCardDescription", label: "Mô tả thẻ", type: "textarea", rows: 3 },
          { key: "shopCtaLabel", label: "Nhãn nút CTA", type: "text" },
          { key: "shopCtaHref", label: "Đường dẫn", type: "href" },
        ],
      },
    ],
  },

  "product.why_choose": {
    key: "product.why_choose",
    pageSlug: "/san-pham",
    anchorId: "ly-do",
    label: `6 lý do chọn ${BRAND.paymentPartner}`,
    shortDesc: "Khối Navy liệt kê 6 ưu thế khác biệt của bộ điều khiển thanh toán QR.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "reasons",
        label: "Danh sách lý do chọn",
        previewKeys: ["reasons"],
        fields: [],
        list: {
          overrideKey: "reasons",
          itemLabel: "lý do",
          titleField: "title",
          subtitleField: "num",
          minItems: 1,
          maxItems: 8,
          itemFields: [
            { key: "num", label: "Số thứ tự", type: "text" },
            { key: "title", label: "Tiêu đề lý do", type: "text" },
            { key: "desc", label: "Mô tả chi tiết", type: "textarea", rows: 3 },
          ],
          newItemTemplate: {
            num: "07",
            icon: "qr",
            title: `Ưu thế mới của ${BRAND.paymentPartner}`,
            desc: "Mô tả ngắn gọn giá trị mang lại cho chủ điểm rửa xe.",
          },
        },
      },
    ],
  },

  "product.software": {
    key: "product.software",
    pageSlug: "/san-pham",
    anchorId: "phan-mem",
    label: "Phần mềm quản lý từ xa",
    shortDesc: "So sánh trải nghiệm cho khách rửa xe và cho chủ điểm rửa xe.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "sides",
        label: "Các cột lợi ích phần mềm",
        previewKeys: ["sides"],
        fields: [],
        list: {
          overrideKey: "sides",
          itemLabel: "nhóm người dùng",
          titleField: "title",
          subtitleField: "badge",
          minItems: 1,
          maxItems: 4,
          itemFields: [
            { key: "badge", label: "Nhãn phụ", type: "text" },
            { key: "title", label: "Tiêu đề cột", type: "text" },
            { key: "points", label: "Danh sách gạch đầu dòng (mỗi dòng 1 ý)", type: "string_list", rows: 5 },
          ],
          newItemTemplate: {
            key: "custom",
            icon: "dashboard",
            badge: "Quản trị vận hành",
            title: "Nhóm người dùng mới",
            points: ["Tính năng nổi bật thứ nhất.", "Tính năng nổi bật thứ hai."],
          },
        },
      },
    ],
  },

  "product.payment_terms": {
    key: "product.payment_terms",
    pageSlug: "/san-pham",
    anchorId: "thanh-toan",
    label: "Phương án thanh toán",
    shortDesc: "2 phương án đặt cọc 30%/70% và thanh toán trước 100% có ưu đãi.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "plan1",
        label: "Phương án 1 (Cọc 30% / 70%)",
        previewKeys: ["plan1Badge", "plan1Title", "plan1Bullets"],
        fields: [
          { key: "plan1Badge", label: "Nhãn phương án 1", type: "text" },
          { key: "plan1Title", label: "Tiêu đề phương án 1", type: "textarea", rows: 2 },
          { key: "plan1Bullets", label: "Các dòng quyền lợi (mỗi dòng 1 ý)", type: "string_list", rows: 4 },
        ],
      },
      {
        key: "plan2",
        label: "Phương án 2 (Thanh toán 100%)",
        previewKeys: ["plan2Badge", "plan2Title", "plan2PromoText"],
        fields: [
          { key: "plan2Badge", label: "Nhãn phương án 2", type: "text" },
          { key: "plan2Title", label: "Tiêu đề phương án 2", type: "text" },
          { key: "plan2PromoText", label: "Nội dung ưu đãi", type: "textarea", rows: 3 },
          { key: "plan2Bullets", label: "Gạch đầu dòng bổ sung (tùy chọn)", type: "string_list", rows: 3 },
          { key: "plan2Footnote", label: "Chú thích nhỏ cuối thẻ", type: "textarea", rows: 2 },
        ],
      },
    ],
  },

  "product.faq": {
    key: "product.faq",
    pageSlug: "/san-pham",
    anchorId: "hoi-dap-san-pham",
    label: "Câu hỏi thường gặp",
    shortDesc: "Accordion hỏi đáp Sản phẩm (danh sách câu hỏi lấy từ bảng faqs, scope: product).",
    manageLink: { label: "Mở quản lý câu hỏi FAQ →", href: "/admin/content" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description", "emptyText"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
          { key: "emptyText", label: "Thông báo khi chưa có câu hỏi", type: "text" },
        ],
      },
    ],
  },

  /* ───────────── /cua-hang (6 khối) ───────────── */
  "shop.hero": {
    key: "shop.hero",
    pageSlug: "/cua-hang",
    anchorId: "hero-cua-hang",
    label: "Đầu trang & Tìm kiếm",
    shortDesc: "Banner Cửa hàng chính hãng kèm 3 điểm cam kết, ô tìm kiếm nhanh thiết bị và lọc danh mục.",
    groups: [
      {
        key: "eyebrow",
        label: "Nhãn thương hiệu",
        previewKeys: ["eyebrow"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ đầu trang", type: "text" },
        ],
      },
      {
        key: "title",
        label: "Tiêu đề chính (H1)",
        previewKeys: ["title"],
        fields: [
          { key: "title", label: "Tiêu đề chính", type: "textarea", rows: 2 },
        ],
      },
      {
        key: "highlights",
        label: "Điểm cam kết nổi bật",
        previewKeys: ["highlights"],
        fields: [],
        list: {
          overrideKey: "highlights",
          itemLabel: "cam kết",
          titleField: "text",
          minItems: 1,
          maxItems: 6,
          itemFields: [
            { key: "text", label: "Nội dung cam kết", type: "text" },
          ],
          newItemTemplate: { icon: "verified", text: "Cam kết chính hãng từ EZ Wash" },
        },
      },
      {
        key: "search",
        label: "Ô tìm kiếm & Nút tìm",
        previewKeys: ["searchPlaceholder", "searchButtonLabel", "quickHintLabel"],
        fields: [
          { key: "searchPlaceholder", label: "Gợi ý trong ô tìm kiếm", type: "text" },
          { key: "searchButtonLabel", label: "Nhãn nút tìm kiếm", type: "text" },
          { key: "quickHintLabel", label: "Nhãn gợi ý nhanh", type: "text" },
        ],
      },
    ],
  },

  "shop.categories": {
    key: "shop.categories",
    pageSlug: "/cua-hang",
    anchorId: "nhom-san-pham",
    label: "6 nhóm thiết bị",
    shortDesc: "Lưới 6 nhóm thiết bị và phụ kiện (giữ nguyên bộ lọc danh mục & số lượng sản phẩm từ DB).",
    manageLink: { label: "Mở quản lý sản phẩm →", href: "/admin/products" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "labels",
        label: "Nhãn nút xem nhóm & đặt lại",
        previewKeys: ["viewAllPrefix", "viewGroupLabel", "activeFilterLabel"],
        fields: [
          { key: "viewAllPrefix", label: "Nhãn nút xem tất cả", type: "text" },
          { key: "viewGroupLabel", label: "Nhãn nút xem nhóm", type: "text" },
          { key: "activeFilterLabel", label: "Nhãn khi đang lọc", type: "text" },
        ],
      },
    ],
  },

  "shop.new_arrivals": {
    key: "shop.new_arrivals",
    pageSlug: "/cua-hang",
    anchorId: "san-pham-moi",
    label: "Sản phẩm mới cập nhật",
    shortDesc: "Hiển thị tối đa 4 sản phẩm mới từ bảng products (tự ẩn ngoài web nếu chưa có sản phẩm mới).",
    manageLink: { label: "Mở quản lý sản phẩm →", href: "/admin/products" },
    groups: [
      {
        key: "header",
        label: "Nhãn & tiêu đề khối",
        previewKeys: ["eyebrow", "title"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
        ],
      },
      {
        key: "buttons",
        label: "Nhãn nút & badge sản phẩm",
        previewKeys: ["badgeLabel", "detailButtonLabel", "orderButtonLabel", "quoteButtonLabel"],
        fields: [
          { key: "badgeLabel", label: "Nhãn góc ảnh sản phẩm", type: "text" },
          { key: "detailButtonLabel", label: "Nhãn nút xem chi tiết", type: "text" },
          { key: "orderButtonLabel", label: "Nhãn nút đặt mua (có giá)", type: "text" },
          { key: "quoteButtonLabel", label: "Nhãn nút báo giá (liên hệ)", type: "text" },
        ],
      },
    ],
  },

  "shop.order_steps": {
    key: "shop.order_steps",
    pageSlug: "/cua-hang",
    anchorId: "quy-trinh-dat-hang",
    label: "Quy trình đặt hàng",
    shortDesc: "Các bước đặt mua, xác nhận cọc 30% và giao lắp đặt toàn quốc trong 3–5 ngày.",
    groups: [
      {
        key: "header",
        label: "Nhãn & tiêu đề khối",
        previewKeys: ["eyebrow", "title"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
        ],
      },
      {
        key: "steps",
        label: "Danh sách bước đặt hàng",
        previewKeys: ["steps"],
        fields: [],
        list: {
          overrideKey: "steps",
          itemLabel: "bước",
          titleField: "title",
          subtitleField: "step",
          minItems: 1,
          maxItems: 6,
          itemFields: [
            { key: "step", label: "Nhãn bước", type: "text" },
            { key: "title", label: "Tiêu đề bước", type: "text" },
            { key: "desc", label: "Mô tả chi tiết", type: "textarea", rows: 3 },
          ],
          newItemTemplate: {
            step: "Bước 04",
            icon: "truck",
            title: "Hỗ trợ & bảo hành 24/7",
            desc: "Đồng hành kỹ thuật xuyên suốt quá trình vận hành trạm rửa xe.",
          },
        },
      },
    ],
  },

  "shop.catalog": {
    key: "shop.catalog",
    pageSlug: "/cua-hang",
    anchorId: "danh-muc-san-pham",
    label: "Danh mục & Bộ lọc sản phẩm",
    shortDesc: "Danh sách toàn bộ thiết bị kèm lọc danh mục, lọc mức giá, tìm kiếm và sắp xếp.",
    manageLink: { label: "Mở quản lý sản phẩm →", href: "/admin/products" },
    groups: [
      {
        key: "header",
        label: "Tiêu đề danh mục",
        previewKeys: ["title", "allTabLabel"],
        fields: [
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "allTabLabel", label: "Nhãn tab tất cả", type: "text" },
        ],
      },
      {
        key: "search",
        label: "Ô tìm kiếm & trạng thái trống",
        previewKeys: ["searchPlaceholder", "emptyTitle", "resetLabel"],
        fields: [
          { key: "searchPlaceholder", label: "Gợi ý trong ô lọc", type: "text" },
          { key: "emptyTitle", label: "Tiêu đề khi không tìm thấy", type: "text" },
          { key: "emptyDescription", label: "Mô tả gợi ý tìm kiếm lại", type: "textarea", rows: 2 },
          { key: "resetLabel", label: "Nhãn nút đặt lại bộ lọc", type: "text" },
        ],
      },
    ],
  },

  "shop.faq": {
    key: "shop.faq",
    pageSlug: "/cua-hang",
    anchorId: "hoi-dap-cua-hang",
    label: "Hỏi đáp mua hàng",
    shortDesc: "Accordion hỏi đáp Cửa hàng (dữ liệu câu hỏi lấy từ bảng faqs, scope: shop).",
    manageLink: { label: "Mở quản lý câu hỏi FAQ →", href: "/admin/content" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description", "emptyText"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
          { key: "emptyText", label: "Thông báo khi chưa có câu hỏi", type: "text" },
        ],
      },
    ],
  },

  /* ───────────── /bai-viet (4 khối) ───────────── */
  "blog.hero": {
    key: "blog.hero",
    pageSlug: "/bai-viet",
    anchorId: "hero-bai-viet",
    label: "Đầu trang & Bài nổi bật",
    shortDesc: "Hero trang Bài viết kèm thống kê bài viết/chủ đề và thẻ bài viết nổi bật.",
    manageLink: { label: "Mở quản lý bài viết →", href: "/admin/posts" },
    groups: [
      {
        key: "eyebrow",
        label: "Nhãn đầu trang",
        previewKeys: ["eyebrow"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
        ],
      },
      {
        key: "title",
        label: "Tiêu đề chính (H1)",
        previewKeys: ["title"],
        fields: [
          { key: "title", label: "Tiêu đề chính", type: "textarea", rows: 2 },
        ],
      },
      {
        key: "description",
        label: "Mô tả ngắn",
        previewKeys: ["description"],
        fields: [
          { key: "description", label: "Mô tả đầu trang", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "stats",
        label: "Nhãn 2 ô thống kê",
        previewKeys: ["statPostsLabel", "statTopicsLabel"],
        fields: [
          { key: "statPostsLabel", label: "Nhãn ô số bài viết", type: "text" },
          { key: "statTopicsLabel", label: "Nhãn ô số chủ đề", type: "text" },
        ],
      },
      {
        key: "featured",
        label: "Nhãn & nút bài viết nổi bật",
        previewKeys: ["featuredBadge", "featuredCtaLabel"],
        fields: [
          { key: "featuredBadge", label: "Nhãn nổi bật", type: "text" },
          { key: "featuredCtaLabel", label: "Nhãn nút đọc bài", type: "text" },
        ],
      },
      {
        key: "featured_image",
        label: "Ảnh bìa bài viết nổi bật",
        previewKeys: ["featuredImage", "featuredImageAlt"],
        fields: [
          {
            key: "featuredImage",
            label: "Ảnh thay thế (tùy chọn)",
            type: "image",
            folder: "ruaxe24h/studio",
            aspectClass: "aspect-[16/9]",
            hint: "Để trống để dùng ảnh bìa gốc của bài viết nổi bật từ DB.",
          },
          { key: "featuredImageAlt", label: "Mô tả ảnh (Alt chuẩn SEO)", type: "text" },
        ],
      },
    ],
  },

  "blog.topics": {
    key: "blog.topics",
    pageSlug: "/bai-viet",
    anchorId: "chu-de",
    label: "Chủ đề kiến thức",
    shortDesc: "Lưới 8 chủ đề kiến thức (dữ liệu số lượng bài viết tính tự động từ DB).",
    manageLink: { label: "Mở quản lý bài viết →", href: "/admin/posts" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & nút đặt lại",
        previewKeys: ["eyebrow", "title", "resetButtonLabel", "countSuffix"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "resetButtonLabel", label: "Nhãn nút xem tất cả", type: "text" },
          { key: "countSuffix", label: "Đơn vị đếm bài viết", type: "text" },
        ],
      },
    ],
  },

  "blog.roadmap": {
    key: "blog.roadmap",
    pageSlug: "/bai-viet",
    anchorId: "lo-trinh-doc",
    label: "Lộ trình đọc 4 bước",
    shortDesc: "4 bài viết nền tảng cho người mới tìm hiểu (tự ẩn ngoài web nếu chưa gắn roadmap_step).",
    manageLink: { label: "Mở quản lý bài viết →", href: "/admin/posts" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description", "readStepPrefix"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
          { key: "readStepPrefix", label: "Tiền tố nút đọc bước", type: "text" },
        ],
      },
    ],
  },

  "blog.post_grid": {
    key: "blog.post_grid",
    pageSlug: "/bai-viet",
    anchorId: "danh-sach-bai-viet",
    label: "Danh sách bài viết",
    shortDesc: "Lưới bài viết kèm thanh lọc ?topic= đồng bộ với URL (dữ liệu lấy từ bảng posts).",
    manageLink: { label: "Mở quản lý bài viết →", href: "/admin/posts" },
    groups: [
      {
        key: "header",
        label: "Nhãn & tiêu đề khối",
        previewKeys: ["eyebrow", "title", "allTabLabel"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ (khi xem tất cả)", type: "text" },
          { key: "title", label: "Tiêu đề khối (khi xem tất cả)", type: "textarea", rows: 2 },
          { key: "allTabLabel", label: "Nhãn tab xem tất cả", type: "text" },
        ],
      },
      {
        key: "labels",
        label: "Nhãn nút đọc & thông báo trống",
        previewKeys: ["readMoreLabel", "emptyText", "viewAllButtonLabel"],
        fields: [
          { key: "readMoreLabel", label: "Nhãn nút đọc bài", type: "text" },
          { key: "emptyText", label: "Câu thông báo khi không có bài", type: "text" },
          { key: "viewAllButtonLabel", label: "Nhãn nút xem toàn bộ bài viết", type: "text" },
        ],
      },
    ],
  },

  /* ───────────── /danh-gia (6 khối) ───────────── */
  "reviews.hero": {
    key: "reviews.hero",
    pageSlug: "/danh-gia",
    anchorId: "hero-danh-gia",
    label: "Đầu trang & Điểm Google",
    shortDesc: "Banner Đánh giá kèm thẻ điểm trung bình Google Maps và thanh neo điều hướng.",
    groups: [
      {
        key: "eyebrow",
        label: "Nhãn đầu trang",
        previewKeys: ["eyebrow"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
        ],
      },
      {
        key: "title",
        label: "Tiêu đề chính (H1)",
        previewKeys: ["title"],
        fields: [
          { key: "title", label: "Tiêu đề chính", type: "textarea", rows: 2 },
        ],
      },
      {
        key: "description",
        label: "Mô tả ngắn",
        previewKeys: ["description"],
        fields: [
          { key: "description", label: "Mô tả đầu trang", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "rating_card",
        label: "Thẻ điểm Google Maps",
        previewKeys: ["ratingBoxLabel", "mapsButtonLabel", "mapsButtonHref"],
        fields: [
          { key: "ratingBoxLabel", label: "Tiêu đề thẻ điểm", type: "text" },
          { key: "mapsButtonLabel", label: "Nhãn nút Google Maps", type: "text" },
          { key: "mapsButtonHref", label: "Đường dẫn Google Maps", type: "href" },
        ],
      },
      {
        key: "anchors",
        label: "Thanh neo điều hướng nhanh",
        previewKeys: ["anchors"],
        fields: [],
        list: {
          overrideKey: "anchors",
          itemLabel: "liên kết neo",
          titleField: "label",
          subtitleField: "href",
          minItems: 1,
          maxItems: 6,
          itemFields: [
            { key: "label", label: "Nhãn nút", type: "text" },
            { key: "href", label: "Đường dẫn neo (#...)", type: "href" },
          ],
          newItemTemplate: { label: "Mục mới", href: "#diem-tieu-bieu", icon: "star" },
        },
      },
    ],
  },

  "reviews.featured_stations": {
    key: "reviews.featured_stations",
    pageSlug: "/danh-gia",
    anchorId: "diem-tieu-bieu",
    label: "Điểm rửa xe tiêu biểu",
    shortDesc: "4 điểm rửa xe đã bàn giao lấy trực tiếp từ bảng stations.",
    manageLink: { label: "Mở quản lý điểm rửa xe →", href: "/admin/content" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "labels",
        label: "Nhãn liên kết & trạng thái trống",
        previewKeys: ["mapLinkLabel", "emptyText"],
        fields: [
          { key: "mapLinkLabel", label: "Nhãn nút bản đồ", type: "text" },
          { key: "emptyText", label: "Thông báo khi chưa có điểm", type: "text" },
        ],
      },
    ],
  },

  "reviews.social_channels": {
    key: "reviews.social_channels",
    pageSlug: "/danh-gia",
    anchorId: "kenh-ket-noi",
    label: "Kênh kết nối MXH",
    shortDesc: "Hiển thị Facebook, TikTok, YouTube, Zalo từ cài đặt (tự ẩn ngoài web nếu chưa cấu hình link).",
    manageLink: { label: "Mở cài đặt link MXH →", href: "/admin/settings" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & nhãn nút",
        previewKeys: ["eyebrow", "title", "openChannelLabel"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "openChannelLabel", label: "Nhãn nút mở kênh", type: "text" },
        ],
      },
      {
        key: "descriptions",
        label: "Mô tả từng kênh MXH",
        previewKeys: ["facebookDesc", "tiktokDesc", "youtubeDesc", "zaloDesc"],
        fields: [
          { key: "facebookDesc", label: "Mô tả kênh Facebook", type: "textarea", rows: 2 },
          { key: "tiktokDesc", label: "Mô tả kênh TikTok", type: "textarea", rows: 2 },
          { key: "youtubeDesc", label: "Mô tả kênh YouTube", type: "textarea", rows: 2 },
          { key: "zaloDesc", label: "Mô tả kênh Zalo", type: "textarea", rows: 2 },
        ],
      },
    ],
  },

  "reviews.list": {
    key: "reviews.list",
    pageSlug: "/danh-gia",
    anchorId: "tat-ca-danh-gia",
    label: "Tất cả đánh giá",
    shortDesc: "Danh sách nhận xét thực tế từ chủ điểm rửa xe (lấy từ bảng reviews).",
    manageLink: { label: "Mở quản lý đánh giá →", href: "/admin/content" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & trạng thái trống",
        previewKeys: ["eyebrow", "title", "emptyText", "defaultRoleLabel"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "emptyText", label: "Thông báo khi chưa có đánh giá", type: "text" },
          { key: "defaultRoleLabel", label: "Vai trò mặc định dưới tên khách", type: "text" },
        ],
      },
    ],
  },

  "reviews.videos": {
    key: "reviews.videos",
    pageSlug: "/danh-gia",
    anchorId: "video-thuc-te",
    label: "Video vận hành thực tế",
    shortDesc: "Lưới video YouTube từ bảng videos (tự ẩn ngoài web khi chưa có video hợp lệ).",
    manageLink: { label: "Mở quản lý video →", href: "/admin/content" },
    groups: [
      {
        key: "header",
        label: "Nhãn & tiêu đề khối",
        previewKeys: ["eyebrow", "title"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
        ],
      },
    ],
  },

  "reviews.google_maps": {
    key: "reviews.google_maps",
    pageSlug: "/danh-gia",
    anchorId: "google-maps",
    label: "Banner Google Maps & Đặt lịch",
    shortDesc: "Khối kêu gọi ghé thăm văn phòng, mở Google Maps hoặc đặt lịch tư vấn miễn phí.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "cta",
        label: "Các nút hành động & hotline",
        previewKeys: ["mapsButtonLabel", "consultButtonLabel", "consultButtonHref"],
        fields: [
          { key: "mapsButtonLabel", label: "Nhãn nút Google Maps", type: "text" },
          { key: "mapsButtonHref", label: "Đường dẫn Google Maps", type: "href" },
          { key: "consultButtonLabel", label: "Nhãn nút đặt lịch tư vấn", type: "text" },
          { key: "consultButtonHref", label: "Đường dẫn nút đặt lịch", type: "href" },
          { key: "hotlineLabelPrefix", label: "Tiền tố dòng Hotline", type: "text" },
        ],
      },
    ],
  },

  /* ───────────── /lien-he (5 khối) ───────────── */
  "contact.info_cards": {
    key: "contact.info_cards",
    pageSlug: "/lien-he",
    anchorId: "thong-tin-lien-he",
    label: "Đầu trang & 4 thẻ liên hệ",
    shortDesc: "Hero Liên hệ kèm 4 thẻ NAP (Hotline/Zalo, Email, Địa chỉ, Giờ làm việc lấy từ site_settings).",
    manageLink: { label: "Mở cài đặt thông tin NAP →", href: "/admin/settings" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề chính (H1)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả đầu trang", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "card_titles",
        label: "Tiêu đề 4 thẻ liên hệ",
        previewKeys: ["phoneCardTitle", "emailCardTitle", "addressCardTitle", "hoursCardTitle"],
        fields: [
          { key: "phoneCardTitle", label: "Tiêu đề thẻ điện thoại", type: "text" },
          { key: "emailCardTitle", label: "Tiêu đề thẻ email", type: "text" },
          { key: "addressCardTitle", label: "Tiêu đề thẻ địa chỉ", type: "text" },
          { key: "hoursCardTitle", label: "Tiêu đề thẻ giờ làm việc", type: "text" },
        ],
      },
      {
        key: "captions",
        label: "Chú thích dưới Hotline & Email",
        previewKeys: ["phoneCaption", "emailCaption"],
        fields: [
          { key: "phoneCaption", label: "Chú thích thẻ điện thoại", type: "text" },
          { key: "emailCaption", label: "Chú thích thẻ email", type: "text" },
        ],
      },
    ],
  },

  "contact.departments": {
    key: "contact.departments",
    pageSlug: "/lien-he",
    anchorId: "bo-phan-ho-tro",
    label: "4 bộ phận hỗ trợ",
    shortDesc: "Danh sách 4 bộ phận tiếp nhận yêu cầu (dữ liệu từ site_settings).",
    manageLink: { label: "Mở cài đặt bộ phận hỗ trợ →", href: "/admin/settings" },
    groups: [
      {
        key: "header",
        label: "Nhãn & tiêu đề khối",
        previewKeys: ["eyebrow", "title"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
        ],
      },
    ],
  },

  "contact.regional_reps": {
    key: "contact.regional_reps",
    pageSlug: "/lien-he",
    anchorId: "dai-dien-khu-vuc",
    label: "Đại diện khu vực",
    shortDesc: "3 đại diện phụ trách khu vực toàn quốc kèm nút gọi & nhắn Zalo.",
    manageLink: { label: "Mở cài đặt đại diện khu vực →", href: "/admin/settings" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
        ],
      },
      {
        key: "buttons",
        label: "Nhãn hotline & nút Gọi / Zalo",
        previewKeys: ["hotlineLabelPrefix", "callButtonLabel", "zaloButtonLabel"],
        fields: [
          { key: "hotlineLabelPrefix", label: "Tiền tố dòng Hotline", type: "text" },
          { key: "callButtonLabel", label: "Nhãn nút gọi", type: "text" },
          { key: "zaloButtonLabel", label: "Nhãn nút Zalo", type: "text" },
        ],
      },
    ],
  },

  "contact.office_map": {
    key: "contact.office_map",
    pageSlug: "/lien-he",
    anchorId: "ban-do-van-phong",
    label: "Bản đồ văn phòng",
    shortDesc: "Thông tin pháp nhân, MST và bản đồ Google Maps trụ sở chính thức.",
    manageLink: { label: "Mở cài đặt địa chỉ & Maps →", href: "/admin/settings" },
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & nút chỉ đường",
        previewKeys: ["eyebrow", "title", "directionsLabel", "directionsHref"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "taxIdPrefix", label: "Tiền tố Mã số thuế", type: "text" },
          { key: "addressLabel", label: "Nhãn địa chỉ trụ sở", type: "text" },
          { key: "directionsLabel", label: "Nhãn nút mở chỉ đường", type: "text" },
          { key: "directionsHref", label: "Đường dẫn Google Maps", type: "href" },
        ],
      },
    ],
  },

  "contact.lead_form": {
    key: "contact.lead_form",
    pageSlug: "/lien-he",
    anchorId: "form-lien-he",
    label: "Biểu mẫu liên hệ trực tuyến",
    shortDesc: "Nhúng LeadForm gốc (giữ nguyên danh sách bộ phận, Supabase + Telegram/Resend).",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả form",
        previewKeys: ["eyebrow", "title", "description", "hotlineCardLabel"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn", type: "textarea", rows: 3 },
          { key: "hotlineCardLabel", label: "Nhãn khung Hotline bên trái", type: "text" },
        ],
      },
      {
        key: "form_cta",
        label: "Nhãn nút gửi biểu mẫu",
        previewKeys: ["submitLabel"],
        fields: [
          { key: "submitLabel", label: "Nhãn nút gửi", type: "text" },
        ],
      },
    ],
  },

  /* ───────────── /chinh-sach-bao-hanh (3 khối) ───────────── */
  "policy_warranty.header": {
    key: "policy_warranty.header",
    pageSlug: "/chinh-sach-bao-hanh",
    anchorId: "dau-trang-bao-hanh",
    label: "Tiêu đề chính sách bảo hành",
    shortDesc: "Breadcrumb và khung tiêu đề Deep Navy của trang Chính sách bảo hành.",
    groups: [
      {
        key: "header",
        label: "Breadcrumb, nhãn, tiêu đề & mô tả",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "breadcrumbHome", label: "Nhãn breadcrumb Trang chủ", type: "text" },
          { key: "breadcrumbCurrent", label: "Nhãn breadcrumb hiện tại", type: "text" },
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề chính (H1)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn dưới tiêu đề", type: "textarea", rows: 3 },
        ],
      },
    ],
  },

  "policy_warranty.terms": {
    key: "policy_warranty.terms",
    pageSlug: "/chinh-sach-bao-hanh",
    anchorId: "dieu-khoan-bao-hanh",
    label: "Điều khoản bảo hành",
    shortDesc: "Chỉnh sửa toàn bộ tiêu đề và nội dung chi tiết từng mục điều khoản bảo hành, giao hàng và thanh toán.",
    groups: [
      {
        key: "clauses",
        label: "Danh sách điều khoản bảo hành",
        previewKeys: ["clauses"],
        fields: [],
        list: {
          overrideKey: "clauses",
          itemLabel: "điều khoản",
          titleField: "title",
          minItems: 1,
          maxItems: 12,
          itemFields: [
            { key: "title", label: "Tiêu đề điều khoản", type: "text" },
            { key: "body", label: "Nội dung chi tiết", type: "textarea", rows: 5 },
          ],
          newItemTemplate: {
            title: "Điều khoản bổ sung mới",
            body: "Nhập nội dung quy định chi tiết rõ ràng cho khách hàng.",
          },
        },
      },
    ],
  },

  "policy_warranty.footer": {
    key: "policy_warranty.footer",
    pageSlug: "/chinh-sach-bao-hanh",
    anchorId: "lien-he-bao-hanh",
    label: "Đầu mối bảo hành",
    shortDesc: "Khung thông tin liên hệ trung tâm bảo hành (tên pháp nhân, MST, Hotline, Email từ DB).",
    manageLink: { label: "Mở cài đặt thông tin NAP →", href: "/admin/settings" },
    groups: [
      {
        key: "footer",
        label: "Tiêu đề, nhãn hotline & ghi chú",
        previewKeys: ["footerTitle", "hotlineLabel", "supportNote"],
        fields: [
          { key: "footerTitle", label: "Tiêu đề khung", type: "text" },
          { key: "hotlineLabel", label: "Nhãn dòng Hotline", type: "text" },
          { key: "supportNote", label: "Ghi chú thêm (tùy chọn)", type: "textarea", rows: 3 },
        ],
      },
    ],
  },

  /* ───────────── /chinh-sach-bao-mat (3 khối) ───────────── */
  "policy_privacy.header": {
    key: "policy_privacy.header",
    pageSlug: "/chinh-sach-bao-mat",
    anchorId: "dau-trang-bao-mat",
    label: "Tiêu đề chính sách bảo mật",
    shortDesc: "Breadcrumb và khung tiêu đề Deep Navy của trang Chính sách bảo mật.",
    groups: [
      {
        key: "header",
        label: "Breadcrumb, nhãn, tiêu đề & mô tả",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "breadcrumbHome", label: "Nhãn breadcrumb Trang chủ", type: "text" },
          { key: "breadcrumbCurrent", label: "Nhãn breadcrumb hiện tại", type: "text" },
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text" },
          { key: "title", label: "Tiêu đề chính (H1)", type: "textarea", rows: 2 },
          { key: "description", label: "Mô tả ngắn dưới tiêu đề", type: "textarea", rows: 3 },
        ],
      },
    ],
  },

  "policy_privacy.terms": {
    key: "policy_privacy.terms",
    pageSlug: "/chinh-sach-bao-mat",
    anchorId: "dieu-khoan-bao-mat",
    label: "Điều khoản bảo mật",
    shortDesc: "Chỉnh sửa toàn bộ tiêu đề và nội dung chi tiết từng mục bảo vệ dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP).",
    groups: [
      {
        key: "clauses",
        label: "Danh sách điều khoản bảo mật",
        previewKeys: ["clauses"],
        fields: [],
        list: {
          overrideKey: "clauses",
          itemLabel: "điều khoản",
          titleField: "title",
          minItems: 1,
          maxItems: 12,
          itemFields: [
            { key: "title", label: "Tiêu đề điều khoản", type: "text" },
            { key: "body", label: "Nội dung chi tiết", type: "textarea", rows: 5 },
          ],
          newItemTemplate: {
            title: "Điều khoản bảo mật bổ sung",
            body: "Nhập nội dung cam kết bảo mật dữ liệu cá nhân chi tiết.",
          },
        },
      },
    ],
  },

  "policy_privacy.footer": {
    key: "policy_privacy.footer",
    pageSlug: "/chinh-sach-bao-mat",
    anchorId: "lien-he-bao-mat",
    label: "Đầu mối dữ liệu cá nhân",
    shortDesc: "Khung thông tin đầu mối tiếp nhận yêu cầu về dữ liệu cá nhân (NAP từ DB).",
    manageLink: { label: "Mở cài đặt thông tin NAP →", href: "/admin/settings" },
    groups: [
      {
        key: "footer",
        label: "Tiêu đề, nhãn hotline & ghi chú",
        previewKeys: ["footerTitle", "hotlineLabel", "supportNote"],
        fields: [
          { key: "footerTitle", label: "Tiêu đề khung", type: "text" },
          { key: "hotlineLabel", label: "Nhãn dòng Hotline", type: "text" },
          { key: "supportNote", label: "Ghi chú thêm (tùy chọn)", type: "textarea", rows: 3 },
        ],
      },
    ],
  },
};
