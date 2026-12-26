import {
  BANK,
  BRAND,
  DEFAULT_HERO_IMAGE,
  NAP,
  PRICING,
  SITE_DOMAIN,
} from "@/lib/default-data";
import {
  normalizePhoneHref,
  pickSection,
  resolveHeroStats,
  resolvePricingOverview,
} from "@/lib/page-helpers";
import type {
  StudioOverrideItem,
  StudioSystemData,
  SystemSectionKey,
  SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import { isOverrideItemArray, mergeSectionData, readStringOverride } from "@/lib/studio/system-sections";
import type { PageSectionRow, SiteSettings } from "@/types/database";

/* ─────────────────────────── Helpers tương thích key cũ ─────────────────────────── */

function str(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

function num(val: unknown, fallback = 0): number {
  return typeof val === "number" && Number.isFinite(val) ? val : fallback;
}

function bool(val: unknown, fallback = false): boolean {
  return typeof val === "boolean" ? val : fallback;
}

function strArr(val: unknown, fallback: string[] = []): string[] {
  if (Array.isArray(val) && val.every((x) => typeof x === "string")) {
    return val.map((x) => x.trim()).filter(Boolean);
  }
  return fallback;
}

function mergeArrayWithLegacy<T extends StudioOverrideItem>(
  defaultItems: T[],
  overrides: SystemSectionOverrides | undefined,
  arrayKey: string,
  legacyPatcher?: (items: T[], ov: SystemSectionOverrides) => T[],
): T[] {
  const raw = overrides?.[arrayKey];
  if (isOverrideItemArray(raw) && raw.length > 0) {
    return raw.map((item) => ({ ...item })) as T[];
  }
  if (overrides && legacyPatcher) {
    return legacyPatcher(
      defaultItems.map((item) => ({ ...item })),
      overrides,
    );
  }
  return defaultItems.map((item) => ({ ...item }));
}

/* ─────────────────────────── 1. Trang chủ (/) — 8 slide ─────────────────────────── */

export const DEFAULT_HOME_HERO_IMAGE = DEFAULT_HERO_IMAGE;

export function getHomeHeroDefaultData(settings: SiteSettings) {
  const baseStats = resolveHeroStats(settings);
  return {
    badge: settings.hero_badge || "EZ WASH × BLINKPAY",
    title: "HỆ THỐNG QUẢN LÝ RỬA XE TỰ PHỤC VỤ",
    highlightTitle: "VẬN HÀNH ĐỘC LẬP THEO DÕI TỪ XA",
    subtitle:
      settings.hero_subtitle ||
      "Khách tự quét mã QR, máy tự vận hành. Doanh thu về trực tiếp tài khoản chủ điểm rửa xe, quản lý mọi nơi trên điện thoại.",
    primaryCtaLabel: "Tính chi phí cho điểm rửa xe của tôi",
    primaryCtaHref: "#tu-van",
    secondaryCtaLabel: `Gọi ${settings.phone_display}`,
    secondaryCtaHref: normalizePhoneHref(settings.phone_display),
    heroImage: settings.hero_image_public_id?.trim() || DEFAULT_HOME_HERO_IMAGE,
    heroImageAlt:
      `Mô phỏng khoang rửa xe tự phục vụ tích hợp bộ điều khiển thanh toán QR ${BRAND.fullName}`,
    pills: [
      { icon: "qr", label: "Quét QR mọi ngân hàng" },
      { icon: "banknote", label: "Tiền về thẳng tài khoản" },
      { icon: "radio", label: "Giám sát từ xa 24/7" },
    ],
    stats: baseStats.slice(0, 3).map((item) => ({
      label: item.label,
      value: item.value,
    })),
  };
}

export function getHomeModelsDefaultData(section?: PageSectionRow) {
  const cfg = (section?.config ?? {}) as Record<string, unknown>;
  const singleDbImg = typeof cfg.single_image_public_id === "string" ? cfg.single_image_public_id : "";
  const chainDbImg = typeof cfg.chain_image_public_id === "string" ? cfg.chain_image_public_id : "";
  return {
    eyebrow: "Mô hình vận hành linh hoạt",
    title: "PHÙ HỢP MỌI QUY MÔ ĐIỂM RỬA XE",
    description:
      "Dù bắt đầu từ một máy rửa xe hay mở rộng thành chuỗi nhiều điểm, hệ thống đều dễ dàng lắp đặt và mở rộng.",
    cards: [
      {
        key: "single",
        badge: "Quy mô 1 – 5 máy",
        title: "Một hoặc vài máy rửa xe",
        description:
          "Phù hợp chủ mặt bằng muốn mở điểm rửa xe tự phục vụ hoặc nâng cấp máy sẵn có sang quét QR. Chi phí đầu tư gọn, tự động vận hành 24/7 không cần thuê thu ngân.",
        ctaLabel: "Tư vấn cho điểm rửa xe nhỏ",
        ctaHref: "#tu-van",
        image: singleDbImg,
        imageAlt: "Một hoặc vài máy rửa xe",
      },
      {
        key: "chain",
        badge: "Quy mô nhiều chi nhánh",
        title: "Chuỗi nhiều điểm rửa xe",
        description:
          "Quản lý đồng bộ hàng chục điểm rửa xe trên một tài khoản duy nhất. Theo dõi doanh thu theo từng máy, đối soát tự động và phân quyền vận hành từ xa.",
        ctaLabel: "Tư vấn giải pháp chuỗi điểm",
        ctaHref: "#tu-van",
        image: chainDbImg,
        imageAlt: "Chuỗi nhiều điểm rửa xe",
      },
    ],
  };
}

export function resolveHomeModelsData(section?: PageSectionRow, overrides?: SystemSectionOverrides) {
  const defaults = getHomeModelsDefaultData(section);
  const merged = mergeSectionData(defaults, overrides);
  merged.cards = mergeArrayWithLegacy(defaults.cards, overrides, "cards", (items, ov) =>
    items.map((item, idx) => {
      const prefix = idx === 0 ? "single" : idx === 1 ? "chain" : "";
      if (!prefix) return item;
      return {
        ...item,
        badge: readStringOverride(ov, `${prefix}Badge`) || item.badge,
        title: readStringOverride(ov, `${prefix}Title`) || item.title,
        description: readStringOverride(ov, `${prefix}Description`) || item.description,
        ctaLabel: readStringOverride(ov, `${prefix}CtaLabel`) || item.ctaLabel,
        ctaHref: readStringOverride(ov, `${prefix}CtaHref`) || item.ctaHref,
        image: readStringOverride(ov, `${prefix}Image`) || item.image,
        imageAlt: readStringOverride(ov, `${prefix}ImageAlt`) || item.imageAlt,
      };
    }),
  );
  return merged;
}

export function getHomePricingDefaultData(settings: SiteSettings) {
  const baseCards = resolvePricingOverview(settings);
  return {
    eyebrow: "Chi phí minh bạch",
    title: "BIẾT TRƯỚC MỌI KHOẢN CHI PHÍ",
    description:
      "Không phí ẩn, không giữ tiền doanh thu. Tiền khách quét QR về trực tiếp tài khoản ngân hàng chủ điểm rửa xe.",
    cards: baseCards.map((item, idx) => ({
      icon: idx === 0 ? "qr" : idx === 1 ? "server" : "percent",
      label: item.label,
      value: item.value,
      unit: item.unit,
      note: item.note,
      featured: idx === 0,
    })),
    highlights: [
      { icon: "zap", text: "Tương thích mọi máy rửa xe cao áp 1 pha và 3 pha trên thị trường." },
      { icon: "truck", text: "Giao và lắp đặt hoàn thiện trong 3–5 ngày toàn quốc." },
      { icon: "check", text: "Miễn phí chi phí lắp đặt khu vực nội thành TP.HCM và Hà Nội." },
    ],
  };
}

export function resolveHomePricingData(settings: SiteSettings, overrides?: SystemSectionOverrides) {
  const defaults = getHomePricingDefaultData(settings);
  const merged = mergeSectionData(defaults, overrides);
  merged.cards = mergeArrayWithLegacy(defaults.cards, overrides, "cards", (items, ov) =>
    items.map((item, idx) => {
      const n = idx + 1;
      return {
        ...item,
        label: readStringOverride(ov, `card${n}Label`) || item.label,
        value: readStringOverride(ov, `card${n}Value`) || item.value,
        unit: readStringOverride(ov, `card${n}Unit`) || item.unit,
        note: readStringOverride(ov, `card${n}Note`) || item.note,
      };
    }),
  );
  return merged;
}

export function getHomeJourneyDefaultData(settings: SiteSettings) {
  return {
    eyebrow: "Quy trình khép kín",
    title: "HÀNH TRÌNH TRIỂN KHAI TỪ A ĐẾN Z",
    description:
      "Mọi khâu từ thiết bị, lắp đặt, kết nối ngân hàng đến vận hành từ xa đều được chuẩn hóa đồng bộ.",
    steps: [
      {
        num: "01 / 06",
        icon: "cpu",
        title: `Thiết bị QR ${BRAND.paymentPartner}`,
        desc: "Bộ điều khiển chuyên dụng chống ẩm, tương thích máy rửa xe 1 pha và 3 pha, lắp gọn an toàn.",
      },
      {
        num: "02 / 06",
        icon: "wrench",
        title: "Lắp đặt 3–5 ngày",
        desc: "Kỹ thuật viên khảo sát, đấu nối và bàn giao vận hành toàn quốc; miễn phí nội thành TP.HCM & Hà Nội.",
      },
      {
        num: "03 / 06",
        icon: "qr",
        title: "Quét mọi app thanh toán",
        desc: "Khách mở bất kỳ ứng dụng ngân hàng hoặc ví điện tử nào để quét VietQR, không cần cài thêm app.",
      },
      {
        num: "04 / 06",
        icon: "monitor",
        title: "Phần mềm giám sát từ xa",
        desc: "Theo dõi doanh thu theo ngày/tháng, trạng thái hoạt động từng máy và điều khiển từ xa trên điện thoại.",
      },
      {
        num: "05 / 06",
        icon: "landmark",
        title: "Đối tác Bảo Kim · VietQR · VNPAY",
        desc: "Kết nối cổng thanh toán chính thống — tiền khách quét QR về trực tiếp tài khoản ngân hàng ngay lập tức.",
      },
      {
        num: "06 / 06",
        icon: "headset",
        title: "Hỗ trợ kỹ thuật 24/7",
        desc: `Đội ngũ kỹ thuật túc trực xử lý sự cố từ xa mọi khung giờ qua hotline ${settings.phone_display}.`,
      },
    ],
    ctaCard1Eyebrow: "Bắt đầu triển khai",
    ctaCard1Title: "NHẬN BÁO GIÁ LẮP ĐẶT",
    ctaCard1Description:
      "Gửi thông tin số lượng máy và khu vực để nhận phương án thiết bị cùng chi phí trọn gói trong ngày.",
    ctaCard1Label: "Nhận báo giá lắp đặt",
    ctaCard1Href: "#tu-van",
    ctaCard2Eyebrow: "Tư vấn trực tiếp",
    ctaCard2Title: "MUỐN TRAO ĐỔI NGAY?",
    ctaCard2Description:
      "Gọi trực tiếp đội ngũ kỹ thuật và kinh doanh EZ Wash để được giải đáp nhanh về máy 1 pha/3 pha và mặt bằng.",
    ctaCard2Label: `Gọi ${settings.phone_display}`,
    ctaCard2Href: normalizePhoneHref(settings.phone_display),
  };
}

export function getHomeStationsDefaultData() {
  return {
    eyebrow: "Mạng lưới thực tế toàn quốc",
    title: "60+ ĐIỂM RỬA XE ĐANG VẬN HÀNH ỔN ĐỊNH",
    description:
      `Hệ thống thanh toán QR ${BRAND.paymentPartner} đã được lắp đặt và vận hành xuyên suốt từ Bắc vào Nam, đáp ứng tốt điều kiện ngoài trời và lưu lượng cao.`,
    allFilterLabel: "Toàn quốc",
    resetMapLabel: "Đặt lại",
    emptyText: "Danh sách các điểm rửa xe tiêu biểu đang được cập nhật.",
  };
}

export function getHomeCashlessChartDefaultData() {
  return {
    eyebrow: "Xu hướng thanh toán không tiền mặt",
    title: "KHÁCH HÀNG ĐÃ SẴN SÀNG QUÉT QR MỖI NGÀY",
    description:
      "Thanh toán bằng mã QR đang trở thành thói quen mặc định tại các dịch vụ tự phục vụ, giúp chủ điểm tối ưu vận hành và doanh thu.",
    chartTitle: "Đà tăng trưởng giao dịch QR tại Việt Nam (2021 – 2026)",
    chartUnit: "Đơn vị: Chỉ số tăng trưởng",
    chartBars: [
      { year: "2021", index: 22, label: "1,0×", highlight: false },
      { year: "2022", index: 35, label: "1,6×", highlight: false },
      { year: "2023", index: 50, label: "2,4×", highlight: false },
      { year: "2024", index: 67, label: "3,6×", highlight: false },
      { year: "2025", index: 84, label: "5,2×", highlight: false },
      { year: "2026", index: 100, label: "7,5×", highlight: true },
    ],
    chartNote:
      "Ghi chú: Biểu đồ minh họa xu hướng tăng trưởng thanh toán không tiền mặt qua QR giai đoạn 2021–2026 tại Việt Nam, số liệu mang tính tham khảo thị trường.",
    metrics: [
      {
        value: "+50%/năm",
        label: "Tăng trưởng giao dịch thanh toán QR",
        desc: "Tốc độ tăng trưởng giao dịch không tiền mặt qua mã QR tại Việt Nam liên tục dẫn đầu khu vực.",
      },
      {
        value: "75%+",
        label: "Khách hàng ưu tiên quét mã QR",
        desc: "Người dùng xe máy và ô tô quen thanh toán bằng điện thoại, hạn chế mang tiền lẻ hoặc xu.",
      },
      {
        value: "60+ điểm",
        label: "Đang vận hành ổn định cùng EZ Wash",
        desc: "Chuyển đổi sang quét QR giúp giảm thất thoát tiền mặt và mở cửa tự động 24/7.",
      },
    ],
    ctaDescription:
      "Nâng cấp điểm rửa xe sang thanh toán QR ngay hôm nay để không bỏ lỡ nhóm khách hàng không dùng tiền mặt.",
    ctaLabel: "Nhận tư vấn ngay",
    ctaHref: "#tu-van",
  };
}

export function getHomeFaqDefaultData() {
  return {
    eyebrow: "Câu hỏi thường gặp",
    title: "GIẢI ĐÁP THẮC MẮC PHỔ BIẾN",
    description:
      "Tổng hợp những câu hỏi chủ điểm rửa xe thường quan tâm trước khi lắp đặt và vận hành.",
    emptyText: "Danh sách câu hỏi thường gặp đang được cập nhật.",
  };
}

export function getHomeLeadFormDefaultData() {
  return {
    eyebrow: "Tư vấn & khảo sát miễn phí",
    title: "NHẬN PHƯƠNG ÁN LẮP ĐẶT CHO ĐIỂM RỬA XE CỦA BẠN",
    description:
      `Để lại thông tin, đội ngũ kỹ thuật ${BRAND.fullName} sẽ liên hệ tư vấn cấu hình phù hợp nhất với mặt bằng và số lượng máy của bạn.`,
    hotlineCardLabel: "Hotline & Zalo tư vấn trực tiếp",
    submitLabel: "Gửi yêu cầu tư vấn miễn phí",
  };
}

/* ─────────────────────────── 2. Sản phẩm (/san-pham) — 8 slide ─────────────────────────── */

export function getProductHeroDefaultData(settings: SiteSettings) {
  return {
    badge: `Thiết bị ${BRAND.paymentPartner} · Chuẩn rửa xe tự phục vụ`,
    title: "BỘ ĐIỀU KHIỂN THANH TOÁN QR CHO MÁY RỬA XE",
    description:
      "Nâng cấp máy rửa xe 1 pha hoặc 3 pha sang vận hành tự phục vụ 24/7. Khách quét VietQR trên mọi ứng dụng ngân hàng, tiền về thẳng tài khoản chủ điểm ngay lập tức.",
    priceLabel: "Chi phí thiết bị",
    priceValue: `${PRICING[0].prefix} ${PRICING[0].price} ${PRICING[0].unit}`,
    primaryCtaLabel: "Nhận báo giá",
    primaryCtaHref: "/lien-he#form-lien-he",
    secondaryCtaLabel: "Chọn cấu hình",
    secondaryCtaHref: "#cau-hinh",
    heroImage: settings.hero_image_public_id?.trim() || DEFAULT_HOME_HERO_IMAGE,
    heroImageAlt: `Bộ điều khiển thanh toán QR ${BRAND.paymentPartner} cho máy rửa xe tự phục vụ`,
  };
}

export function getProductSystemOverviewDefaultData() {
  return {
    eyebrow: "Trọn bộ 6 thiết bị hệ thống",
    title: "HỆ THỐNG RỬA XE TỰ PHỤC VỤ ĐỒNG BỘ",
    compatNote:
      `Bộ điều khiển ${BRAND.paymentPartner} tương thích linh hoạt cả máy rửa xe 1 pha lẫn 3 pha — có thể lắp thêm cho điểm sẵn có hoặc đầu tư trọn bộ 6 nhóm thiết bị.`,
    items: [
      {
        code: "01",
        icon: "cpu",
        name: "Bộ điều khiển QR",
        tag: `${BRAND.paymentPartner} v1, v1.2, v2`,
        desc: "Hiển thị mã VietQR động, đếm thời gian rửa tự động, chống ẩm ngoài trời và kết nối quản lý từ xa.",
      },
      {
        code: "02",
        icon: "gauge",
        name: "Máy rửa xe cao áp",
        tag: "1 pha / 3 pha",
        desc: `Đáp ứng áp lực xịt rửa ổn định cho xe máy và ô tô, dễ dàng đấu nối trực tiếp với bộ điều khiển ${BRAND.paymentPartner}.`,
      },
      {
        code: "03",
        icon: "sparkles",
        name: "Bộ tạo bọt tuyết",
        tag: "Tích hợp đa chế độ",
        desc: "Phun bọt tuyết đều, tiết kiệm dung dịch, điều khiển trực tiếp từ bảng chọn chế độ trên tủ QR.",
      },
      {
        code: "04",
        icon: "wind",
        name: "Máy nén khí",
        tag: "Xì khô & cấp khí",
        desc: "Cung cấp khí nén cho hệ thống bọt tuyết và đầu xì khô sau khi rửa, vận hành bền bỉ liên tục.",
      },
      {
        code: "05",
        icon: "droplets",
        name: "Máy hút bụi",
        tag: "Chăm sóc nội thất",
        desc: "Hút bụi khô/ướt công nghiệp dành cho khoang tự phục vụ ô tô, hỗ trợ kích hoạt theo thời gian quét QR.",
      },
      {
        code: "06",
        icon: "wrench",
        name: "Phụ kiện lắp đặt",
        tag: "Đồng bộ tiêu chuẩn",
        desc: "Tay quay 360°, súng phun cao áp, dây bố thép, tủ bảo vệ và vật tư đấu nối an toàn điện nước.",
      },
    ],
  };
}

export function getProductConfiguratorDefaultData() {
  return {
    eyebrow: "Tự chọn cấu hình theo yêu cầu",
    title: "BẢNG BÁO GIÁ TỰ ĐỘNG THEO THIẾT BỊ",
    description:
      "Chủ động thêm từng thiết bị, phụ kiện và linh kiện cần dùng từ cửa hàng, điều chỉnh số lượng để hệ thống tự động tính tổng giá theo đơn giá mới nhất.",
    sheetTitle: "Phiếu dự toán cấu hình",
    sheetSubtitle: "Đơn giá đồng bộ trực tiếp từ Cửa hàng",
    addButtonLabel: "Thêm thiết bị",
    clearButtonLabel: "Xóa tất cả",
    emptyTitle: "Bảng báo giá đang trống",
    emptyDescription:
      "Nhấn nút bên dưới để chọn từng thiết bị, phụ kiện hoặc linh kiện bạn muốn lắp đặt. Hệ thống sẽ tự động tổng hợp số lượng và thành tiền.",
    emptyButtonLabel: "Thêm thiết bị / linh kiện vào báo giá",
    addMoreButtonLabel: "Thêm thiết bị / linh kiện khác",
    totalLabel: "Tổng cộng tạm tính",
    totalNote: "Đơn giá tự động cập nhật theo thông tin sản phẩm trong Cửa hàng.",
    shopButtonLabel: "Xem Cửa hàng",
    quoteButtonLabel: "Nhận báo giá chi tiết",
  };
}

export function getProductAccessoriesDefaultData() {
  return {
    eyebrow: "Thiết bị & phụ kiện đồng bộ",
    title: "PHỤ KIỆN & VẬT TƯ NỔI BẬT",
    description:
      "Đầy đủ thiết bị thay thế, linh kiện và phụ kiện chính hãng giúp điểm rửa xe vận hành bền bỉ liên tục.",
    shopCardTitle: "KHÁM PHÁ CỬA HÀNG THIẾT BỊ",
    shopCardDescription:
      "Xem đầy đủ máy cao áp, bình bọt tuyết, súng phun, dây bố thép và phụ kiện rửa xe tự phục vụ.",
    shopCtaLabel: "Vào cửa hàng",
    shopCtaHref: "/cua-hang",
  };
}

export function getProductWhyChooseDefaultData() {
  return {
    eyebrow: "Ưu thế khác biệt",
    title: "6 LÝ DO CHỦ ĐIỂM CHỌN BLINKPAY",
    description:
      "Được thiết kế riêng cho môi trường ẩm ướt ngoài trời và nhu cầu vận hành không người trực của mô hình rửa xe tự phục vụ tại Việt Nam.",
    reasons: [
      {
        num: "01",
        icon: "qr",
        title: "Quét mọi app ngân hàng & ví điện tử",
        desc: "Hỗ trợ toàn bộ ứng dụng ngân hàng tại Việt Nam và ví điện tử qua chuẩn VietQR, khách không cần cài app riêng.",
      },
      {
        num: "02",
        icon: "banknote",
        title: "Tiền về tài khoản ngay lập tức",
        desc: "Mỗi giao dịch hoàn tất được chuyển thẳng vào tài khoản ngân hàng của chủ điểm rửa xe, không giữ hộ doanh thu.",
      },
      {
        num: "03",
        icon: "monitor",
        title: "Phần mềm giám sát từ xa",
        desc: "Xem doanh thu trực tuyến, lịch sử từng lượt rửa và bật/tắt hỗ trợ khách từ xa ngay trên điện thoại.",
      },
      {
        num: "04",
        icon: "building",
        title: "Nhiều điểm trên 1 tài khoản",
        desc: "Mở rộng từ 1 máy lên chuỗi hàng chục điểm rửa xe mà vẫn theo dõi tập trung trên một bảng điều khiển duy nhất.",
      },
      {
        num: "05",
        icon: "landmark",
        title: "Đối tác Bảo Kim · VietQR · VNPAY",
        desc: "Hạ tầng kết nối trực tiếp với các cổng thanh toán uy tín, đảm bảo tốc độ xác nhận giao dịch ổn định 24/7.",
      },
      {
        num: "06",
        icon: "headset",
        title: `Bảo hành ${BRAND.paymentPartner} 12 tháng & Hỗ trợ 24/7`,
        desc: `Bảo hành chính hãng 12 tháng cho thiết bị ${BRAND.paymentPartner}, 1 đổi 1 khi lỗi kỹ thuật và đội ngũ hỗ trợ túc trực 24/7.`,
      },
    ],
  };
}

export function getProductSoftwareDefaultData() {
  return {
    eyebrow: "Phần mềm vận hành đồng bộ",
    title: "TỐI ƯU CHO CẢ KHÁCH RỬA XE LẪN CHỦ ĐIỂM",
    description:
      "Khách hàng thao tác đơn giản trong vài giây, còn chủ đầu tư kiểm soát toàn bộ điểm rửa xe từ xa.",
    sides: [
      {
        key: "customer",
        icon: "smartphone",
        badge: "Trải nghiệm tại điểm rửa",
        title: "Cho khách rửa xe",
        points: [
          "Quét mã VietQR trực tiếp bằng app ngân hàng hoặc ví điện tử sẵn có, không cần tải ứng dụng.",
          "Chọn gói thời gian linh hoạt theo nhu cầu rửa xe máy hoặc ô tô.",
          "Hiển thị thời gian còn lại rõ ràng, dễ dàng chuyển đổi chế độ nước cao áp, bọt tuyết và xì khô.",
          "Tạm dừng/tiếp tục thuận tiện trong quá trình rửa, không lo gián đoạn hay thiếu tiền lẻ.",
        ],
      },
      {
        key: "owner",
        icon: "dashboard",
        badge: "Quản trị tập trung từ xa",
        title: "Cho chủ máy",
        points: [
          "Theo dõi doanh thu theo ngày, tuần, tháng và từng khoang rửa theo thời gian thực.",
          "Nhận thông báo giao dịch thành công ngay lập tức, tiền về thẳng tài khoản ngân hàng.",
          "Kích hoạt chạy máy hoặc xử lý hỗ trợ khách từ xa qua điện thoại khi cần thiết.",
          "Quản lý nhiều điểm rửa xe trên cùng một tài khoản, phân quyền nhân sự kỹ thuật minh bạch.",
        ],
      },
    ],
  };
}

export function getProductPaymentTermsDefaultData(settings: SiteSettings) {
  return {
    eyebrow: "Thanh toán linh hoạt",
    title: "PHƯƠNG ÁN THANH TOÁN",
    description:
      `Chọn phương án thanh toán phù hợp tiến độ triển khai của bạn. Hóa đơn và hợp đồng đầy đủ theo pháp nhân ${NAP.legalName}.`,
    plan1Badge: "Phương án 1 · Linh hoạt theo tiến độ",
    plan1Title: "Đặt cọc 30% — Thanh toán 70% sau nghiệm thu",
    plan1Bullets: [
      "Đặt cọc 30% ngay khi xác nhận cấu hình và lịch lắp đặt.",
      "Thanh toán 70% còn lại sau khi lắp đặt hoàn thiện, chạy thử và nghiệm thu thực tế.",
    ],
    plan2Badge: "Phương án 2 · Ưu đãi thanh toán trước",
    plan2Title: "Thanh toán trước 100% nhận ưu đãi",
    plan2PromoText:
      settings.full_payment_promo?.trim() ||
      "Nhận ưu đãi chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh.",
    plan2Bullets: [] as string[],
    plan2Footnote:
      `Áp dụng cho đơn hàng đặt trực tiếp qua ${NAP.legalName} — xuất đầy đủ chứng từ và bảo hành 12 tháng.`,
  };
}

export function getProductFaqDefaultData() {
  return {
    eyebrow: "Câu hỏi về sản phẩm",
    title: "CÂU HỎI THƯỜNG GẶP VỀ BLINKPAY",
    description:
      "Tổng hợp những câu hỏi chủ điểm rửa xe thường quan tâm trước khi lắp đặt và vận hành.",
    emptyText: "Danh sách câu hỏi về sản phẩm đang được cập nhật.",
  };
}

/* ─────────────────────────── 3. Cửa hàng (/cua-hang) — 6 slide ─────────────────────────── */

export function getShopHeroDefaultData() {
  return {
    eyebrow: `Cửa hàng chính hãng · ${BRAND.fullName}`,
    title: "THIẾT BỊ VÀ PHỤ KIỆN CHO ĐIỂM RỬA XE",
    highlights: [
      { icon: "verified", text: `Chính hãng ${BRAND.paymentPartner} & EZ Wash` },
      { icon: "shield", text: "Bảo hành 12/6 tháng, 1 đổi 1 lỗi kỹ thuật" },
      { icon: "truck", text: "Miễn phí lắp đặt nội thành TP.HCM & Hà Nội" },
    ],
    searchPlaceholder: `Tìm bộ quét QR ${BRAND.paymentPartner}, máy cao áp, bọt tuyết hoặc mã SKU...`,
    searchButtonLabel: "Tìm thiết bị",
    quickHintLabel: "Gợi ý nhanh:",
  };
}

export function resolveShopHeroData(overrides?: SystemSectionOverrides) {
  const defaults = getShopHeroDefaultData();
  const merged = mergeSectionData(defaults, overrides);
  merged.highlights = mergeArrayWithLegacy(
    defaults.highlights,
    overrides,
    "highlights",
    (items, ov) =>
      items.map((item, idx) => ({
        ...item,
        text: readStringOverride(ov, `highlight${idx + 1}`) || item.text,
      })),
  );
  return merged;
}

export function getShopCategoriesDefaultData() {
  return {
    eyebrow: "Danh mục hệ thống rửa xe tự phục vụ",
    title: "6 NHÓM THIẾT BỊ & PHỤ KIỆN CHÍNH HÃNG",
    description:
      "Chọn từng hạng mục để lọc nhanh thiết bị tương thích cho khoang rửa xe mới hoặc nâng cấp trạm sẵn có.",
    viewAllPrefix: "Xem tất cả",
    viewGroupLabel: "Xem nhóm",
    activeFilterLabel: "Đang lọc",
  };
}

export function getShopNewArrivalsDefaultData() {
  return {
    eyebrow: "Vừa ra mắt",
    title: "SẢN PHẨM MỚI CẬP NHẬT",
    badgeLabel: "Mới",
    detailButtonLabel: "Xem chi tiết",
    orderButtonLabel: "Đặt mua",
    quoteButtonLabel: "Báo giá",
  };
}

export function getShopOrderStepsDefaultData() {
  return {
    eyebrow: "Quy trình đặt hàng nhanh gọn",
    title: "3 BƯỚC ĐẶT MUA & LẮP ĐẶT",
    steps: [
      {
        step: "Bước 01",
        icon: "bag",
        title: "Chọn sản phẩm phù hợp",
        desc: "Tra cứu theo nhóm thiết bị hoặc mã SKU, xem thông số kỹ thuật và gửi yêu cầu đặt mua / nhận báo giá trực tiếp.",
      },
      {
        step: "Bước 02",
        icon: "clipboard",
        title: "Gửi đơn & xác nhận cọc 30%",
        desc: `Điền thông tin nhận hàng, chuyển khoản đặt cọc 30% qua ${BANK.bankName} (VietQR tự động) để giữ hàng và chốt lịch.`,
      },
      {
        step: "Bước 03",
        icon: "truck",
        title: "Giao hàng & lắp đặt 3–5 ngày",
        desc: "Giao toàn quốc trong 3–5 ngày, miễn phí lắp đặt nội thành TP.HCM & Hà Nội, nghiệm thu trước khi thanh toán 70% còn lại.",
      },
    ],
  };
}

export function resolveShopOrderStepsData(overrides?: SystemSectionOverrides) {
  const defaults = getShopOrderStepsDefaultData();
  const merged = mergeSectionData(defaults, overrides);
  merged.steps = mergeArrayWithLegacy(defaults.steps, overrides, "steps", (items, ov) =>
    items.map((item, idx) => ({
      ...item,
      title: readStringOverride(ov, `step${idx + 1}Title`) || item.title,
      desc: readStringOverride(ov, `step${idx + 1}Desc`) || item.desc,
    })),
  );
  return merged;
}

export function getShopCatalogDefaultData() {
  return {
    title: "DANH MỤC THIẾT BỊ CỬA HÀNG",
    searchPlaceholder: "Tìm tên, thông số, SKU...",
    allTabLabel: "Tất cả",
    emptyTitle: "Không tìm thấy thiết bị khớp bộ lọc hiện tại",
    emptyDescription:
      `Thử bỏ dấu tiếng Việt, tìm theo mã dòng máy (ví dụ: ${BRAND.paymentPartner}, 3 pha, bọt tuyết) hoặc xem toàn bộ danh mục bên dưới.`,
    resetLabel: "Đặt lại bộ lọc",
  };
}

export function getShopFaqDefaultData() {
  return {
    eyebrow: "Hỏi đáp mua hàng",
    title: "CÂU HỎI THƯỜNG GẶP KHI ĐẶT MUA THIẾT BỊ",
    description:
      "Tổng hợp những câu hỏi chủ điểm rửa xe thường quan tâm khi đặt mua thiết bị.",
    emptyText: "Danh sách câu hỏi mua hàng đang được cập nhật.",
  };
}

/* ─────────────────────────── 4. Bài viết (/bai-viet) — 4 slide ─────────────────────────── */

export function getBlogHeroDefaultData() {
  return {
    eyebrow: "Kiến thức vận hành rửa xe tự phục vụ",
    title: "CẨM NANG ĐẦU TƯ & VẬN HÀNH TRẠM RỬA XE 24/7",
    description:
      `Tổng hợp bài viết chuyên sâu về chi phí đầu tư, kỹ thuật đấu nối ${BRAND.paymentPartner}, quản trị dòng tiền QR và kinh nghiệm thực tế từ các chủ điểm rửa xe.`,
    statPostsLabel: "Bài viết chuyên sâu",
    statTopicsLabel: "Chủ đề hệ thống",
    featuredBadge: "Bài viết nổi bật",
    featuredCtaLabel: "Đọc bài viết nổi bật",
    featuredImage: "",
    featuredImageAlt: `Bài viết nổi bật ${BRAND.name}`,
  };
}

export function getBlogTopicsDefaultData() {
  return {
    eyebrow: "Khám phá theo chủ đề",
    title: "8 CHỦ ĐỀ KIẾN THỨC CHÍNH",
    resetButtonLabel: "Xem tất cả chủ đề",
    countSuffix: "bài",
  };
}

export function getBlogRoadmapDefaultData() {
  return {
    eyebrow: "Lộ trình cho người mới tìm hiểu",
    title: "MỚI BẮT ĐẦU? ĐỌC THEO THỨ TỰ NÀY",
    description:
      "4 bài viết nền tảng giúp bạn nắm trọn mô hình, chi phí, kỹ thuật lắp đặt và cách vận hành điểm rửa xe tự phục vụ sinh lời bền vững.",
    readStepPrefix: "Đọc bước",
  };
}

export function getBlogPostGridDefaultData() {
  return {
    eyebrow: "Thư viện bài viết",
    title: "BÀI VIẾT MỚI NHẤT",
    allTabLabel: "Tất cả",
    readMoreLabel: "Đọc chi tiết",
    emptyText: "Chưa có bài viết nào trong chủ đề này.",
    viewAllButtonLabel: "Xem toàn bộ bài viết",
  };
}

/* ─────────────────────────── 5. Đánh giá (/danh-gia) — 6 slide ─────────────────────────── */

export function getReviewsHeroDefaultData(settings: SiteSettings) {
  return {
    eyebrow: "Phản hồi thực tế từ chủ điểm rửa xe",
    title: "ĐÁNH GIÁ KHÁCH HÀNG & ĐIỂM VẬN HÀNH THỰC TẾ",
    description: `Trải nghiệm thực tế từ các chủ điểm rửa xe tự phục vụ đã triển khai hệ thống thanh toán QR ${BRAND.paymentPartner} cùng ${settings.brand_name}.`,
    ratingBoxLabel: "Đánh giá trên Google Maps",
    mapsButtonLabel: "Xem hồ sơ trên Google Maps",
    mapsButtonHref: settings.maps_url,
    anchors: [
      { label: "Điểm tiêu biểu", href: "#diem-tieu-bieu", icon: "map_pin" },
      { label: "Tất cả đánh giá", href: "#tat-ca-danh-gia", icon: "quote" },
      { label: "Video", href: "#video-thuc-te", icon: "play" },
      { label: "Google Maps", href: "#google-maps", icon: "star" },
    ],
  };
}

export function getReviewsFeaturedStationsDefaultData() {
  return {
    eyebrow: "Công trình đã bàn giao",
    title: "ĐIỂM RỬA XE TIÊU BIỂU",
    description:
      "Các điểm rửa xe tự phục vụ vận hành ổn định 24/7 trên nhiều tỉnh thành, hỗ trợ chủ điểm theo dõi doanh thu trực tiếp trên điện thoại.",
    mapLinkLabel: "Bản đồ",
    emptyText: "Danh sách các điểm rửa xe tiêu biểu đang được đồng bộ từ hệ thống quản trị.",
  };
}

export function getReviewsSocialChannelsDefaultData(settings: SiteSettings) {
  return {
    eyebrow: "Kênh kết nối chính thức",
    title: `THEO DÕI & TRAO ĐỔI CÙNG ${settings.brand_name.toUpperCase()}`,
    openChannelLabel: "Mở kênh ngay",
    facebookDesc: "Cập nhật công trình lắp đặt mới và kinh nghiệm vận hành.",
    tiktokDesc: "Video thực tế tại trạm rửa xe tự phục vụ 24/7.",
    youtubeDesc: "Hướng dẫn lắp đặt, đấu nối và kiểm thử thanh toán QR.",
    zaloDesc: "Nhắn tin trực tiếp với đội ngũ tư vấn & kỹ thuật 24/7.",
  };
}

export function getReviewsListDefaultData() {
  return {
    eyebrow: "Nhận xét khách hàng",
    title: "TẤT CẢ ĐÁNH GIÁ TỪ CHỦ ĐIỂM RỬA XE",
    emptyText: "Nhận xét từ khách hàng đang được đồng bộ từ hệ thống quản trị.",
    defaultRoleLabel: "Chủ điểm rửa xe tự phục vụ",
  };
}

export function getReviewsVideosDefaultData() {
  return {
    eyebrow: "Video thực tế tại trạm",
    title: "VIDEO VẬN HÀNH & BÀN GIAO",
  };
}

export function getReviewsGoogleMapsDefaultData(settings: SiteSettings) {
  return {
    eyebrow: "Xác thực vị trí & đánh giá trên Google Maps",
    title: "GHÉ THĂM VĂN PHÒNG HOẶC TRẢI NGHIỆM TRẠM MẪU THỰC TẾ",
    description: `${settings.legal_name} — ${settings.address}. Đặt lịch xem trực tiếp bộ điều khiển QR ${BRAND.paymentPartner} và nhận tư vấn phương án đầu tư cho mặt bằng của bạn.`,
    mapsButtonLabel: "Mở trên Google Maps",
    mapsButtonHref: settings.maps_url,
    consultButtonLabel: "Đặt lịch tư vấn miễn phí",
    consultButtonHref: "/lien-he",
    hotlineLabelPrefix: "Hotline & Zalo:",
  };
}

/* ─────────────────────────── 6. Liên hệ (/lien-he) — 5 slide ─────────────────────────── */

export function getContactInfoCardsDefaultData(settings: SiteSettings) {
  return {
    eyebrow: `Kết nối trực tiếp cùng ${settings.legal_name}`,
    title: "LIÊN HỆ TƯ VẤN & LẮP ĐẶT HỆ THỐNG RỬA XE 24H",
    description:
      `Đội ngũ kinh doanh và kỹ thuật luôn sẵn sàng hỗ trợ dự toán chi phí, khảo sát mặt bằng và tư vấn lắp đặt thiết bị QR ${BRAND.paymentPartner} trên toàn quốc.`,
    phoneCardTitle: "Điện thoại & Zalo",
    phoneCaption: "Tư vấn nhanh qua cuộc gọi hoặc Zalo",
    emailCardTitle: "Email chính thức",
    emailCaption: "Tiếp nhận hồ sơ báo giá & hợp tác",
    addressCardTitle: "Địa chỉ văn phòng",
    hoursCardTitle: "Giờ làm việc",
  };
}

export function getContactDepartmentsDefaultData() {
  return {
    eyebrow: "Phân luồng hỗ trợ nhanh",
    title: "4 BỘ PHẬN TIẾP NHẬN YÊU CẦU",
  };
}

export function getContactRegionalRepsDefaultData() {
  return {
    eyebrow: "Đồng hành tận nơi",
    title: "ĐẠI DIỆN KHU VỰC",
    description:
      "Liên hệ trực tiếp phụ trách khu vực để được tư vấn mặt bằng, lịch giao hàng và lắp đặt trọn gói.",
    hotlineLabelPrefix: "Hotline phụ trách:",
    callButtonLabel: "Gọi ngay",
    zaloButtonLabel: "Nhắn Zalo",
  };
}

export function getContactOfficeMapDefaultData(settings: SiteSettings) {
  return {
    eyebrow: "Văn phòng chính thức",
    title: `BẢN ĐỒ VĂN PHÒNG ${settings.legal_name.toUpperCase()}`,
    taxIdPrefix: "Mã số thuế:",
    addressLabel: "Địa chỉ trụ sở",
    directionsLabel: "Mở chỉ đường trên Google Maps",
    directionsHref: settings.maps_url,
  };
}

export function getContactLeadFormDefaultData() {
  return {
    eyebrow: "Gửi yêu cầu trực tuyến",
    title: "ĐỂ LẠI THÔNG TIN — ĐỘI NGŨ PHẢN HỒI NGAY",
    description:
      "Chọn bộ phận cần trao đổi và mô tả nhu cầu của bạn. Chúng tôi tiếp nhận yêu cầu trực tiếp và phản hồi trong giờ làm việc, hỗ trợ kỹ thuật 24/7.",
    hotlineCardLabel: "Hotline & Zalo tư vấn trực tiếp",
    submitLabel: "Gửi thông tin liên hệ",
  };
}

/* ─────────────────────────── 7. Chính sách bảo hành — 3 slide ─────────────────────────── */

export function getWarrantyPolicyHeaderDefaultData(settings: SiteSettings) {
  return {
    breadcrumbHome: "Trang chủ",
    breadcrumbCurrent: "Chính sách bảo hành",
    eyebrow: "Cam kết chất lượng & hậu mãi",
    title: "Chính sách bảo hành, giao hàng và thanh toán",
    description: `Chính sách thống nhất áp dụng cho toàn bộ bộ điều khiển QR ${BRAND.paymentPartner}, thiết bị trạm rửa và phụ kiện do ${settings.legal_name} cung cấp.`,
  };
}

export function getWarrantyPolicyTermsDefaultData(settings: SiteSettings) {
  return {
    clauses: [
      {
        title: "1. Thời hạn bảo hành và chính sách 1 đổi 1",
        body: `Bộ điều khiển thanh toán QR ${BRAND.paymentPartner} được bảo hành chính hãng 12 tháng. Các thiết bị và phụ kiện khác trong hệ thống trạm rửa xe tự phục vụ được bảo hành 6 tháng. Trong thời hạn bảo hành, áp dụng chính sách 1 đổi 1 khi phát sinh lỗi kỹ thuật từ nhà sản xuất nhằm đảm bảo điểm rửa xe vận hành liên tục không gián đoạn.`,
      },
      {
        title: "2. Điều kiện áp dụng và trường hợp ngoài phạm vi bảo hành",
        body: `Sản phẩm được bảo hành miễn phí khi còn thời hạn bảo hành, có đầy đủ tem hoặc số seri xác thực từ ${NAP.legalName} và hư hỏng do lỗi linh kiện hoặc sản xuất. Bảo hành không áp dụng đối với hư hỏng do đấu nối sai điện áp không theo hướng dẫn kỹ thuật, va đập cơ học mạnh, ngập nước vượt chuẩn bảo vệ, thiên tai hoặc tự ý tháo mở can thiệp bo mạch khi chưa có xác nhận của kỹ thuật viên.`,
      },
      {
        title: "3. Chính sách giao hàng và lắp đặt toàn quốc",
        body: "Thời gian giao hàng và triển khai lắp đặt từ 3–5 ngày làm việc trên toàn quốc kể từ ngày xác nhận đơn hàng và hoàn tất đặt cọc. Miễn phí hoàn toàn chi phí giao nhận và lắp đặt tại khu vực nội thành TP. Hồ Chí Minh và Hà Nội. Với các tỉnh thành khác, đội ngũ kỹ thuật thông báo chi phí vận chuyển minh bạch trước khi chốt đơn.",
      },
      {
        title: "4. Chính sách thanh toán và tài khoản nhận cọc chính thức",
        body: `Khách hàng có thể lựa chọn đặt cọc 30% giá trị đơn hàng để giữ thiết bị và chốt lịch lắp đặt, thanh toán 70% còn lại ngay sau khi hoàn tất chạy thử và nghiệm thu thực tế; hoặc thanh toán trước 100% để hưởng ưu đãi theo chính sách hiện hành. Tài khoản ngân hàng chính thức duy nhất: ${settings.bank_name} · STK ${settings.bank_account_number} · Chủ tài khoản: ${settings.bank_account_holder}.`,
      },
      {
        title: "5. Quy trình tiếp nhận bảo hành & hỗ trợ kỹ thuật 24/7",
        body: `Khi cần hỗ trợ kỹ thuật hoặc kích hoạt bảo hành 1 đổi 1, quý khách liên hệ trực tiếp Hotline/Zalo ${settings.phone_display} hoặc email ${settings.email}. Kỹ thuật viên hỗ trợ kiểm tra từ xa 24/7, xác minh tình trạng thiết bị và gửi thiết bị đổi mới hoặc linh kiện thay thế nhanh nhất đến trạm.`,
      },
    ],
  };
}

export function resolveWarrantyPolicyTermsData(
  settings: SiteSettings,
  overrides?: SystemSectionOverrides,
) {
  const defaults = getWarrantyPolicyTermsDefaultData(settings);
  const clauses = mergeArrayWithLegacy(defaults.clauses, overrides, "clauses", (items, ov) =>
    items.map((item, idx) => ({
      ...item,
      title: readStringOverride(ov, `clause${idx + 1}Title`) || item.title,
      body: readStringOverride(ov, `clause${idx + 1}Body`) || item.body,
    })),
  );
  return { clauses };
}

export function getWarrantyPolicyFooterDefaultData() {
  return {
    footerTitle: "Trung tâm bảo hành & hỗ trợ kỹ thuật",
    hotlineLabel: "Hotline/Zalo 24/7:",
    supportNote: "",
  };
}

/* ─────────────────────────── 8. Chính sách bảo mật — 3 slide ─────────────────────────── */

export function getPrivacyPolicyHeaderDefaultData(settings: SiteSettings) {
  return {
    breadcrumbHome: "Trang chủ",
    breadcrumbCurrent: "Chính sách bảo mật dữ liệu cá nhân",
    eyebrow: "Pháp lý & Bảo mật",
    title: "Chính sách bảo mật dữ liệu cá nhân",
    description: `Áp dụng cho mọi khách hàng, đối tác truy cập và gửi thông tin trên hệ thống website chính thức của ${settings.brand_name} ${settings.brand_tagline}.`,
  };
}

export function getPrivacyPolicyTermsDefaultData(settings: SiteSettings) {
  return {
    clauses: [
      {
        title: "1. Đơn vị kiểm soát và xử lý dữ liệu cá nhân",
        body: `Website ${SITE_DOMAIN} do ${settings.legal_name} (Mã số thuế: ${settings.tax_id}, địa chỉ: ${settings.address}) trực tiếp quản lý và vận hành. Chúng tôi cam kết bảo vệ dữ liệu cá nhân của khách hàng tuân thủ quy định pháp luật Việt Nam hiện hành, bao gồm Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.`,
      },
      {
        title: "2. Loại dữ liệu cá nhân được thu thập",
        body: "Khi quý khách gửi biểu mẫu tư vấn, yêu cầu báo giá, đặt hàng thiết bị hoặc liên hệ hỗ trợ, chúng tôi chỉ thu thập các thông tin cần thiết gồm: họ và tên, số điện thoại, địa chỉ email (nếu cung cấp), tỉnh/thành phố lắp đặt, bộ phận cần liên hệ và nội dung nhu cầu kỹ thuật hoặc danh sách thiết bị quan tâm.",
      },
      {
        title: "3. Mục đích xử lý dữ liệu",
        body: "Dữ liệu cá nhân chỉ được sử dụng cho các mục đích minh bạch sau: liên hệ tư vấn mô hình đầu tư và gửi báo giá; xác nhận đơn hàng, giao vận và lắp đặt thiết bị; cung cấp dịch vụ bảo hành, bảo trì kỹ thuật 24/7; xuất hóa đơn, hợp đồng và thực hiện nghĩa vụ pháp lý liên quan.",
      },
      {
        title: "4. Phạm vi chia sẻ và cam kết không mua bán dữ liệu",
        body: `${settings.legal_name} tuyệt đối không bán, cho thuê hoặc trao đổi dữ liệu cá nhân của khách hàng cho bên thứ ba vì mục đích thương mại. Dữ liệu chỉ được chia sẻ ở mức tối thiểu với đơn vị vận chuyển hoặc kỹ thuật viên lắp đặt được ủy quyền khi cần bàn giao thiết bị tại địa điểm của khách hàng.`,
      },
      {
        title: "5. Thời gian lưu trữ và biện pháp bảo mật",
        body: "Thông tin khách hàng được lưu trữ trong suốt thời gian tư vấn, thực hiện hợp đồng, thời hạn bảo hành thiết bị và theo thời hạn lưu trữ chứng từ kế toán theo quy định pháp luật. Toàn bộ dữ liệu truyền tải trên website được mã hóa qua giao thức HTTPS và phân quyền kiểm soát truy cập nội bộ chặt chẽ.",
      },
      {
        title: "6. Quyền của khách hàng đối với dữ liệu cá nhân",
        body: `Quý khách có toàn quyền yêu cầu truy cập, chỉnh sửa, rút lại sự đồng ý hoặc yêu cầu xóa dữ liệu cá nhân đã gửi cho chúng tôi bất kỳ lúc nào thông qua email ${settings.email} hoặc Hotline/Zalo ${settings.phone_display}. Chúng tôi cam kết tiếp nhận và xử lý yêu cầu trong thời hạn sớm nhất theo quy định.`,
      },
    ],
  };
}

export function resolvePrivacyPolicyTermsData(
  settings: SiteSettings,
  overrides?: SystemSectionOverrides,
) {
  const defaults = getPrivacyPolicyTermsDefaultData(settings);
  const clauses = mergeArrayWithLegacy(defaults.clauses, overrides, "clauses", (items, ov) =>
    items.map((item, idx) => ({
      ...item,
      title: readStringOverride(ov, `clause${idx + 1}Title`) || item.title,
      body: readStringOverride(ov, `clause${idx + 1}Body`) || item.body,
    })),
  );
  return { clauses };
}

export function getPrivacyPolicyFooterDefaultData() {
  return {
    footerTitle: "Đầu mối tiếp nhận yêu cầu về dữ liệu cá nhân",
    hotlineLabel: "Hotline/Zalo:",
    supportNote: "",
  };
}

/* ─────────────────────────── Dispatcher cho Inspector / Registry ─────────────────────────── */

export function getSystemSectionDefaultData(
  sectionKey: SystemSectionKey,
  systemData: StudioSystemData,
): Record<string, unknown> {
  const { settings } = systemData;
  switch (sectionKey) {
    case "home.hero":
      return getHomeHeroDefaultData(settings);
    case "home.models": {
      const modelsSec = systemData.homeSections
        ? pickSection(systemData.homeSections, "home", "models")
        : undefined;
      return getHomeModelsDefaultData(modelsSec);
    }
    case "home.pricing":
      return getHomePricingDefaultData(settings);
    case "home.journey":
      return getHomeJourneyDefaultData(settings);
    case "home.stations":
      return getHomeStationsDefaultData();
    case "home.cashless_chart":
      return getHomeCashlessChartDefaultData();
    case "home.faq":
      return getHomeFaqDefaultData();
    case "home.lead_form":
      return getHomeLeadFormDefaultData();
    case "product.hero":
      return getProductHeroDefaultData(settings);
    case "product.system_overview":
      return getProductSystemOverviewDefaultData();
    case "product.configurator":
      return getProductConfiguratorDefaultData();
    case "product.accessories":
      return getProductAccessoriesDefaultData();
    case "product.why_choose":
      return getProductWhyChooseDefaultData();
    case "product.software":
      return getProductSoftwareDefaultData();
    case "product.payment_terms":
      return getProductPaymentTermsDefaultData(settings);
    case "product.faq":
      return getProductFaqDefaultData();
    case "shop.hero":
      return getShopHeroDefaultData();
    case "shop.categories":
      return getShopCategoriesDefaultData();
    case "shop.new_arrivals":
      return getShopNewArrivalsDefaultData();
    case "shop.order_steps":
      return getShopOrderStepsDefaultData();
    case "shop.catalog":
      return getShopCatalogDefaultData();
    case "shop.faq":
      return getShopFaqDefaultData();
    case "blog.hero":
      return getBlogHeroDefaultData();
    case "blog.topics":
      return getBlogTopicsDefaultData();
    case "blog.roadmap":
      return getBlogRoadmapDefaultData();
    case "blog.post_grid":
      return getBlogPostGridDefaultData();
    case "reviews.hero":
      return getReviewsHeroDefaultData(settings);
    case "reviews.featured_stations":
      return getReviewsFeaturedStationsDefaultData();
    case "reviews.social_channels":
      return getReviewsSocialChannelsDefaultData(settings);
    case "reviews.list":
      return getReviewsListDefaultData();
    case "reviews.videos":
      return getReviewsVideosDefaultData();
    case "reviews.google_maps":
      return getReviewsGoogleMapsDefaultData(settings);
    case "contact.info_cards":
      return getContactInfoCardsDefaultData(settings);
    case "contact.departments":
      return getContactDepartmentsDefaultData();
    case "contact.regional_reps":
      return getContactRegionalRepsDefaultData();
    case "contact.office_map":
      return getContactOfficeMapDefaultData(settings);
    case "contact.lead_form":
      return getContactLeadFormDefaultData();
    case "policy_warranty.header":
      return getWarrantyPolicyHeaderDefaultData(settings);
    case "policy_warranty.terms":
      return getWarrantyPolicyTermsDefaultData(settings);
    case "policy_warranty.footer":
      return getWarrantyPolicyFooterDefaultData();
    case "policy_privacy.header":
      return getPrivacyPolicyHeaderDefaultData(settings);
    case "policy_privacy.terms":
      return getPrivacyPolicyTermsDefaultData(settings);
    case "policy_privacy.footer":
      return getPrivacyPolicyFooterDefaultData();
  }
}

export { str as readItemString, num as readItemNumber, bool as readItemBoolean, strArr as readItemStringArray };
