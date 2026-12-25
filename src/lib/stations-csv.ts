import { formatCoordinates } from "@/lib/coordinates";
import type { Station } from "@/types/database";

/** "Vị trí" là cột để My Maps ghim: có tọa độ thì dùng tọa độ, không thì dùng địa chỉ. */
const HEADER = ["Tên điểm", "Địa chỉ", "Số khoang", "Vị trí"] as const;

function escapeCell(value: string): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return /[",]/.test(clean) ? `"${clean.replace(/"/g, '""')}"` : clean;
}

/** Tệp CSV để nhập vào Google My Maps, chỉ gồm các điểm đang hiển thị trên website. */
export function buildStationsCsv(stations: readonly Station[]): string {
  const rows = stations
    .filter((st) => st.is_active)
    .map((st) => [st.name, st.address, st.bays_count ? String(st.bays_count) : "", formatCoordinates(st) || st.address]);
  // Ký tự BOM ở đầu tệp giúp Excel và My Maps đọc đúng tiếng Việt.
  return `\uFEFF${[HEADER, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n")}\r\n`;
}
