export interface Coordinates {
  lat: number;
  lng: number;
}

/** Khung bao Việt Nam, gồm cả Hoàng Sa và Trường Sa, để chặn tọa độ gõ nhầm hoặc đảo ngược. */
const VIETNAM = { south: 6, north: 24, west: 101, east: 118 };

const NUM = String.raw`(-?\d{1,3}(?:\.\d+)?)`;
/** Xếp theo độ chính xác: vị trí ghim, tọa độ được tìm, rồi mới tới tâm khung nhìn. */
const PATTERNS = [
  new RegExp(`!3d${NUM}!4d${NUM}`, "g"),
  new RegExp(`[?&](?:q|query|ll|destination)=(?:loc:)?${NUM},[\\s+]*${NUM}(?=&|#|$)`, "g"),
  new RegExp(`/(?:search|place|dir/)/?${NUM},[\\s+]*${NUM}(?=[/?]|$)`, "g"),
  new RegExp(`@${NUM},${NUM}`, "g"),
  new RegExp(`^\\s*\\(?${NUM}\\s*,\\s*${NUM}\\)?\\s*$`, "g"),
];

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** Đọc tọa độ dạng "10.80, 106.74" hoặc trong link Google Maps đầy đủ. Không có thì trả về null. */
export function parseCoordinates(text: string): Coordinates | null {
  const source = safeDecode(text);
  for (const pattern of PATTERNS) {
    const match = [...source.matchAll(pattern)].at(-1);
    if (!match) continue;
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (lat >= VIETNAM.south && lat <= VIETNAM.north && lng >= VIETNAM.west && lng <= VIETNAM.east) return { lat, lng };
  }
  return null;
}

export function formatCoordinates(source: { lat?: number | null; lng?: number | null }): string {
  return typeof source.lat === "number" && typeof source.lng === "number" ? `${source.lat}, ${source.lng}` : "";
}
