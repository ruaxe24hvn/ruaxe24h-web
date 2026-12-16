import { formatVnd } from "@/lib/page-helpers";
import type { Product } from "@/types/database";

export interface ShopCategoryDef {
  id: string;
  label: string;
  description: string;
}

export const SHOP_CATEGORIES: readonly ShopCategoryDef[] = [
  {
    id: "bo-quet-qr",
    label: "Bộ quét mã QR",
    description: "Bộ điều khiển thanh toán QR BlinkPay cho máy 1 pha và 3 pha.",
  },
  {
    id: "thiet-bi-tram-rua",
    label: "Thiết bị trạm rửa",
    description: "Máy rửa xe cao áp, máy tạo bọt tuyết, máy nén khí và hút bụi.",
  },
  {
    id: "phu-kien-lap-dat",
    label: "Phụ kiện lắp đặt",
    description: "Súng phun, dây áp lực bố thép, khớp xoay và bộ ống dẫn chuẩn trạm.",
  },
  {
    id: "linh-kien-thay-the",
    label: "Linh kiện thay thế",
    description: "Phớt bơm, van áp suất, bo mạch và phụ tùng thay nhanh chính hãng.",
  },
  {
    id: "dich-vu-phan-mem",
    label: "Dịch vụ phần mềm",
    description: "Gói quản lý doanh thu từ xa, phân quyền nhân sự và cảnh báo 24/7.",
  },
] as const;

export function resolveShopCategory(product: Pick<Product, "category" | "name">): string {
  const raw = `${product.category ?? ""} ${product.name ?? ""}`.toLowerCase();
  if (/linh-kien|linh kiện|phu-tung|phụ tùng|phớt|van|bo mạch|thay thế|spare/.test(raw)) {
    return "linh-kien-thay-the";
  }
  if (/phan-mem|phần mềm|dich-vu|dịch vụ|software|app|quản lý|gói cước/.test(raw)) {
    return "dich-vu-phan-mem";
  }
  if (/phu-kien|phụ kiện|súng|dây|vòi|khớp|lắp đặt|accessor/.test(raw)) {
    return "phu-kien-lap-dat";
  }
  if (/qr|blinkpay|bộ điều khiển|bo-quet|bo-dieu-khien|quét mã/.test(raw)) {
    return "bo-quet-qr";
  }
  return "thiet-bi-tram-rua";
}

export function getShopCategoryLabel(categoryId: string): string {
  return SHOP_CATEGORIES.find((c) => c.id === categoryId)?.label ?? "Thiết bị trạm rửa";
}

export function getProductSku(product: Pick<Product, "sku" | "slug">): string {
  if (product.sku?.trim()) return product.sku.trim().toUpperCase();
  return product.slug.replace(/[^a-zA-Z0-9]+/g, "-").toUpperCase();
}

export function isPricedProduct(product: Pick<Product, "price">): boolean {
  return typeof product.price === "number" && Number.isFinite(product.price) && product.price > 0;
}

export function formatProductPrice(product: Pick<Product, "price" | "price_label">): string {
  if (isPricedProduct(product)) return formatVnd(product.price as number);
  const label = product.price_label?.trim();
  if (label && label !== "0" && label !== "0 đ") return label;
  return "Liên hệ báo giá";
}

export function getWarrantyMonths(product: Pick<Product, "warranty_months" | "category" | "name">): number {
  if (typeof product.warranty_months === "number" && product.warranty_months > 0) {
    return product.warranty_months;
  }
  return resolveShopCategory(product) === "bo-quet-qr" ? 12 : 6;
}

export function buildVietQrUrl(accountNumber: string, amount: number, addInfo: string): string {
  const cleanAccount = accountNumber.replace(/\D/g, "") || "66889959568";
  const params = new URLSearchParams();
  if (amount > 0) params.set("amount", String(Math.round(amount)));
  if (addInfo.trim()) params.set("addInfo", addInfo.trim().slice(0, 60));
  return `https://img.vietqr.io/image/MB-${cleanAccount}-compact2.png?${params.toString()}`;
}
