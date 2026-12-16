import { CONTACT_DEPARTMENTS, REGIONAL_REPS } from "@/lib/default-data";
import { normalizePhoneHref } from "@/lib/page-helpers";
import type { SiteSettings } from "@/types/database";

export interface ResolvedDepartment {
  name: string;
  description: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
}

export interface ResolvedRegionalRep {
  name: string;
  region: string;
  phoneDisplay: string;
  phoneHref: string;
  zaloHref: string;
  email: string;
}

const DEFAULT_DEPT_DESC: Record<string, string> = {
  "Kinh doanh": "Tư vấn mô hình đầu tư, dự toán chi phí và báo giá trọn bộ thiết bị.",
  "Kỹ thuật & lắp đặt": "Khảo sát mặt bằng, hướng dẫn đấu nối máy 1 pha/3 pha và bảo hành.",
  "Hỗ trợ khách hàng": "Hỗ trợ vận hành 24/7, quản trị phần mềm và đối soát dòng tiền QR.",
  "Hợp tác": "Phát triển đối tác phân phối, nhượng quyền và mở rộng chuỗi điểm rửa xe.",
};

const DEFAULT_REP_REGIONS = ["Khu vực Miền Nam", "Khu vực Miền Bắc", "Khu vực Miền Trung & Toàn quốc"] as const;

export function resolveDepartments(settings: SiteSettings): ResolvedDepartment[] {
  const raw = settings.departments;
  const source = Array.isArray(raw) && raw.length > 0 ? raw : CONTACT_DEPARTMENTS;

  return source.map((entry) => {
    if (typeof entry === "string") {
      return {
        name: entry,
        description: DEFAULT_DEPT_DESC[entry] ?? "Tiếp nhận yêu cầu và phản hồi trực tiếp từ Công ty TNHH EZ Wash.",
        phoneDisplay: settings.phone_display,
        phoneHref: normalizePhoneHref(settings.phone_display),
        email: settings.email,
      };
    }
    const phone = entry.phone?.trim() || settings.phone_display;
    return {
      name: entry.name,
      description: entry.description?.trim() || DEFAULT_DEPT_DESC[entry.name] || "Tiếp nhận yêu cầu trực tiếp.",
      phoneDisplay: phone,
      phoneHref: normalizePhoneHref(phone),
      email: entry.email?.trim() || settings.email,
    };
  });
}

export function resolveRegionalReps(settings: SiteSettings): ResolvedRegionalRep[] {
  const raw = settings.regional_reps;
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((rep, idx) => {
      const phoneDisplay = rep.phone_display?.trim() || rep.phone?.trim() || settings.phone_display;
      const digits = phoneDisplay.replace(/\D/g, "") || "0818050721";
      return {
        name: rep.name,
        region: rep.region?.trim() || DEFAULT_REP_REGIONS[idx] || "Đại diện khu vực",
        phoneDisplay,
        phoneHref: `tel:${digits}`,
        zaloHref: rep.zalo_url?.trim() || settings.zalo_url || `https://zalo.me/${digits}`,
        email: rep.email?.trim() || settings.email,
      };
    });
  }

  return REGIONAL_REPS.map((rep, idx) => ({
    name: rep.name,
    region: DEFAULT_REP_REGIONS[idx] ?? "Đại diện khu vực",
    phoneDisplay: settings.phone_display,
    phoneHref: normalizePhoneHref(settings.phone_display),
    zaloHref: settings.zalo_url,
    email: settings.email,
  }));
}
