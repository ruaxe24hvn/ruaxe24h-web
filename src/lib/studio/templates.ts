import { BRAND, NAP, PRICING } from "@/lib/default-data";
import { createDefaultBlock } from "@/lib/studio/registry";
import { generateStudioId, type StudioBlock } from "@/lib/studio/schema";

export type StudioTemplateId = "blank" | "sales_landing" | "service_intro";

export interface StudioTemplateMeta {
  id: StudioTemplateId;
  name: string;
  description: string;
  blockCount: number;
}

export const STUDIO_TEMPLATES: readonly StudioTemplateMeta[] = [
  {
    id: "blank",
    name: "Trang trống",
    description: "Bắt đầu với khung trắng, tự do thêm và sắp xếp các khối theo ý muốn.",
    blockCount: 0,
  },
  {
    id: "sales_landing",
    name: "Landing Page bán hàng / ưu đãi",
    description: `Hero ưu đãi, lợi thế ${BRAND.paymentPartner}, bảng giá, quy trình lắp 3–5 ngày, FAQ và form đăng ký.`,
    blockCount: 6,
  },
  {
    id: "service_intro",
    name: "Trang giới thiệu dịch vụ",
    description: "Hero giới thiệu, 2 khối nội dung kèm ảnh, quy trình vận hành QR, banner CTA và form liên hệ.",
    blockCount: 5,
  },
];

export function createTemplateBlocks(templateId: StudioTemplateId): StudioBlock[] {
  if (templateId === "blank") {
    return [];
  }

  if (templateId === "sales_landing") {
    const hero = createDefaultBlock("hero");
    const features = createDefaultBlock("feature_grid");
    const pricing = createDefaultBlock("pricing");
    const process = createDefaultBlock("process_steps");
    const faq = createDefaultBlock("faq");
    const leadForm = createDefaultBlock("lead_form");

    if (hero.type === "hero") {
      hero.props = {
        ...hero.props,
        eyebrow: `ƯU ĐÃI LẮP ĐẶT ${BRAND.paymentPartner.toUpperCase()}`,
        title: "NÂNG CẤP TRẠM RỬA XE TỰ PHỤC VỤ",
        highlightText: "THANH TOÁN QR TRONG 3–5 NGÀY",
        description:
          `Đầu tư gọn từ ${PRICING[0].price}/máy. Thanh toán trước 100% nhận chiết khấu trực tiếp và ưu tiên lịch giao lắp nhanh trên toàn quốc.`,
        primaryCtaLabel: "Nhận ưu đãi ngay",
        primaryCtaHref: "#dang-ky",
        secondaryCtaLabel: "Xem thiết bị",
        secondaryCtaHref: "/san-pham",
        theme: "blue-gradient",
      };
    }

    if (features.type === "feature_grid") {
      features.props = {
        ...features.props,
        eyebrow: `Vì sao chọn ${BRAND.name}`,
        title: `4 LÝ DO CHỦ ĐIỂM TIN DÙNG ${BRAND.paymentPartner.toUpperCase()}`,
        columns: 4,
        theme: "soft",
        items: [
          {
            id: generateStudioId("fi"),
            badge: "Tự động",
            title: "Không cần người trực",
            description: "Khách tự quét mã QR, thiết bị tự kích hoạt theo đúng gói thời gian đã cấu hình.",
          },
          {
            id: generateStudioId("fi"),
            badge: "An toàn",
            title: "Tiền về tài khoản chủ",
            description: "Dòng tiền đối soát rõ ràng, chuyển trực tiếp về tài khoản ngân hàng chủ điểm.",
          },
          {
            id: generateStudioId("fi"),
            badge: "Ổn định",
            title: "Kết nối đa dạng máy",
            description: "Lắp gọn trên máy rửa xe cao áp 1 pha/3 pha, bọt tuyết và máy hút bụi.",
          },
          {
            id: generateStudioId("fi"),
            badge: "24/7",
            title: "Hỗ trợ kỹ thuật nhanh",
            description: "Đội ngũ EZ Wash đồng hành từ khâu khảo sát, lắp đặt đến bảo hành 12 tháng.",
          },
        ],
      };
    }

    if (leadForm.type === "lead_form") {
      leadForm.props = {
        ...leadForm.props,
        eyebrow: "Giữ suất ưu đãi lắp đặt",
        title: "ĐĂNG KÝ TƯ VẤN & NHẬN BÁO GIÁ CHI TIẾT",
        description:
          `Điền thông tin để chuyên viên ${NAP.legalName} tư vấn phương án tối ưu cho điểm rửa xe của bạn.`,
        leadType: "quote",
        submitLabel: "Nhận báo giá ưu đãi",
        prefillNote: `Tôi quan tâm gói ưu đãi lắp đặt bộ điều khiển QR ${BRAND.paymentPartner}.`,
        theme: "navy",
      };
    }

    return [hero, features, pricing, process, faq, leadForm];
  }

  // service_intro
  const hero = createDefaultBlock("hero");
  const mediaRight = createDefaultBlock("media_text");
  const mediaLeft = createDefaultBlock("media_text");
  const process = createDefaultBlock("process_steps");
  const cta = createDefaultBlock("cta");

  if (hero.type === "hero") {
    hero.props = {
      ...hero.props,
      eyebrow: `DỊCH VỤ ${BRAND.fullName.toUpperCase()}`,
      title: "GIẢI PHÁP TRỌN BỘ CHO ĐIỂM RỬA XE",
      highlightText: "VẬN HÀNH ĐỘC LẬP TỪ XA",
      description:
        `Từ thiết bị thanh toán QR ${BRAND.paymentPartner}, máy rửa cao áp đến quy trình lắp đặt và bảo hành 12 tháng — tất cả được chuẩn hóa bởi ${NAP.legalName}.`,
      primaryCtaLabel: "Đặt lịch khảo sát",
      primaryCtaHref: "/lien-he",
      secondaryCtaLabel: "Xem đánh giá thực tế",
      secondaryCtaHref: "/danh-gia",
      theme: "navy",
    };
  }

  if (mediaRight.type === "media_text") {
    mediaRight.props = {
      ...mediaRight.props,
      eyebrow: "Tự động hóa điểm rửa",
      title: "QUẢN LÝ DOANH THU & THIẾT BỊ TRÊN MỘT MÀN HÌNH",
      body: "Theo dõi số lượt giao dịch QR theo thời gian thực, phân quyền cho nhiều điểm rửa và chủ động điều chỉnh thời gian phun theo nhu cầu từng khu vực.",
      bullets: [
        "Báo cáo doanh thu theo ngày, tuần và từng máy.",
        "Tối ưu chi phí nhân sự vận hành cả ngày lẫn đêm.",
        "Đặt cọc linh hoạt 30% / 70% sau nghiệm thu.",
      ],
      ctaLabel: "Xem cửa hàng thiết bị",
      ctaHref: "/cua-hang",
      imagePosition: "right",
      theme: "white",
    };
  }

  if (mediaLeft.type === "media_text") {
    mediaLeft.props = {
      ...mediaLeft.props,
      eyebrow: "Cam kết đồng hành",
      title: "LẮP ĐẶT CHUẨN KỸ THUẬT, BẢO HÀNH RÕ RÀNG",
      body: `Hơn 60 điểm vận hành đang sử dụng hệ thống ${BRAND.fullName}. Chúng tôi chuẩn hóa sơ đồ đấu nối an toàn điện nước và bàn giao tài liệu hướng dẫn dễ hiểu.`,
      bullets: [
        "Miễn phí lắp đặt nội thành TP.HCM & Hà Nội.",
        `Bảo hành ${BRAND.paymentPartner} 12 tháng, 1 đổi 1 lỗi kỹ thuật.`,
        "Hỗ trợ kỹ thuật trực tiếp qua hotline và Zalo 24/7.",
      ],
      ctaLabel: "Xem điểm đang vận hành",
      ctaHref: "/danh-gia",
      imagePosition: "left",
      theme: "soft",
    };
  }

  if (process.type === "process_steps") {
    process.props = {
      ...process.props,
      theme: "white",
    };
  }

  if (cta.type === "cta") {
    cta.props = {
      ...cta.props,
      eyebrow: `Liên hệ ${NAP.legalName}`,
      title: "CẦN TƯ VẤN PHƯƠNG ÁN PHÙ HỢP MẶT BẰNG?",
      description:
        "Trao đổi trực tiếp cùng đội ngũ kỹ thuật để nhận sơ đồ bố trí và dự toán chi phí sát thực tế.",
      theme: "navy",
    };
  }

  return [hero, mediaRight, mediaLeft, process, cta];
}
