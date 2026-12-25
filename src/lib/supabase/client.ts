"use client";

import { createBrowserClient } from "@supabase/ssr";
import { validateSupabaseEnv } from "@/lib/supabase/env";

/**
 * Supabase Browser Client cho Client Components (đăng nhập `/admin`, tải dữ liệu client).
 */
export function createSupabaseBrowser() {
  const { config, errorMessage } = validateSupabaseEnv();

  if (!config) {
    throw new Error(
      errorMessage ??
        "Thiếu cấu hình NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return createBrowserClient(config.url, config.anonKey);
}
