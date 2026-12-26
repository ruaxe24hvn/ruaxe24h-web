import { BRAND, NAP } from "@/lib/default-data";
import { getDefaultSystemSlides } from "@/lib/studio/registry";
import type { StudioPageRecord } from "@/lib/studio/schema";
import { SYSTEM_PAGE_SLUGS } from "@/lib/studio/system-sections";

const SEED_TIMESTAMP = "2026-12-27T00:00:00.000Z";

export const DEFAULT_SYSTEM_PAGE_SEEDS: readonly StudioPageRecord[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    slug: "/",
    title: "Trang chủ",
    page_type: "system",
    seo_title: `${BRAND.fullName} | Giải pháp rửa xe tự phục vụ thanh toán QR`,
    seo_description:
      `Hệ thống quản lý rửa xe tự phục vụ ${BRAND.paymentPartner}: khách tự quét mã QR, tiền về thẳng tài khoản chủ điểm rửa xe, theo dõi doanh thu từ xa 24/7.`,
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/"),
    published_blocks: null,
    updated_at: SEED_TIMESTAMP,
    published_at: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    slug: "/san-pham",
    title: "Sản phẩm",
    page_type: "system",
    seo_title: `Bộ điều khiển ${BRAND.paymentPartner} thanh toán QR cho máy rửa xe | ${BRAND.name}`,
    seo_description:
      `Thiết bị ${BRAND.paymentPartner} gắn trực tiếp lên máy rửa xe 1 pha hoặc 3 pha, giao và lắp đặt toàn quốc 3–5 ngày, bảo hành 12 tháng.`,
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/san-pham"),
    published_blocks: null,
    updated_at: SEED_TIMESTAMP,
    published_at: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000003",
    slug: "/cua-hang",
    title: "Cửa hàng thiết bị",
    page_type: "system",
    seo_title: `Cửa hàng thiết bị và phụ kiện rửa xe tự phục vụ | ${BRAND.fullName}`,
    seo_description:
      `Cửa hàng thiết bị chính hãng ${BRAND.paymentPartner} & EZ Wash: bộ quét mã QR, máy cao áp, bình bọt tuyết, phụ kiện lắp đặt và linh kiện thay thế. Bảo hành 12/6 tháng 1 đổi 1.`,
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/cua-hang"),
    published_blocks: null,
    updated_at: SEED_TIMESTAMP,
    published_at: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000004",
    slug: "/bai-viet",
    title: "Bài viết & Kiến thức",
    page_type: "system",
    seo_title: `Bài viết & Cẩm nang vận hành điểm rửa xe tự phục vụ | ${BRAND.fullName}`,
    seo_description:
      `Kiến thức thực tế về đầu tư điểm rửa xe tự phục vụ 24/7, lắp đặt thanh toán QR ${BRAND.paymentPartner}, tối ưu chi phí và quản lý doanh thu từ xa.`,
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/bai-viet"),
    published_blocks: null,
    updated_at: SEED_TIMESTAMP,
    published_at: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000005",
    slug: "/danh-gia",
    title: "Đánh giá khách hàng",
    page_type: "system",
    seo_title: `Đánh giá khách hàng & Điểm rửa xe vận hành thực tế | ${BRAND.fullName}`,
    seo_description:
      `Phản hồi thực tế từ các chủ điểm rửa xe tự phục vụ sử dụng hệ thống thanh toán QR ${BRAND.paymentPartner}, điểm tiêu biểu và đánh giá Google Maps.`,
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/danh-gia"),
    published_blocks: null,
    updated_at: SEED_TIMESTAMP,
    published_at: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000006",
    slug: "/lien-he",
    title: "Liên hệ & Báo giá",
    page_type: "system",
    seo_title: `Liên hệ tư vấn & lắp đặt thiết bị rửa xe tự phục vụ | ${BRAND.fullName}`,
    seo_description:
      `Liên hệ ${NAP.legalName} (${BRAND.name}) qua Hotline/Zalo ${NAP.phoneDisplay} hoặc email ${NAP.email}. 4 bộ phận hỗ trợ và 3 đại diện khu vực toàn quốc.`,
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/lien-he"),
    published_blocks: null,
    updated_at: SEED_TIMESTAMP,
    published_at: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000007",
    slug: "/chinh-sach-bao-hanh",
    title: "Chính sách bảo hành",
    page_type: "system",
    seo_title: `Chính sách bảo hành, giao hàng và thanh toán | ${BRAND.fullName}`,
    seo_description:
      `Chính sách bảo hành ${BRAND.paymentPartner} 12 tháng, thiết bị khác 6 tháng, 1 đổi 1 lỗi kỹ thuật; giao lắp đặt 3–5 ngày toàn quốc và đặt cọc 30% của ${NAP.legalName}.`,
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/chinh-sach-bao-hanh"),
    published_blocks: null,
    updated_at: SEED_TIMESTAMP,
    published_at: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000008",
    slug: "/chinh-sach-bao-mat",
    title: "Chính sách bảo mật",
    page_type: "system",
    seo_title: `Chính sách bảo mật dữ liệu cá nhân | ${BRAND.fullName}`,
    seo_description:
      `Chính sách bảo mật và xử lý dữ liệu cá nhân của ${NAP.legalName} (${BRAND.name}) tuân thủ Nghị định 13/2023/NĐ-CP.`,
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/chinh-sach-bao-mat"),
    published_blocks: null,
    updated_at: SEED_TIMESTAMP,
    published_at: null,
  },
];

const VIRTUAL_SYSTEM_IDS = new Set(DEFAULT_SYSTEM_PAGE_SEEDS.map((p) => p.id));

export function isVirtualSystemPageId(id: string): boolean {
  return VIRTUAL_SYSTEM_IDS.has(id);
}

export function getSystemPageSeedBySlug(slug: string): StudioPageRecord | null {
  const normalized = slug.trim().toLowerCase();
  return DEFAULT_SYSTEM_PAGE_SEEDS.find((p) => p.slug.toLowerCase() === normalized) ?? null;
}

/**
 * Ghép danh sách trang từ DB với 8 trang hệ thống mặc định:
 * đảm bảo đủ 8 trang hệ thống luôn hiện trong bộ chọn của Studio kể cả khi DB chưa chạy file seed mới,
 * đồng thời giữ nguyên toàn bộ trang tùy chỉnh (`page_type = 'custom'`).
 */
export function mergeWithSystemPageSeeds(
  dbPages: readonly StudioPageRecord[],
): StudioPageRecord[] {
  const bySlug = new Map<string, StudioPageRecord>();
  const customPages: StudioPageRecord[] = [];

  for (const page of dbPages) {
    const slugKey = page.slug.trim().toLowerCase();
    bySlug.set(slugKey, page);
    if (page.page_type !== "system") {
      customPages.push(page);
    }
  }

  const systemList: StudioPageRecord[] = SYSTEM_PAGE_SLUGS.map((slug) => {
    const fromDb = bySlug.get(slug.toLowerCase());
    if (fromDb) return fromDb;
    return DEFAULT_SYSTEM_PAGE_SEEDS.find((seed) => seed.slug === slug)!;
  });

  // Tránh trùng lặp nếu có bản ghi DB trùng slug hệ thống nhưng gắn nhầm page_type = 'custom'
  const systemSlugSet = new Set<string>(SYSTEM_PAGE_SLUGS);
  const filteredCustom = customPages.filter(
    (p) => !systemSlugSet.has(p.slug.trim().toLowerCase()),
  );

  return [...systemList, ...filteredCustom];
}
