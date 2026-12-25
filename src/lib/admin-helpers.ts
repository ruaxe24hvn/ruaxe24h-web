import type { AddonPricingType, Lead } from "@/types/database";

export const ADMIN_INPUT =
  "min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink placeholder:text-slate-400 transition-colors duration-200 focus:border-accent focus:outline-none";

export const ADMIN_LABEL = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy";

export const ADMIN_CARD = "rounded-2xl border border-line bg-white p-5 shadow-sm";

export const ADMIN_BTN_SECONDARY =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors duration-200 hover:bg-surface-alt";

export const ADMIN_BTN_DANGER =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors duration-200 hover:bg-red-100";

const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const YT_URL_RE = /(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

/** Chuyển chuỗi tiếng Việt có dấu thành slug chuẩn URL. */
export function slugifyVi(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Tách YouTube Video ID (11 ký tự) từ link dán vào hoặc ID trực tiếp. */
export function extractYouTubeVideoId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (YT_ID_RE.test(raw)) return raw;
  const match = YT_URL_RE.exec(raw);
  return match?.[1] ?? null;
}

export const PRICING_TYPE_META: Record<AddonPricingType, { label: string; unit: string }> = {
  per_machine: { label: "Theo số máy (/ máy)", unit: "/ máy" },
  one_time: { label: "Một lần (/ lần)", unit: "/ lần" },
  monthly: { label: "Định kỳ tháng (/ tháng)", unit: "/ tháng" },
};

export function inferPricingType(unit?: string | null, explicit?: AddonPricingType | null): AddonPricingType {
  if (explicit === "per_machine" || explicit === "one_time" || explicit === "monthly") return explicit;
  const lower = (unit ?? "").toLowerCase();
  if (lower.includes("tháng") || lower.includes("month")) return "monthly";
  if (lower.includes("máy") || lower.includes("machine")) return "per_machine";
  return "one_time";
}

/** Tách ghi chú văn bản và JSON payload (cấu hình máy / danh sách thiết bị) của Lead. */
export function parseLeadDetails(lead: Pick<Lead, "message" | "payload">): {
  cleanNote: string;
  payload: Record<string, unknown> | null;
} {
  const rawMsg = (lead.message ?? "").trim();
  let parsedPayload: Record<string, unknown> | null =
    lead.payload && typeof lead.payload === "object" && !Array.isArray(lead.payload)
      ? lead.payload
      : null;

  let cleanNote = rawMsg;
  const marker = /(?:^|\n---\n)(Đơn hàng|Cấu hình):\s*(\{[\s\S]*\})\s*$/;
  const match = marker.exec(rawMsg);
  if (match) {
    cleanNote = rawMsg.slice(0, match.index).trim();
    if (!parsedPayload) {
      try {
        const obj = JSON.parse(match[2]) as unknown;
        if (obj && typeof obj === "object" && !Array.isArray(obj)) {
          parsedPayload = obj as Record<string, unknown>;
        }
      } catch {
        // Giữ nguyên raw message nếu JSON bị cắt ngắn.
      }
    }
  }

  return { cleanNote, payload: parsedPayload };
}

export function formatDateTimeVi(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** Chuẩn hóa đường dẫn đích nội bộ trong khu vực `/admin` (chặn open redirect & vòng lặp `/admin/login`). */
export function resolveSafeAdminNext(rawNext?: string | null): string {
  const candidate = rawNext?.trim() ?? "";
  if (!candidate) return "/admin";
  if (
    !candidate.startsWith("/admin") ||
    candidate.startsWith("//") ||
    candidate.includes("\\")
  ) {
    return "/admin";
  }
  const pathOnly = candidate.split(/[?#]/)[0] ?? "";
  if (pathOnly !== "/admin" && !pathOnly.startsWith("/admin/")) {
    return "/admin";
  }
  if (pathOnly === "/admin/login" || pathOnly.startsWith("/admin/login/")) {
    return "/admin";
  }
  return candidate;
}
