import type { MouseEvent } from "react";
import type {
  FaqItem,
  PageSectionsMap,
  Product,
  SiteSettings,
  Station,
} from "@/types/database";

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

export const SYSTEM_SECTION_KEYS = [
  ...HOME_SYSTEM_SECTION_KEYS,
  ...PRODUCT_SYSTEM_SECTION_KEYS,
] as const;

export type SystemSectionKey = (typeof SYSTEM_SECTION_KEYS)[number];
export type SystemSectionOverrides = Record<string, string>;

export interface StudioSystemData {
  settings: SiteSettings;
  homeSections?: PageSectionsMap;
  stations?: readonly Station[];
  products?: readonly Product[];
  homeFaqs?: readonly FaqItem[];
  productFaqs?: readonly FaqItem[];
}

export interface SystemFieldDef {
  key: string;
  label: string;
  type: "text" | "textarea" | "href" | "image";
  placeholder?: string;
  hint?: string;
  aspectClass?: string;
  folder?: string;
}

export interface SystemSectionGroupDef {
  key: string;
  label: string;
  previewKeys: string[];
  fields: SystemFieldDef[];
}

export interface SystemSectionMeta {
  key: SystemSectionKey;
  pageSlug: "/" | "/san-pham";
  anchorId: string;
  label: string;
  shortDesc: string;
  groups: SystemSectionGroupDef[];
}

/** Đọc giá trị ghi đè từ `overrides`, rỗng thì giữ nguyên 100% nội dung gốc. */
export function pickOverride(
  overrides: Record<string, string> | undefined,
  key: string,
  fallback: string,
): string {
  const raw = overrides?.[key];
  if (typeof raw === "string" && raw.trim().length > 0) {
    return raw.trim();
  }
  return fallback;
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
  const active = activeField === groupKey;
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
  "home.hero": {
    key: "home.hero",
    pageSlug: "/",
    anchorId: "hero",
    label: "Trang bìa (Hero)",
    shortDesc: "Khối mở đầu giao diện thật của Trang chủ với tiêu đề, 3 chỉ số, 2 nút CTA và ảnh bìa.",
    groups: [
      {
        key: "badge",
        label: "Nhãn thương hiệu",
        previewKeys: ["badge"],
        fields: [
          { key: "badge", label: "Nhãn eyebrow trên cùng", type: "text", placeholder: "EZ WASH × BLINKPAY" },
        ],
      },
      {
        key: "title",
        label: "Tiêu đề chính (H1)",
        previewKeys: ["title", "highlightTitle"],
        fields: [
          { key: "title", label: "Dòng tiêu đề trắng", type: "textarea", placeholder: "HỆ THỐNG QUẢN LÝ RỬA XE TỰ PHỤC VỤ" },
          { key: "highlightTitle", label: "Dòng nhấn màu cam (#F27121)", type: "textarea", placeholder: "VẬN HÀNH ĐỘC LẬP THEO DÕI TỪ XA" },
        ],
      },
      {
        key: "subtitle",
        label: "Mô tả ngắn",
        previewKeys: ["subtitle"],
        fields: [
          { key: "subtitle", label: "Đoạn mô tả dưới H1", type: "textarea", placeholder: "Khách tự quét mã QR, máy tự vận hành..." },
        ],
      },
      {
        key: "primary_cta",
        label: "Nút hành động chính",
        previewKeys: ["primaryCtaLabel", "primaryCtaHref"],
        fields: [
          { key: "primaryCtaLabel", label: "Nhãn nút chính (Cam CTA)", type: "text", placeholder: "Tính chi phí cho điểm rửa xe của tôi" },
          { key: "primaryCtaHref", label: "Đường dẫn nút chính", type: "href", placeholder: "#tu-van" },
        ],
      },
      {
        key: "secondary_cta",
        label: "Nút hành động phụ",
        previewKeys: ["secondaryCtaLabel", "secondaryCtaHref"],
        fields: [
          { key: "secondaryCtaLabel", label: "Nhãn nút phụ", type: "text", placeholder: "Gọi 0818.050.721" },
          { key: "secondaryCtaHref", label: "Đường dẫn nút phụ", type: "href", placeholder: "tel:0818050721" },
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
            hint: "Để trống sẽ dùng ảnh Hero hiện tại của website.",
          },
          { key: "heroImageAlt", label: "Mô tả ảnh (Alt chuẩn SEO)", type: "text", placeholder: "Mô phỏng khoang rửa xe tự phục vụ..." },
        ],
      },
    ],
  },

  "home.models": {
    key: "home.models",
    pageSlug: "/",
    anchorId: "mo-hinh",
    label: "Mô hình vận hành",
    shortDesc: "2 thẻ quy mô 1–5 máy và chuỗi nhiều điểm rửa xe.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Mô hình vận hành linh hoạt" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "PHÙ HỢP MỌI QUY MÔ ĐIỂM RỬA XE" },
          { key: "description", label: "Mô tả ngắn", type: "textarea", placeholder: "Dù bắt đầu từ một máy rửa xe..." },
        ],
      },
      {
        key: "single_card",
        label: "Thẻ 1: Một hoặc vài máy",
        previewKeys: ["singleTitle", "singleBadge"],
        fields: [
          { key: "singleBadge", label: "Nhãn quy mô", type: "text", placeholder: "Quy mô 1 – 5 máy" },
          { key: "singleTitle", label: "Tiêu đề thẻ", type: "text", placeholder: "Một hoặc vài máy rửa xe" },
          { key: "singleDescription", label: "Mô tả thẻ", type: "textarea", placeholder: "Phù hợp chủ mặt bằng muốn mở điểm..." },
          { key: "singleCtaLabel", label: "Nhãn nút liên kết", type: "text", placeholder: "Tư vấn cho điểm rửa xe nhỏ" },
          { key: "singleCtaHref", label: "Đường dẫn liên kết", type: "href", placeholder: "#tu-van" },
          { key: "singleImage", label: "Ảnh thẻ 1", type: "image", folder: "ruaxe24h/models", aspectClass: "aspect-[16/10]" },
          { key: "singleImageAlt", label: "Mô tả ảnh (Alt SEO)", type: "text", placeholder: "Một hoặc vài máy rửa xe" },
        ],
      },
      {
        key: "chain_card",
        label: "Thẻ 2: Chuỗi nhiều điểm",
        previewKeys: ["chainTitle", "chainBadge"],
        fields: [
          { key: "chainBadge", label: "Nhãn quy mô", type: "text", placeholder: "Quy mô nhiều chi nhánh" },
          { key: "chainTitle", label: "Tiêu đề thẻ", type: "text", placeholder: "Chuỗi nhiều điểm rửa xe" },
          { key: "chainDescription", label: "Mô tả thẻ", type: "textarea", placeholder: "Quản lý đồng bộ hàng chục điểm..." },
          { key: "chainCtaLabel", label: "Nhãn nút liên kết", type: "text", placeholder: "Tư vấn giải pháp chuỗi điểm" },
          { key: "chainCtaHref", label: "Đường dẫn liên kết", type: "href", placeholder: "#tu-van" },
          { key: "chainImage", label: "Ảnh thẻ 2", type: "image", folder: "ruaxe24h/models", aspectClass: "aspect-[16/10]" },
          { key: "chainImageAlt", label: "Mô tả ảnh (Alt SEO)", type: "text", placeholder: "Chuỗi nhiều điểm rửa xe" },
        ],
      },
    ],
  },

  "home.pricing": {
    key: "home.pricing",
    pageSlug: "/",
    anchorId: "chi-phi",
    label: "Chi phí minh bạch",
    shortDesc: "3 thẻ chi phí chính trên Trang chủ (mặc định đọc từ site_settings).",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Chi phí minh bạch" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "BIẾT TRƯỚC MỌI KHOẢN CHI PHÍ" },
          { key: "description", label: "Mô tả ngắn", type: "textarea", placeholder: "Không phí ẩn, không giữ tiền doanh thu..." },
        ],
      },
      {
        key: "card1",
        label: "Thẻ chi phí #1",
        previewKeys: ["card1Label", "card1Value"],
        fields: [
          { key: "card1Label", label: "Tên hạng mục", type: "text", placeholder: "Bộ quét QR" },
          { key: "card1Value", label: "Mức giá", type: "text", placeholder: "Từ 5.000.000 đ" },
          { key: "card1Unit", label: "Đơn vị", type: "text", placeholder: "/ máy" },
          { key: "card1Note", label: "Ghi chú ngắn", type: "textarea" },
        ],
      },
      {
        key: "card2",
        label: "Thẻ chi phí #2",
        previewKeys: ["card2Label", "card2Value"],
        fields: [
          { key: "card2Label", label: "Tên hạng mục", type: "text", placeholder: "Phí duy trì" },
          { key: "card2Value", label: "Mức giá", type: "text", placeholder: "50.000 đ" },
          { key: "card2Unit", label: "Đơn vị", type: "text", placeholder: "/ tháng" },
          { key: "card2Note", label: "Ghi chú ngắn", type: "textarea" },
        ],
      },
      {
        key: "card3",
        label: "Thẻ chi phí #3",
        previewKeys: ["card3Label", "card3Value"],
        fields: [
          { key: "card3Label", label: "Tên hạng mục", type: "text", placeholder: "Phí giao dịch" },
          { key: "card3Value", label: "Mức giá", type: "text", placeholder: "0,8%" },
          { key: "card3Unit", label: "Đơn vị", type: "text", placeholder: "/ giao dịch" },
          { key: "card3Note", label: "Ghi chú ngắn", type: "textarea" },
        ],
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
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Quy trình khép kín" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "HÀNH TRÌNH TRIỂN KHAI TỪ A ĐẾN Z" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
      },
      {
        key: "cta_card_1",
        label: "Thẻ kêu gọi 1 (Cam CTA)",
        previewKeys: ["ctaCard1Title", "ctaCard1Label"],
        fields: [
          { key: "ctaCard1Eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Bắt đầu triển khai" },
          { key: "ctaCard1Title", label: "Tiêu đề thẻ", type: "text", placeholder: "NHẬN BÁO GIÁ LẮP ĐẶT" },
          { key: "ctaCard1Description", label: "Mô tả", type: "textarea" },
          { key: "ctaCard1Label", label: "Nhãn nút", type: "text", placeholder: "Nhận báo giá lắp đặt" },
          { key: "ctaCard1Href", label: "Đường dẫn", type: "href", placeholder: "#tu-van" },
        ],
      },
      {
        key: "cta_card_2",
        label: "Thẻ kêu gọi 2 (Nền trắng)",
        previewKeys: ["ctaCard2Title", "ctaCard2Label"],
        fields: [
          { key: "ctaCard2Eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Tư vấn trực tiếp" },
          { key: "ctaCard2Title", label: "Tiêu đề thẻ", type: "text", placeholder: "MUỐN TRAO ĐỔI NGAY?" },
          { key: "ctaCard2Description", label: "Mô tả", type: "textarea" },
          { key: "ctaCard2Label", label: "Nhãn nút", type: "text", placeholder: "Gọi 0818.050.721" },
          { key: "ctaCard2Href", label: "Đường dẫn", type: "href", placeholder: "tel:0818050721" },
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
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Mạng lưới thực tế toàn quốc" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "60+ ĐIỂM RỬA XE ĐANG VẬN HÀNH ỔN ĐỊNH" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
      },
    ],
  },

  "home.cashless_chart": {
    key: "home.cashless_chart",
    pageSlug: "/",
    anchorId: "xu-huong-qr",
    label: "Xu hướng thanh toán QR",
    shortDesc: "Biểu đồ tăng trưởng thanh toán QR giai đoạn 2021–2026 & 3 thẻ chỉ số thị trường.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Xu hướng thanh toán không tiền mặt" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "KHÁCH HÀNG ĐÃ SẴN SÀNG QUÉT QR MỖI NGÀY" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
      },
      {
        key: "chart",
        label: "Tiêu đề & ghi chú biểu đồ",
        previewKeys: ["chartTitle", "chartNote"],
        fields: [
          { key: "chartTitle", label: "Tiêu đề biểu đồ", type: "text", placeholder: "Đà tăng trưởng giao dịch QR tại Việt Nam (2021 – 2026)" },
          { key: "chartNote", label: "Ghi chú chân biểu đồ", type: "textarea" },
        ],
      },
      {
        key: "cta",
        label: "Thẻ kêu gọi Navy",
        previewKeys: ["ctaLabel", "ctaDescription"],
        fields: [
          { key: "ctaDescription", label: "Nội dung kêu gọi", type: "textarea" },
          { key: "ctaLabel", label: "Nhãn nút", type: "text", placeholder: "Nhận tư vấn ngay" },
          { key: "ctaHref", label: "Đường dẫn", type: "href", placeholder: "#tu-van" },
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
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Câu hỏi thường gặp" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "GIẢI ĐÁP THẮC MẮC PHỔ BIẾN" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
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
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Tư vấn & khảo sát miễn phí" },
          { key: "title", label: "Tiêu đề banner (H2)", type: "textarea", placeholder: "NHẬN PHƯƠNG ÁN LẮP ĐẶT CHO ĐIỂM RỬA XE CỦA BẠN" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
      },
      {
        key: "form_cta",
        label: "Nút gửi biểu mẫu",
        previewKeys: ["submitLabel"],
        fields: [
          { key: "submitLabel", label: "Nhãn nút gửi", type: "text", placeholder: "Gửi yêu cầu tư vấn miễn phí" },
        ],
      },
    ],
  },

  "product.hero": {
    key: "product.hero",
    pageSlug: "/san-pham",
    anchorId: "hero-san-pham",
    label: "Hero sản phẩm BlinkPay",
    shortDesc: "Khối mở đầu trang /san-pham với nhãn thiết bị, mức giá khởi điểm, 2 CTA và ảnh.",
    groups: [
      {
        key: "badge",
        label: "Nhãn thiết bị",
        previewKeys: ["badge"],
        fields: [
          { key: "badge", label: "Nhãn eyebrow", type: "text", placeholder: "Thiết bị BlinkPay · Chuẩn rửa xe tự phục vụ" },
        ],
      },
      {
        key: "title",
        label: "Tiêu đề chính (H1)",
        previewKeys: ["title"],
        fields: [
          { key: "title", label: "Tiêu đề chính", type: "textarea", placeholder: "BỘ ĐIỀU KHIỂN THANH TOÁN QR CHO MÁY RỬA XE" },
        ],
      },
      {
        key: "description",
        label: "Mô tả ngắn",
        previewKeys: ["description"],
        fields: [
          { key: "description", label: "Mô tả dưới tiêu đề", type: "textarea" },
        ],
      },
      {
        key: "price",
        label: "Thẻ chi phí khởi điểm",
        previewKeys: ["priceLabel", "priceValue"],
        fields: [
          { key: "priceLabel", label: "Nhãn nhỏ", type: "text", placeholder: "Chi phí thiết bị" },
          { key: "priceValue", label: "Mức giá hiển thị", type: "text", placeholder: "Từ 5.000.000 đ / máy" },
        ],
      },
      {
        key: "primary_cta",
        label: "Nút hành động chính",
        previewKeys: ["primaryCtaLabel", "primaryCtaHref"],
        fields: [
          { key: "primaryCtaLabel", label: "Nhãn nút chính", type: "text", placeholder: "Nhận báo giá" },
          { key: "primaryCtaHref", label: "Đường dẫn", type: "href", placeholder: "/lien-he#form-lien-he" },
        ],
      },
      {
        key: "secondary_cta",
        label: "Nút hành động phụ",
        previewKeys: ["secondaryCtaLabel", "secondaryCtaHref"],
        fields: [
          { key: "secondaryCtaLabel", label: "Nhãn nút phụ", type: "text", placeholder: "Chọn cấu hình" },
          { key: "secondaryCtaHref", label: "Đường dẫn", type: "href", placeholder: "#cau-hinh" },
        ],
      },
      {
        key: "image",
        label: "Ảnh Hero sản phẩm",
        previewKeys: ["heroImage", "heroImageAlt"],
        fields: [
          { key: "heroImage", label: "Ảnh Hero", type: "image", folder: "ruaxe24h/site", aspectClass: "aspect-[4/3]" },
          { key: "heroImageAlt", label: "Mô tả ảnh (Alt chuẩn SEO)", type: "text", placeholder: "Bộ điều khiển thanh toán QR BlinkPay..." },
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
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Trọn bộ 6 thiết bị hệ thống" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "HỆ THỐNG RỬA XE TỰ PHỤC VỤ ĐỒNG BỘ" },
          { key: "compatNote", label: "Ghi chú 1 pha / 3 pha", type: "textarea" },
        ],
      },
    ],
  },

  "product.configurator": {
    key: "product.configurator",
    pageSlug: "/san-pham",
    anchorId: "cau-hinh",
    label: "Bảng báo giá cấu hình",
    shortDesc: "Bộ chọn cấu hình & tính giá tự động đồng bộ trực tiếp từ bảng products.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Tự chọn cấu hình theo yêu cầu" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "BẢNG BÁO GIÁ TỰ ĐỘNG THEO THIẾT BỊ" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
      },
      {
        key: "sheet",
        label: "Tiêu đề phiếu & nút thêm",
        previewKeys: ["sheetTitle", "addButtonLabel"],
        fields: [
          { key: "sheetTitle", label: "Tiêu đề phiếu dự toán", type: "text", placeholder: "Phiếu dự toán cấu hình" },
          { key: "addButtonLabel", label: "Nhãn nút thêm thiết bị", type: "text", placeholder: "Thêm thiết bị" },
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
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Thiết bị & phụ kiện đồng bộ" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "PHỤ KIỆN & VẬT TƯ NỔI BẬT" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
      },
      {
        key: "shop_card",
        label: "Thẻ dẫn sang Cửa hàng",
        previewKeys: ["shopCardTitle", "shopCtaLabel"],
        fields: [
          { key: "shopCardTitle", label: "Tiêu đề thẻ Navy", type: "text", placeholder: "KHÁM PHÁ CỬA HÀNG THIẾT BỊ" },
          { key: "shopCardDescription", label: "Mô tả thẻ", type: "textarea" },
          { key: "shopCtaLabel", label: "Nhãn nút CTA", type: "text", placeholder: "Vào cửa hàng" },
          { key: "shopCtaHref", label: "Đường dẫn", type: "href", placeholder: "/cua-hang" },
        ],
      },
    ],
  },

  "product.why_choose": {
    key: "product.why_choose",
    pageSlug: "/san-pham",
    anchorId: "ly-do",
    label: "6 lý do chọn BlinkPay",
    shortDesc: "Khối Navy liệt kê 6 ưu thế khác biệt của bộ điều khiển thanh toán QR.",
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Ưu thế khác biệt" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "6 LÝ DO CHỦ ĐIỂM CHỌN BLINKPAY" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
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
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Phần mềm vận hành đồng bộ" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "TỐI ƯU CHO CẢ KHÁCH RỬA XE LẪN CHỦ ĐIỂM" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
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
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Thanh toán linh hoạt" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "PHƯƠNG ÁN THANH TOÁN" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
      },
      {
        key: "plan1",
        label: "Phương án 1 (Cọc 30% / 70%)",
        previewKeys: ["plan1Badge", "plan1Title"],
        fields: [
          { key: "plan1Badge", label: "Nhãn phương án 1", type: "text", placeholder: "Phương án 1 · Linh hoạt theo tiến độ" },
          { key: "plan1Title", label: "Tiêu đề phương án 1", type: "textarea", placeholder: "Đặt cọc 30% — Thanh toán 70% sau nghiệm thu" },
        ],
      },
      {
        key: "plan2",
        label: "Phương án 2 (Thanh toán 100%)",
        previewKeys: ["plan2Badge", "plan2Title", "plan2PromoText"],
        fields: [
          { key: "plan2Badge", label: "Nhãn phương án 2", type: "text", placeholder: "Phương án 2 · Ưu đãi thanh toán trước" },
          { key: "plan2Title", label: "Tiêu đề phương án 2", type: "text", placeholder: "Thanh toán trước 100% nhận ưu đãi" },
          { key: "plan2PromoText", label: "Nội dung ưu đãi", type: "textarea" },
          { key: "plan2Footnote", label: "Chú thích nhỏ cuối thẻ", type: "textarea" },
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
    groups: [
      {
        key: "header",
        label: "Nhãn, tiêu đề & mô tả khối",
        previewKeys: ["eyebrow", "title", "description"],
        fields: [
          { key: "eyebrow", label: "Nhãn nhỏ", type: "text", placeholder: "Câu hỏi về sản phẩm" },
          { key: "title", label: "Tiêu đề khối (H2)", type: "textarea", placeholder: "CÂU HỎI THƯỜNG GẶP VỀ BLINKPAY" },
          { key: "description", label: "Mô tả ngắn", type: "textarea" },
        ],
      },
    ],
  },
};
