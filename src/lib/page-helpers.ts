import { HERO_STATS, NAP, PRICING } from "@/lib/default-data";
import type { HeroStat, PageSectionRow, PageSectionsMap, PricingAddon, SiteSettings } from "@/types/database";

export interface PricingCardItem {
  label: string;
  value: string;
  unit: string;
  note: string;
}

export const ADDON_GROUPS = ["Tất cả", "Thanh toán", "Phần mềm", "Lắp đặt", "Thiết bị"] as const;
export type AddonGroup = (typeof ADDON_GROUPS)[number];
export const QUOTE_PREFILL_KEY = "ruaxe24h_quote_prefill";

/** Tìm cấu hình SectionGate theo nhiều quy ước key (`home_hero`, `hero`, `home/hero`). */
export function pickSection(
  sections: PageSectionsMap,
  page: string,
  name: string,
): PageSectionRow | undefined {
  return sections[`${page}_${name}`] ?? sections[name] ?? sections[`${page}/${name}`];
}

export function normalizePhoneHref(phoneDisplay: string): string {
  const digits = phoneDisplay.replace(/\D/g, "");
  return digits ? `tel:${digits}` : NAP.phoneHref;
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(amount))} đ`;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Đọc 3 chỉ số Hero từ `site_settings.stats` hoặc `site_settings.hero_stats`. */
export function resolveHeroStats(settings: SiteSettings): readonly HeroStat[] {
  const raw = settings.stats;
  if (Array.isArray(raw) && raw.length > 0) {
    const valid = raw.filter((s): s is HeroStat => Boolean(s?.value && s?.label));
    if (valid.length > 0) return valid;
  }
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const map = raw as Record<string, string>;
    const entries: HeroStat[] = [
      { value: map.transactions || map.giao_dich || HERO_STATS[0].value, label: HERO_STATS[0].label },
      { value: map.devices || map.thiet_bi || HERO_STATS[1].value, label: HERO_STATS[1].label },
      { value: map.stations || map.diem || HERO_STATS[2].value, label: HERO_STATS[2].label },
    ];
    return entries;
  }
  if (settings.hero_stats?.length) return settings.hero_stats;
  return HERO_STATS;
}

const DEFAULT_OVERVIEW_NOTES = [
  "Trọn bộ thiết bị QR BlinkPay gắn trực tiếp lên máy 1 pha hoặc 3 pha.",
  "Phí phần mềm quản lý từ xa, theo dõi doanh thu và trạng thái từng máy.",
  "Phí cổng thanh toán tự động qua Bảo Kim, VietQR và VNPAY.",
] as const;

/** Đọc 3 thẻ chi phí Trang chủ từ `site_settings.pricing` (hỗ trợ cả dạng mảng lẫn object). */
export function resolvePricingOverview(settings: SiteSettings): PricingCardItem[] {
  const fallback: PricingCardItem[] = PRICING.map((p, idx) => ({
    label: p.name,
    value: p.prefix ? `${p.prefix} ${p.price}` : p.price,
    unit: p.unit,
    note: DEFAULT_OVERVIEW_NOTES[idx] ?? "",
  }));

  const raw = settings.pricing;
  if (!raw) return fallback;

  if (Array.isArray(raw) && raw.length > 0) {
    const mapped = raw
      .map((item, idx): PricingCardItem | null => {
        if (!item || typeof item !== "object") return null;
        const r = item as Record<string, unknown>;
        const label = String(r.name ?? r.label ?? r.title ?? fallback[idx]?.label ?? "").trim();
        const value = String(r.value ?? r.price_label ?? r.price ?? fallback[idx]?.value ?? "").trim();
        const unit = String(r.unit ?? fallback[idx]?.unit ?? "").trim();
        const note = String(r.description ?? r.note ?? DEFAULT_OVERVIEW_NOTES[idx] ?? "").trim();
        return label && value ? { label, value, unit, note } : null;
      })
      .filter((x): x is PricingCardItem => x !== null);
    if (mapped.length > 0) return mapped;
  }

  if (typeof raw === "object" && !Array.isArray(raw)) {
    const r = raw as Record<string, unknown>;
    const str = (keys: string[], fb: string) => {
      for (const k of keys) {
        const v = r[k];
        if (typeof v === "string" && v.trim()) return v.trim();
        if (typeof v === "number") return k.includes("fee") || k.includes("percent") ? `${v}%` : formatVnd(v);
      }
      return fb;
    };
    return [
      { label: fallback[0].label, value: str(["qr_device", "device_price", "hardware", "bo_quet_qr"], fallback[0].value), unit: "/ máy", note: fallback[0].note },
      { label: fallback[1].label, value: str(["maintenance", "monthly_fee", "phi_duy_tri"], fallback[1].value), unit: "/ tháng", note: fallback[1].note },
      { label: fallback[2].label, value: str(["transaction_fee", "tx_fee", "phi_giao_dich"], fallback[2].value), unit: "/ giao dịch", note: fallback[2].note },
    ];
  }

  return fallback;
}

/** Chuẩn hóa nhóm tùy chọn thêm trong cấu hình sản phẩm. */
export function resolveAddonGroup(addon: PricingAddon): Exclude<AddonGroup, "Tất cả"> {
  const raw = `${addon.category ?? ""} ${addon.group ?? ""}`.toLowerCase();
  if (raw.includes("thanh") || raw.includes("pay")) return "Thanh toán";
  if (raw.includes("phần mềm") || raw.includes("phan-mem") || raw.includes("soft")) return "Phần mềm";
  if (raw.includes("lắp") || raw.includes("lap-dat") || raw.includes("install")) return "Lắp đặt";
  if (raw.includes("thiết bị") || raw.includes("thiet-bi") || raw.includes("equip") || raw.includes("hard")) {
    return "Thiết bị";
  }

  const name = addon.name.toLowerCase();
  if (/qr|thanh toán|ngân hàng|ví|thẻ|xu/.test(name)) return "Thanh toán";
  if (/phần mềm|quản lý|báo cáo|app|giám sát|tài khoản/.test(name)) return "Phần mềm";
  if (/lắp đặt|thi công|vận chuyển|khảo sát|tỉnh|dây/.test(name)) return "Lắp đặt";
  return "Thiết bị";
}
