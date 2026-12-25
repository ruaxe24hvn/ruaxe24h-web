import { parseCoordinates, type Coordinates } from "@/lib/coordinates";

const ALLOWED_HOSTS = new Set(["maps.app.goo.gl", "goo.gl", "maps.google.com", "www.google.com", "google.com", "www.google.com.vn"]);
const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 6000;

/** Lấy tọa độ từ link Google Maps, kể cả link rút gọn. Chỉ gọi tới máy chủ Google, từng bước chuyển hướng đều được kiểm tra. */
export async function resolveMapsLink(link: string): Promise<Coordinates | null> {
  let current = link.trim();
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const found = parseCoordinates(current);
      if (found) return found;
      const url = new URL(current);
      if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname)) return null;
      const res = await fetch(url, { redirect: "manual", signal, cache: "no-store" });
      const next = res.headers.get("location");
      if (!next) return null;
      current = new URL(next, url).href;
    }
  } catch {
    // Link sai định dạng hoặc Google không phản hồi: coi như không lấy được tọa độ.
  }
  return null;
}
