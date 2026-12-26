import { BRAND, DEFAULT_HERO_IMAGE, NAP, PRICING } from "@/lib/default-data";
import {
  generateStudioId,
  type StudioBlock,
  type StudioFreeformBlockType,
} from "@/lib/studio/schema";
import { getSystemSectionDefaultData } from "@/lib/studio/system-defaults";
import {
  getSystemSectionKeysForSlug,
  isOverrideItemArray,
  isStringArray,
  SYSTEM_SECTION_META,
  type StudioSystemData,
  type SystemPageSlug,
  type SystemSectionKey,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface StudioBlockMeta {
  type: StudioFreeformBlockType;
  label: string;
  shortDesc: string;
  category: "Bố cục chính" | "Chuyển đổi" | "Nội dung" | "Giao diện gốc";
}

export const STUDIO_BLOCK_LIST: readonly StudioBlockMeta[] = [
  {
    type: "hero",
    label: "Trang bìa (Hero)",
    shortDesc: "Banner lớn đầu trang với tiêu đề, mô tả, 2 nút CTA và ảnh.",
    category: "Bố cục chính",
  },
  {
    type: "media_text",
    label: "Nội dung kèm ảnh",
    shortDesc: "Bố cục 2 cột ảnh trái hoặc phải kèm gạch đầu dòng.",
    category: "Nội dung",
  },
  {
    type: "feature_grid",
    label: "Lưới tính năng",
    shortDesc: "2–4 cột thẻ lợi ích có badge, tiêu đề và mô tả.",
    category: "Nội dung",
  },
  {
    type: "pricing",
    label: "Bảng giá / gói thiết bị",
    shortDesc: `So sánh các gói ${BRAND.paymentPartner}, nổi bật gói đề xuất, dẫn /lien-he.`,
    category: "Chuyển đổi",
  },
  {
    type: "process_steps",
    label: "Quy trình từng bước",
    shortDesc: "Các bước giao lắp 3–5 ngày hoặc hướng dẫn vận hành QR.",
    category: "Nội dung",
  },
  {
    type: "faq",
    label: "Hỏi đáp (FAQ)",
    shortDesc: "Accordion gọn gàng, hỗ trợ xuất JSON-LD FAQPage chuẩn SEO.",
    category: "Nội dung",
  },
  {
    type: "cta",
    label: "Banner kêu gọi (CTA)",
    shortDesc: `Khối chốt chuyển đổi kèm Hotline & Zalo ${NAP.phoneDisplay}.`,
    category: "Chuyển đổi",
  },
  {
    type: "lead_form",
    label: "Biểu mẫu tư vấn",
    shortDesc: "Nhúng trực tiếp LeadForm chuẩn của hệ thống (Supabase + Telegram/Email).",
    category: "Chuyển đổi",
  },
];

export const STUDIO_BLOCK_META: Record<StudioFreeformBlockType, StudioBlockMeta> =
  STUDIO_BLOCK_LIST.reduce(
    (acc, item) => {
      acc[item.type] = item;
      return acc;
    },
    {} as Record<StudioFreeformBlockType, StudioBlockMeta>,
  );

/** Metadata hiển thị dùng chung cho cả 8 block tự do và 16 block `system_section` gốc. */
export function getBlockDisplayMeta(block: StudioBlock): {
  label: string;
  shortDesc: string;
  category: string;
} {
  if (block.type === "system_section") {
    const meta = SYSTEM_SECTION_META[block.props.sectionKey];
    return {
      label: meta.label,
      shortDesc: meta.shortDesc,
      category: "Giao diện gốc",
    };
  }
  const meta = STUDIO_BLOCK_META[block.type];
  return {
    label: meta.label,
    shortDesc: meta.shortDesc,
    category: meta.category,
  };
}

/** Tạo block `system_section` cho 1 section gốc cụ thể của `/` hoặc `/san-pham`. */
export function createSystemSectionBlock(sectionKey: SystemSectionKey): StudioBlock {
  return {
    id: `sys_${sectionKey.replace(/\./g, "_")}`,
    type: "system_section",
    visibleDesktop: true,
    visibleMobile: true,
    props: {
      sectionKey,
      overrides: {},
    },
  };
}

/** Trả về danh sách slide giao diện thật mặc định cho 8 trang hệ thống. */
export function getDefaultSystemSlides(slug: SystemPageSlug): StudioBlock[] {
  return getSystemSectionKeysForSlug(slug).map((key) => createSystemSectionBlock(key));
}

/** Khởi tạo 1 block tự do mới với dữ liệu mẫu sạch theo thương hiệu mặc định. */
export function createDefaultBlock(type: StudioFreeformBlockType): StudioBlock {
  switch (type) {
    case "hero":
      return {
        id: generateStudioId("hero"),
        type: "hero",
        visibleDesktop: true,
        visibleMobile: true,
        props: {
          eyebrow: BRAND.fullName.toUpperCase(),
          title: "HỆ THỐNG RỬA XE TỰ PHỤC VỤ",
          highlightText: "THANH TOÁN QR VẬN HÀNH 24/7",
          description:
            "Khách tự quét mã QR thanh toán, máy tự vận hành không cần nhân viên trực. Tiền về thẳng tài khoản ngân hàng chủ điểm rửa xe.",
          primaryCtaLabel: "Nhận báo giá lắp đặt",
          primaryCtaHref: "/lien-he",
          secondaryCtaLabel: `Xem thiết bị ${BRAND.paymentPartner}`,
          secondaryCtaHref: "/san-pham",
          imagePublicId: DEFAULT_HERO_IMAGE,
          imageAlt: `Hệ thống rửa xe tự phục vụ thanh toán QR của ${BRAND.fullName}`,
          theme: "navy",
        },
      };

    case "media_text":
      return {
        id: generateStudioId("media"),
        type: "media_text",
        visibleDesktop: true,
        visibleMobile: true,
        props: {
          eyebrow: "Vận hành tinh gọn",
          title: "TIỀN VỀ THẲNG TÀI KHOẢN, THEO DÕI TỪ XA",
          body: `Bộ điều khiển ${BRAND.paymentPartner} kết nối trực tiếp với máy rửa xe cao áp, bọt tuyết hoặc máy hút bụi. Chủ điểm kiểm tra doanh thu, số lượt quét và trạng thái thiết bị ngay trên điện thoại.`,
          bullets: [
            "Tương thích máy 1 pha và 3 pha phổ biến tại Việt Nam.",
            "Thanh toán QR tự động qua VietQR, VNPAY và Bảo Kim.",
            "Cảnh báo lỗi thiết bị nhanh, hỗ trợ kỹ thuật 24/7.",
          ],
          ctaLabel: "Tìm hiểu giải pháp",
          ctaHref: "/san-pham",
          imagePublicId: DEFAULT_HERO_IMAGE,
          imageAlt: `Lắp đặt bộ điều khiển QR ${BRAND.paymentPartner} cho trạm rửa xe tự phục vụ`,
          imagePosition: "right",
          theme: "white",
        },
      };

    case "feature_grid":
      return {
        id: generateStudioId("feat"),
        type: "feature_grid",
        visibleDesktop: true,
        visibleMobile: true,
        props: {
          eyebrow: "Lợi thế nổi bật",
          title: "GIẢI PHÁP ĐỒNG BỘ CHO CHỦ ĐIỂM RỬA XE",
          description:
            "Tối ưu chi phí nhân sự, minh bạch dòng tiền và nâng cao trải nghiệm khách hàng tại điểm rửa.",
          columns: 3,
          theme: "soft",
          items: [
            {
              id: generateStudioId("fi"),
              badge: "Dòng tiền",
              title: "Tiền về trực tiếp",
              description: "Doanh thu chuyển thẳng vào tài khoản ngân hàng chủ trạm ngay sau khi khách quét QR.",
            },
            {
              id: generateStudioId("fi"),
              badge: "Thiết bị",
              title: "Bền bỉ ngoài trời",
              description: "Thiết kế hộp bảo vệ phù hợp môi trường ẩm ướt, hoạt động ổn định 24/7.",
            },
            {
              id: generateStudioId("fi"),
              badge: "Hậu mãi",
              title: "Bảo hành rõ ràng",
              description: `Bảo hành ${BRAND.paymentPartner} 12 tháng, 1 đổi 1 khi phát sinh lỗi kỹ thuật.`,
            },
          ],
        },
      };

    case "pricing":
      return {
        id: generateStudioId("price"),
        type: "pricing",
        visibleDesktop: true,
        visibleMobile: true,
        props: {
          eyebrow: "Chi phí minh bạch",
          title: `GÓI TRIỂN KHAI THIẾT BỊ ${BRAND.paymentPartner.toUpperCase()}`,
          description: "Đặt cọc 30%, 70% còn lại thanh toán sau khi chạy thử nghiệm thu tại điểm.",
          theme: "white",
          plans: [
            {
              id: generateStudioId("pl"),
              name: "Điểm khởi động",
              badge: "1 máy",
              price: PRICING[0].price,
              unit: PRICING[0].unit,
              description: "Phù hợp nâng cấp nhanh máy rửa xe hoặc máy hút bụi sẵn có.",
              features: [
                `01 bộ điều khiển QR ${BRAND.paymentPartner}`,
                `Phí phần mềm ${PRICING[1].price} ${PRICING[1].unit}`,
                `Phí giao dịch ${PRICING[2].price} ${PRICING[2].unit}`,
                "Bảo hành 12 tháng lỗi kỹ thuật",
              ],
              highlighted: false,
              ctaLabel: "Liên hệ tư vấn",
              ctaHref: "/lien-he",
            },
            {
              id: generateStudioId("pl"),
              name: "Trạm tiêu chuẩn",
              badge: "Đề xuất",
              price: "Theo cấu hình",
              unit: "/ 2–5 máy",
              description: "Tối ưu cho trạm rửa xe tự phục vụ quy mô vừa và nhỏ.",
              features: [
                "Tích hợp rửa cao áp, bọt tuyết, hút bụi",
                "Dashboard theo dõi doanh thu từng máy",
                "Miễn phí lắp đặt nội thành TP.HCM & Hà Nội",
                "Ưu tiên lịch giao lắp 3–5 ngày",
              ],
              highlighted: true,
              ctaLabel: "Nhận báo giá nhanh",
              ctaHref: "/lien-he",
            },
            {
              id: generateStudioId("pl"),
              name: "Chuỗi nhiều điểm",
              badge: "Doanh nghiệp",
              price: "Chiết khấu riêng",
              unit: "/ hợp đồng",
              description: "Dành cho đối tác mở chuỗi trạm rửa xe trên nhiều tỉnh thành.",
              features: [
                "Quản trị tập trung nhiều chi nhánh",
                "Hỗ trợ kỹ thuật trực tiếp 24/7",
                "Phân quyền nhân viên theo từng điểm",
                "Chính sách ưu đãi khi thanh toán 100%",
              ],
              highlighted: false,
              ctaLabel: "Trao đổi hợp tác",
              ctaHref: "/lien-he",
            },
          ],
        },
      };

    case "process_steps":
      return {
        id: generateStudioId("step"),
        type: "process_steps",
        visibleDesktop: true,
        visibleMobile: true,
        props: {
          eyebrow: "Quy trình triển khai",
          title: "GIAO & LẮP ĐẶT HOÀN THIỆN TRONG 3–5 NGÀY",
          description: "Các bước rõ ràng giúp điểm rửa xe nhanh chóng đưa vào vận hành tự động.",
          theme: "soft",
          steps: [
            {
              id: generateStudioId("st"),
              stepLabel: "Bước 1",
              title: "Khảo sát & chọn cấu hình",
              description: `Tư vấn số lượng bộ ${BRAND.paymentPartner} phù hợp với máy 1 pha hoặc 3 pha hiện có.`,
            },
            {
              id: generateStudioId("st"),
              stepLabel: "Bước 2",
              title: "Xác nhận đơn & đặt cọc 30%",
              description: "Ký xác nhận hạng mục, thời gian giao hàng và thông tin tài khoản nhận tiền.",
            },
            {
              id: generateStudioId("st"),
              stepLabel: "Bước 3",
              title: "Giao thiết bị & lắp đặt",
              description: "Hoàn thiện thi công 3–5 ngày toàn quốc, miễn phí nội thành TP.HCM & Hà Nội.",
            },
            {
              id: generateStudioId("st"),
              stepLabel: "Bước 4",
              title: "Nghiệm thu & vận hành 24/7",
              description: "Chạy thử giao dịch QR thực tế, bàn giao tài khoản quản lý và hỗ trợ 24/7.",
            },
          ],
        },
      };

    case "faq":
      return {
        id: generateStudioId("faq"),
        type: "faq",
        visibleDesktop: true,
        visibleMobile: true,
        props: {
          eyebrow: "Câu hỏi thường gặp",
          title: "GIẢI ĐÁP THẮC MẮC PHỔ BIẾN",
          description: "Thông tin nhanh giúp chủ điểm rửa xe yên tâm trước khi triển khai.",
          theme: "white",
          enableJsonLd: true,
          items: [
            {
              id: generateStudioId("fq"),
              question: "Tiền khách quét mã QR chuyển về đâu?",
              answer:
                "Tiền thanh toán được chuyển thẳng vào tài khoản ngân hàng của chủ điểm rửa xe ngay sau khi giao dịch thành công.",
            },
            {
              id: generateStudioId("fq"),
              question: "Thời gian giao và lắp đặt thiết bị mất bao lâu?",
              answer:
                "Thông thường 3–5 ngày trên toàn quốc. EZ Wash miễn phí lắp đặt tại nội thành TP.HCM và Hà Nội.",
            },
            {
              id: generateStudioId("fq"),
              question: `Thiết bị ${BRAND.paymentPartner} được bảo hành như thế nào?`,
              answer:
                `Bộ điều khiển ${BRAND.paymentPartner} được bảo hành 12 tháng, các sản phẩm khác 6 tháng, hỗ trợ 1 đổi 1 đối với lỗi kỹ thuật.`,
            },
          ],
        },
      };

    case "cta":
      return {
        id: generateStudioId("cta"),
        type: "cta",
        visibleDesktop: true,
        visibleMobile: true,
        props: {
          eyebrow: "Bắt đầu ngay hôm nay",
          title: "SẴN SÀNG TỰ ĐỘNG HÓA ĐIỂM RỬA XE CỦA BẠN?",
          description:
            "Đội ngũ kỹ thuật EZ Wash sẵn sàng tư vấn cấu hình phù hợp mặt bằng và gửi báo giá chi tiết trong ngày.",
          primaryCtaLabel: "Gửi yêu cầu tư vấn",
          primaryCtaHref: "/lien-he",
          secondaryCtaLabel: "Xem sản phẩm",
          secondaryCtaHref: "/san-pham",
          showHotline: true,
          showZalo: true,
          theme: "blue-gradient",
        },
      };

    case "lead_form":
      return {
        id: generateStudioId("lead"),
        type: "lead_form",
        visibleDesktop: true,
        visibleMobile: true,
        props: {
          eyebrow: "Tư vấn miễn phí",
          title: "ĐĂNG KÝ NHẬN BÁO GIÁ & KHẢO SÁT MẶT BẰNG",
          description:
            `Để lại số điện thoại và số lượng máy dự kiến. Chuyên viên ${NAP.legalName} sẽ liên hệ hỗ trợ nhanh nhất.`,
          leadType: "consultation",
          submitLabel: "Gửi yêu cầu tư vấn miễn phí",
          prefillNote: "",
          showContactInfo: true,
          theme: "navy",
        },
      };
  }
}

/** Nhân bản block kèm tạo mới toàn bộ ID của block và các mục con. */
export function cloneStudioBlock(block: StudioBlock): StudioBlock {
  const newId = generateStudioId(block.type);
  switch (block.type) {
    case "feature_grid":
      return {
        ...block,
        id: newId,
        props: {
          ...block.props,
          items: block.props.items.map((item) => ({ ...item, id: generateStudioId("fi") })),
        },
      };
    case "pricing":
      return {
        ...block,
        id: newId,
        props: {
          ...block.props,
          plans: block.props.plans.map((plan) => ({
            ...plan,
            id: generateStudioId("pl"),
            features: [...plan.features],
          })),
        },
      };
    case "process_steps":
      return {
        ...block,
        id: newId,
        props: {
          ...block.props,
          steps: block.props.steps.map((step) => ({ ...step, id: generateStudioId("st") })),
        },
      };
    case "faq":
      return {
        ...block,
        id: newId,
        props: {
          ...block.props,
          items: block.props.items.map((item) => ({ ...item, id: generateStudioId("fq") })),
        },
      };
    case "media_text":
      return {
        ...block,
        id: newId,
        props: {
          ...block.props,
          bullets: [...block.props.bullets],
        },
      };
    case "hero":
      return {
        ...block,
        id: newId,
        props: { ...block.props },
      };
    case "cta":
      return {
        ...block,
        id: newId,
        props: { ...block.props },
      };
    case "lead_form":
      return {
        ...block,
        id: newId,
        props: { ...block.props },
      };
    case "system_section":
      return {
        ...block,
        id: newId,
        props: {
          sectionKey: block.props.sectionKey,
          overrides: JSON.parse(JSON.stringify(block.props.overrides)) as SystemSectionOverrides,
        },
      };
  }
}

export function getBlockSummary(block: StudioBlock): string {
  if (block.type === "system_section") {
    const ov = block.props.overrides;
    const customTitle =
      (typeof ov.title === "string" && ov.title.trim()) ||
      (typeof ov.heroImageAlt === "string" && ov.heroImageAlt.trim()) ||
      (typeof ov.badge === "string" && ov.badge.trim()) ||
      "";
    if (customTitle) return customTitle;
    return SYSTEM_SECTION_META[block.props.sectionKey].shortDesc;
  }
  const title = block.props.title.trim();
  if (title) return title;
  return STUDIO_BLOCK_META[block.type].shortDesc;
}

export interface StudioBlockSectionDef {
  key: string;
  label: string;
  preview: string;
}

const THEME_LABEL_MAP: Record<string, string> = {
  navy: "Deep Navy (#08243E)",
  light: "Nền sáng",
  white: "Nền trắng",
  soft: "Xám nhạt",
  "blue-gradient": "Xanh chuyển sắc",
};

function shorten(text: string, fallback: string, max = 46): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return fallback;
  return cleaned.length > max ? `${cleaned.slice(0, max)}…` : cleaned;
}

function previewValue(val: unknown): string {
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (isStringArray(val)) return val.length > 0 ? `${val.length} dòng nội dung` : "";
  if (isOverrideItemArray(val)) return val.length > 0 ? `${val.length} mục` : "";
  return "";
}

/** Danh sách thành phần con trên từng slide dùng cho cột phải drill-down 2 cấp. */
export function getBlockSections(
  block: StudioBlock,
  systemData?: StudioSystemData,
): StudioBlockSectionDef[] {
  switch (block.type) {
    case "system_section": {
      const meta = SYSTEM_SECTION_META[block.props.sectionKey];
      const ov = block.props.overrides;
      const defaults = systemData
        ? getSystemSectionDefaultData(block.props.sectionKey, systemData)
        : undefined;

      return meta.groups.map((group) => {
        if (group.list) {
          const overrideList = ov[group.list.overrideKey];
          const defaultList = defaults?.[group.list.overrideKey];
          if (isOverrideItemArray(overrideList) && overrideList.length > 0) {
            return {
              key: group.key,
              label: `${group.label} (${overrideList.length})`,
              preview: `Đã tùy chỉnh · ${overrideList.length} ${group.list.itemLabel}`,
            };
          }
          if (Array.isArray(defaultList)) {
            return {
              key: group.key,
              label: `${group.label} (${defaultList.length})`,
              preview: `Mặc định gốc · ${defaultList.length} ${group.list.itemLabel}`,
            };
          }
          return {
            key: group.key,
            label: group.label,
            preview: "Danh sách có thể chỉnh sửa",
          };
        }

        const firstCustom = group.previewKeys
          .map((k) => previewValue(ov[k]))
          .find((val) => val.length > 0);
        if (firstCustom) {
          return {
            key: group.key,
            label: group.label,
            preview: shorten(firstCustom, "Đã tùy chỉnh"),
          };
        }

        const firstDefault = defaults
          ? group.previewKeys.map((k) => previewValue(defaults[k])).find((val) => val.length > 0)
          : undefined;
        return {
          key: group.key,
          label: group.label,
          preview: firstDefault
            ? shorten(firstDefault, "Đang dùng nội dung gốc")
            : "Đang dùng nội dung gốc",
        };
      });
    }

    case "hero": {
      const p = block.props;
      return [
        { key: "eyebrow", label: "Nhãn thương hiệu", preview: shorten(p.eyebrow, "Chưa đặt nhãn") },
        { key: "title", label: "Tiêu đề chính (H1)", preview: shorten(p.title, "Chưa nhập tiêu đề") },
        { key: "description", label: "Mô tả ngắn", preview: shorten(p.description, "Chưa nhập mô tả") },
        { key: "primary_cta", label: "Nút hành động chính", preview: shorten(p.primaryCtaLabel, "Đang ẩn") },
        { key: "secondary_cta", label: "Nút hành động phụ", preview: shorten(p.secondaryCtaLabel, "Đang ẩn") },
        {
          key: "image",
          label: "Ảnh bìa Hero",
          preview: p.imagePublicId.trim() ? shorten(p.imageAlt || "Đã chọn ảnh", "Đã chọn ảnh") : "Chưa có ảnh",
        },
        { key: "theme", label: "Giao diện màu nền", preview: THEME_LABEL_MAP[p.theme] ?? p.theme },
      ];
    }

    case "media_text": {
      const p = block.props;
      return [
        { key: "eyebrow", label: "Nhãn nhỏ đầu khối", preview: shorten(p.eyebrow, "Chưa đặt nhãn") },
        { key: "title", label: "Tiêu đề khối", preview: shorten(p.title, "Chưa nhập tiêu đề") },
        { key: "body", label: "Nội dung mô tả", preview: shorten(p.body, "Chưa nhập nội dung") },
        {
          key: "bullets",
          label: "Danh sách gạch đầu dòng",
          preview: `${p.bullets.filter((b) => b.trim()).length} ý nổi bật`,
        },
        { key: "cta", label: "Nút hành động (CTA)", preview: shorten(p.ctaLabel, "Đang ẩn") },
        {
          key: "image",
          label: "Ảnh minh họa & vị trí",
          preview: `${p.imagePosition === "left" ? "Ảnh bên trái" : "Ảnh bên phải"}${p.imagePublicId.trim() ? "" : " · Chưa có ảnh"}`,
        },
        { key: "theme", label: "Giao diện màu nền", preview: THEME_LABEL_MAP[p.theme] ?? p.theme },
      ];
    }

    case "feature_grid": {
      const p = block.props;
      return [
        { key: "header", label: "Nhãn & tiêu đề khối", preview: shorten(p.title, "Chưa nhập tiêu đề") },
        { key: "layout", label: "Số cột hiển thị", preview: `${p.columns} cột trên máy tính` },
        { key: "items", label: "Danh sách thẻ tính năng", preview: `${p.items.length} thẻ lợi ích` },
        { key: "theme", label: "Giao diện màu nền", preview: THEME_LABEL_MAP[p.theme] ?? p.theme },
      ];
    }

    case "pricing": {
      const p = block.props;
      return [
        { key: "header", label: "Nhãn & tiêu đề bảng giá", preview: shorten(p.title, "Chưa nhập tiêu đề") },
        { key: "plans", label: "Danh sách gói giá / thiết bị", preview: `${p.plans.length} gói triển khai` },
        { key: "theme", label: "Giao diện màu nền", preview: THEME_LABEL_MAP[p.theme] ?? p.theme },
      ];
    }

    case "process_steps": {
      const p = block.props;
      return [
        { key: "header", label: "Nhãn & tiêu đề quy trình", preview: shorten(p.title, "Chưa nhập tiêu đề") },
        { key: "steps", label: "Danh sách các bước", preview: `${p.steps.length} bước thực hiện` },
        { key: "theme", label: "Giao diện màu nền", preview: THEME_LABEL_MAP[p.theme] ?? p.theme },
      ];
    }

    case "faq": {
      const p = block.props;
      return [
        { key: "header", label: "Nhãn & tiêu đề hỏi đáp", preview: shorten(p.title, "Chưa nhập tiêu đề") },
        { key: "items", label: "Danh sách câu hỏi & trả lời", preview: `${p.items.length} câu hỏi` },
        {
          key: "schema",
          label: "Schema JSON-LD FAQPage",
          preview: p.enableJsonLd ? "Đang bật chuẩn SEO" : "Đang tắt",
        },
        { key: "theme", label: "Giao diện màu nền", preview: THEME_LABEL_MAP[p.theme] ?? p.theme },
      ];
    }

    case "cta": {
      const p = block.props;
      return [
        { key: "eyebrow", label: "Nhãn nhỏ đầu khối", preview: shorten(p.eyebrow, "Chưa đặt nhãn") },
        { key: "header", label: "Tiêu đề & mô tả kêu gọi", preview: shorten(p.title, "Chưa nhập tiêu đề") },
        { key: "primary_cta", label: "Nút hành động chính", preview: shorten(p.primaryCtaLabel, "Đang ẩn") },
        { key: "secondary_cta", label: "Nút hành động phụ", preview: shorten(p.secondaryCtaLabel, "Đang ẩn") },
        {
          key: "contact_buttons",
          label: "Nút Hotline & Zalo",
          preview:
            p.showHotline && p.showZalo
              ? "Hiện Hotline + Zalo"
              : p.showHotline
                ? "Chỉ hiện Hotline"
                : p.showZalo
                  ? "Chỉ hiện Zalo"
                  : "Đang ẩn cả hai",
        },
        { key: "theme", label: "Giao diện màu nền", preview: THEME_LABEL_MAP[p.theme] ?? p.theme },
      ];
    }

    case "lead_form": {
      const p = block.props;
      const leadLabels: Record<typeof p.leadType, string> = {
        consultation: "Tư vấn lắp đặt",
        quote: "Yêu cầu báo giá",
        contact: "Liên hệ trực tiếp",
        order: "Đặt hàng thiết bị",
      };
      return [
        { key: "header", label: "Nhãn, tiêu đề & mô tả form", preview: shorten(p.title, "Chưa nhập tiêu đề") },
        { key: "form_config", label: "Cấu hình biểu mẫu LeadForm", preview: leadLabels[p.leadType] },
        {
          key: "contact_card",
          label: "Thẻ Hotline & giờ hỗ trợ",
          preview: p.showContactInfo ? "Đang hiển thị bên trái" : "Đang ẩn",
        },
        { key: "theme", label: "Giao diện màu nền", preview: THEME_LABEL_MAP[p.theme] ?? p.theme },
      ];
    }
  }
}
