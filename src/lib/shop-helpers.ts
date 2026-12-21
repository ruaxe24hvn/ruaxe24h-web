import { formatVnd, QUOTE_PREFILL_KEY } from "@/lib/page-helpers";
import type { Product } from "@/types/database";

export interface ShopCategoryDef {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  specHint: string;
  specTemplates: readonly string[];
}

export const SHOP_CATEGORIES: readonly ShopCategoryDef[] = [
  {
    id: "bo-quet-qr",
    label: "Bộ điều khiển QR BlinkPay",
    shortLabel: "Bộ quét QR",
    description: "Bộ điều khiển hệ thống rửa xe tự phục vụ BlinkPay v1, v1.2, v2 cho máy 1 pha & 3 pha.",
    specHint: "Tương thích 1 pha / 3 pha · BH 12 tháng",
    specTemplates: ["Phiên bản", "Nguồn điện", "Công suất tải tối đa", "Kết nối thanh toán", "Chuẩn chống ẩm"],
  },
  {
    id: "may-rua-xe-cao-ap",
    label: "Máy rửa xe cao áp",
    shortLabel: "Máy cao áp",
    description: "Máy rửa xe cao áp đầu bơm piston sứ bền bỉ cho điểm rửa xe 1 pha (220V) và 3 pha (380V).",
    specHint: "1 pha 220V / 3 pha 380V · BH 6 tháng",
    specTemplates: ["Công suất mô-tơ", "Điện áp", "Áp lực làm việc", "Lưu lượng nước", "Đầu bơm"],
  },
  {
    id: "bo-tao-bot-tuyet",
    label: "Bộ tạo bọt tuyết",
    shortLabel: "Bọt tuyết",
    description: "Bình bọt tuyết inox và hệ thống châm dung dịch định lượng tự động cho khoang rửa tự phục vụ.",
    specHint: "Inox 304 chống gỉ · Phun bọt mịn đều",
    specTemplates: ["Dung tích bình", "Chất liệu", "Áp suất khí nén", "Tỉ lệ pha dung dịch", "Phụ kiện kèm theo"],
  },
  {
    id: "may-nen-khi",
    label: "Máy nén khí",
    shortLabel: "Máy nén khí",
    description: "Máy nén khí dây đai và trục vít cấp hơi ổn định cho bình bọt tuyết, súng xì khô và bơm lốp.",
    specHint: "Bình tích áp lớn · Vận hành êm ổn định",
    specTemplates: ["Công suất", "Dung tích bình chứa", "Áp lực khí nén", "Lưu lượng khí", "Điện áp"],
  },
  {
    id: "may-hut-bui",
    label: "Máy hút bụi",
    shortLabel: "Máy hút bụi",
    description: "Máy hút bụi công nghiệp khô & ướt thùng inox công suất lớn phục vụ khoang chăm sóc nội thất.",
    specHint: "Hút khô & ướt · Thùng inox dung tích lớn",
    specTemplates: ["Công suất", "Dung tích thùng chứa", "Số mô-tơ", "Lưu lượng khí hút", "Độ dài ống hút"],
  },
  {
    id: "phu-kien-linh-kien",
    label: "Phụ kiện & linh kiện lắp đặt",
    shortLabel: "Phụ kiện & linh kiện",
    description: "Tay quay 360°, súng phun, dây áp lực bố thép, khớp xoay, phớt bơm, van và bo mạch thay thế.",
    specHint: "Chuẩn trạm 24/7 · Sẵn kho thay nhanh",
    specTemplates: ["Chất liệu", "Áp lực chịu tải", "Kích thước / Ren kết nối", "Chiều dài / Quy cách", "Tương thích"],
  },
] as const;

export const SHOP_QUICK_KEYWORDS: readonly string[] = [
  "BlinkPay",
  "Máy cao áp 3 pha",
  "Bọt tuyết",
  "Máy nén khí",
  "Máy hút bụi",
  "Súng phun",
];

const CATEGORY_ALIASES: Readonly<Record<string, string>> = {
  "bo-quet-qr": "bo-quet-qr",
  "may-rua-xe-cao-ap": "may-rua-xe-cao-ap",
  "bo-tao-bot-tuyet": "bo-tao-bot-tuyet",
  "may-nen-khi": "may-nen-khi",
  "may-hut-bui": "may-hut-bui",
  "phu-kien-linh-kien": "phu-kien-linh-kien",
  "phu-kien-lap-dat": "phu-kien-linh-kien",
  "linh-kien-thay-the": "phu-kien-linh-kien",
  "dich-vu-phan-mem": "bo-quet-qr",
};

/** Chuẩn hóa chuỗi tiếng Việt bỏ dấu để tìm kiếm nhanh không phân biệt dấu. */
export function normalizeViSearch(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function resolveShopCategory(product: Pick<Product, "category" | "name">): string {
  const rawCat = (product.category ?? "").trim().toLowerCase();
  if (rawCat && CATEGORY_ALIASES[rawCat]) {
    return CATEGORY_ALIASES[rawCat];
  }

  const norm = normalizeViSearch(`${product.category ?? ""} ${product.name ?? ""}`);
  if (/qr|blinkpay|bo dieu khien|bo-quet|bo-dieu-khien|quet ma|phan mem|dich vu|quan ly/.test(norm)) {
    return "bo-quet-qr";
  }
  if (/bot tuyet|tao bot|foam|binh bot/.test(norm)) {
    return "bo-tao-bot-tuyet";
  }
  if (/nen khi|may hoi|binh hoi|compressor|xi kho|bom lop/.test(norm)) {
    return "may-nen-khi";
  }
  if (/hut bui|vacuum/.test(norm)) {
    return "may-hut-bui";
  }
  if (/phu kien|linh kien|phu tung|sung|day|voi|khop|tay quay|phot|van|bo mach|lap dat|thay the|bec phun/.test(norm)) {
    return "phu-kien-linh-kien";
  }
  if (/cao ap|may rua|dau bom|piston/.test(norm)) {
    return "may-rua-xe-cao-ap";
  }
  return "may-rua-xe-cao-ap";
}

export function getShopCategoryDef(categoryId: string): ShopCategoryDef {
  return SHOP_CATEGORIES.find((c) => c.id === categoryId) ?? SHOP_CATEGORIES[1];
}

export function getShopCategoryLabel(categoryId: string): string {
  return getShopCategoryDef(categoryId).label;
}

export function getProductSku(product: Pick<Product, "sku" | "slug">): string {
  if (product.sku?.trim()) return product.sku.trim().toUpperCase();
  return product.slug.replace(/[^a-zA-Z0-9]+/g, "-").toUpperCase();
}

export function isPricedProduct(product: Pick<Product, "price">): boolean {
  return typeof product.price === "number" && Number.isFinite(product.price) && product.price > 0;
}

export function formatProductPrice(product: Pick<Product, "price" | "price_label" | "unit">): string {
  if (isPricedProduct(product)) {
    const formatted = formatVnd(product.price as number);
    const cleanUnit = product.unit?.trim();
    return cleanUnit ? `${formatted} / ${cleanUnit}` : formatted;
  }
  const label = product.price_label?.trim();
  if (label && label !== "0" && label !== "0 đ" && label.toLowerCase() !== "liên hệ") return label;
  return "Liên hệ báo giá";
}

export function getWarrantyMonths(product: Pick<Product, "warranty_months" | "category" | "name">): number {
  if (typeof product.warranty_months === "number" && product.warranty_months >= 0) {
    return product.warranty_months;
  }
  return resolveShopCategory(product) === "bo-quet-qr" ? 12 : 6;
}

/** Tạo chuỗi chỉ mục đã bỏ dấu cho sản phẩm để lọc nhiều từ khóa O(1) mỗi lần gõ. */
export function buildProductSearchText(product: Product): string {
  const cat = getShopCategoryDef(resolveShopCategory(product));
  const specParts = product.specs
    ? Object.entries(product.specs).map(([k, v]) => `${k} ${String(v ?? "")}`).join(" ")
    : "";
  return normalizeViSearch(
    [
      product.name,
      getProductSku(product),
      cat.label,
      cat.shortLabel,
      product.short_desc ?? "",
      product.description ?? "",
      specParts,
    ].join(" "),
  );
}

export function matchesProductQuery(searchIndexText: string, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const tokens = normalizedQuery.split(" ").filter(Boolean);
  for (const token of tokens) {
    if (!searchIndexText.includes(token)) return false;
  }
  return true;
}

/** Lưu thông tin sản phẩm cần đặt mua / báo giá vào sessionStorage trước khi chuyển tới /lien-he. */
export function saveProductInquiryPrefill(product: Product, quantity = 1): void {
  const qty = Math.max(1, Math.min(99, Math.round(quantity)));
  const sku = getProductSku(product);
  const unitPrice = isPricedProduct(product) ? (product.price as number) : 0;
  const subtotal = unitPrice > 0 ? unitPrice * qty : 0;
  const priceText = unitPrice > 0 ? formatVnd(unitPrice) : formatProductPrice(product);
  const estimateText = subtotal > 0 ? formatVnd(subtotal) : "Liên hệ báo giá";

  const note = [
    `Đặt mua / Báo giá thiết bị: ${product.name} (SKU: ${sku})`,
    `Số lượng: ${qty}${product.unit?.trim() ? ` ${product.unit.trim()}` : ""}`,
    `Đơn giá: ${priceText}`,
    subtotal > 0 ? `Tạm tính: ${estimateText}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const payload = {
    source: "shop_product",
    skus: [
      {
        sku,
        name: product.name,
        qty,
        price: unitPrice,
      },
    ],
    ...(subtotal > 0
      ? {
          subtotal,
          deposit_30: Math.round(subtotal * 0.3),
        }
      : {}),
    budget: estimateText,
  };

  try {
    window.sessionStorage.setItem(QUOTE_PREFILL_KEY, JSON.stringify({ note, payload }));
  } catch {
    // Bỏ qua khi trình duyệt chặn sessionStorage.
  }
}
