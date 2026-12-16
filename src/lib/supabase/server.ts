import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  const valid =
    url.startsWith("http") &&
    !url.includes("YOUR_PROJECT_ID") &&
    anonKey.length > 0 &&
    !anonKey.includes("YOUR_SUPABASE_ANON_KEY");

  return valid ? { url, anonKey } : null;
}

/**
 * Supabase Server Client dùng `@supabase/ssr` (có đọc/ghi cookie phiên Auth).
 * Dùng cho trang `/admin`, Server Actions và Route Handlers cần xác thực.
 */
export async function createSupabaseServer() {
  const config = getSupabaseConfig();
  if (!config) return null;

  const cookieStore = await cookies();

  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Bỏ qua khi gọi từ Server Component (không được ghi cookie trực tiếp).
        }
      },
    },
  });
}

/**
 * Client công khai không đọc `cookies()`, an toàn dùng trong `"use cache"`
 * và prerender cho các truy vấn chỉ đọc dữ liệu public.
 */
export function createSupabasePublic() {
  const config = getSupabaseConfig();
  if (!config) return null;

  return createClient(config.url, config.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
