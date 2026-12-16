/**
 * Dữ liệu mặc định Chặng 1 (đồng bộ với docs/PROJECT_SPEC.md).
 * Từ Chặng 2, dữ liệu sẽ được nạp từ Supabase và dùng tệp này làm dự phòng.
 */

export const SITE_URL = "https://ruaxe24h.vn";

export const BRAND = {
  name: "Rửa xe 24h",
  tagline: "by EZ Wash",
  fullName: "Rửa xe 24h by EZ Wash",
  paymentPartner: "BlinkPay",
  description:
    "Giải pháp trọn bộ cho điểm rửa xe tự phục vụ: bộ điều khiển BlinkPay thanh toán QR, máy rửa cao áp, bọt tuyết, máy hút bụi. Tiền về thẳng tài khoản chủ điểm rửa xe.",
  logo: "/images/logo-ruaxe24h.jpg",
  partnerLogo: "/images/logo-ezwash.png",
} as const;

/** NAP: Name - Address - Phone (thống nhất toàn site) */
export const NAP = {
  legalName: "Công ty TNHH EZ Wash",
  taxId: "0319797485",
  address:
    "Số 60, đường số 37, KĐT An Phú An Khánh, Phường Bình Trưng, TP. Hồ Chí Minh",
  street: "Số 60, đường số 37, KĐT An Phú An Khánh",
  ward: "Phường Bình Trưng",
  city: "TP. Hồ Chí Minh",
  mapsUrl: "https://maps.app.goo.gl/xaEWENpeZ6WdvzGW8",
  phoneDisplay: "0818.050.721",
  phoneE164: "+84818050721",
  phoneHref: "tel:0818050721",
  zaloHref: "https://zalo.me/0818050721",
  email: "info@ezwash.vn",
  emailHref: "mailto:info@ezwash.vn",
  officeHours: "Giờ hành chính (Thứ 2 – Thứ 7)",
  supportHours: "Hỗ trợ kỹ thuật 24/7",
} as const;

export const BANK = {
  bankName: "MB Bank",
  accountNumber: "66889959568",
  accountHolder: "Công ty TNHH EZ Wash",
} as const;

/** Link MXH: để trống = tự ẩn icon ở Footer. */
export const SOCIAL_LINKS = {
  facebook: "",
  youtube: "",
  tiktok: "",
} as const;

export type NavItem = { label: string; href: string };

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Sản phẩm", href: "/san-pham" },
  { label: "Cửa hàng", href: "/cua-hang" },
  { label: "Bài viết", href: "/bai-viet" },
  { label: "Đánh giá", href: "/danh-gia" },
  { label: "Liên hệ", href: "/lien-he" },
];

export const POLICY_LINKS: readonly NavItem[] = [
  { label: "Chính sách bảo mật", href: "/chinh-sach-bao-mat" },
  { label: "Chính sách bảo hành", href: "/chinh-sach-bao-hanh" },
];

export const HERO_STATS = [
  { value: "15.000+", label: "giao dịch/tháng" },
  { value: "100+", label: "thiết bị hoạt động" },
  { value: "60+", label: "điểm vận hành" },
] as const;

export const PRICING = [
  { name: "Bộ quét QR", price: "5.000.000 đ", unit: "/ máy", prefix: "Từ" },
  { name: "Phí duy trì", price: "50.000 đ", unit: "/ tháng", prefix: "" },
  { name: "Phí giao dịch", price: "0,8%", unit: "/ giao dịch", prefix: "" },
] as const;

export const PRODUCT_GROUPS = [
  { name: "Bộ điều khiển hệ thống rửa xe tự phục vụ", detail: "BlinkPay v1, v1.2, v2" },
  { name: "Máy rửa xe cao áp", detail: "1 pha / 3 pha" },
  { name: "Bộ tạo bọt tuyết", detail: "" },
  { name: "Máy nén khí", detail: "" },
  { name: "Máy hút bụi", detail: "" },
  { name: "Phụ kiện lắp đặt", detail: "" },
] as const;

export const POLICIES = {
  delivery: "Giao & lắp đặt 3–5 ngày toàn quốc, miễn phí nội thành TP.HCM & Hà Nội.",
  cashflow: "Tiền khách quét QR về thẳng tài khoản ngân hàng chủ điểm rửa xe ngay lập tức.",
  payment: "Đặt cọc 30% (70% sau nghiệm thu) hoặc trả trước 100% có ưu đãi.",
  warranty: "Bảo hành BlinkPay 12 tháng, sản phẩm khác 6 tháng, 1 đổi 1 lỗi kỹ thuật.",
} as const;

export const CONTACT_DEPARTMENTS = [
  "Kinh doanh",
  "Kỹ thuật & lắp đặt",
  "Hỗ trợ khách hàng",
  "Hợp tác",
] as const;

/** Đại diện khu vực: tạm dùng thông tin liên hệ chung. */
export const REGIONAL_REPS = ["Nguyễn Phú", "Nguyễn Đức", "Lý Duy"].map((name) => ({
  name,
  phoneDisplay: NAP.phoneDisplay,
  phoneHref: NAP.phoneHref,
  zaloHref: NAP.zaloHref,
  email: NAP.email,
}));

export type PageSection = {
  key: string;
  page: string;
  label: string;
  sort_order: number;
  show_desktop: boolean;
  show_mobile: boolean;
};

/** Cấu hình bật/tắt từng khối cho máy tính và di động (sẽ quản lý ở /admin). */
export const DEFAULT_PAGE_SECTIONS: readonly PageSection[] = [
  { key: "home_hero", page: "home", label: "Hero", sort_order: 1, show_desktop: true, show_mobile: true },
  { key: "home_stats", page: "home", label: "3 chỉ số", sort_order: 2, show_desktop: true, show_mobile: true },
  { key: "home_pricing", page: "home", label: "Chi phí minh bạch", sort_order: 3, show_desktop: true, show_mobile: true },
  { key: "home_products", page: "home", label: "Trọn bộ hệ thống", sort_order: 4, show_desktop: true, show_mobile: true },
  { key: "home_video", page: "home", label: "Video", sort_order: 5, show_desktop: true, show_mobile: true },
];

export function getSection(key: string): PageSection | undefined {
  return DEFAULT_PAGE_SECTIONS.find((s) => s.key === key);
}
