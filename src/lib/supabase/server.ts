import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseEnvConfig } from "@/lib/supabase/env";

export function getSupabaseConfig() {
  return getSupabaseEnvConfig();
}

/**
 * Supabase Server Client dùng `@supabase/ssr` (có đọc/ghi cookie phiên Auth).
 * Dùng cho trang `/admin`, Server Actions và Route Handlers cần xác thực.
 * Luôn `await cookies()` trước để đảm bảo tương thích `cacheComponents: true`
 * (không prerender tĩnh nhầm phiên đăng nhập ở khu vực `/admin`).
 */
export async function createSupabaseServer() {
  const cookieStore = await cookies();
  const config = getSupabaseEnvConfig();
  if (!config) return null;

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
