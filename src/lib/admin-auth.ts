import { createClient, type PostgrestError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseEnvConfig } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

export type AdminSupabase = NonNullable<Awaited<ReturnType<typeof createSupabaseServer>>>;

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

function getServiceRoleClient(): AdminSupabase | null {
  const config = getSupabaseEnvConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (
    !config ||
    !serviceKey ||
    serviceKey.toLowerCase().includes("your_supabase_service_role_key")
  ) {
    return null;
  }
  return createClient(config.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as AdminSupabase;
}

/**
 * Tạo Supabase client dùng riêng cho khu vực `/admin` (truy cập trực tiếp không qua đăng nhập).
 * Luôn `await cookies()` trước để đảm bảo render động theo request với `cacheComponents: true`.
 * Ưu tiên `SUPABASE_SERVICE_ROLE_KEY` phía máy chủ để đọc/ghi trọn vẹn cả `leads`, bài nháp và mục ẩn.
 */
export async function createSupabaseAdmin(): Promise<AdminSupabase | null> {
  await cookies();
  const serviceClient = getServiceRoleClient();
  if (serviceClient) return serviceClient;
  return createSupabaseServer();
}

export async function requireAdmin(): Promise<
  { ok: true; supabase: AdminSupabase; userId: string } | { ok: false; message: string }
> {
  const supabase = await createSupabaseAdmin();
  if (!supabase) {
    return { ok: false, message: "Chưa cấu hình kết nối Supabase trên máy chủ." };
  }

  return { ok: true, supabase, userId: "admin-direct" };
}

export function formatDbError(error: PostgrestError | null, fallback: string): string {
  if (!error) return fallback;
  if (error.code === "23505") return "Giá trị trùng lặp (ví dụ: đường dẫn slug hoặc mã SKU đã tồn tại).";
  if (error.code === "42501") {
    return "Chưa có quyền ghi dữ liệu (RLS). Hãy khai báo SUPABASE_SERVICE_ROLE_KEY trên máy chủ hoặc mở quyền RLS trên Supabase.";
  }
  if (error.code === "22P02") return "Định dạng dữ liệu chưa hợp lệ. Vui lòng kiểm tra lại các ô nhập.";
  return `${fallback} (${error.message})`;
}

const MISSING_COL_RE = /Could not find the '([^']+)' column|column "([^"]+)" of relation/i;

/**
 * Thực thi thao tác insert/update/upsert và tự loại bỏ cột tùy chọn nếu bảng Supabase
 * chưa khai báo cột đó (mã PGRST204 / 42703), tránh lỗi lệch schema giữa các môi trường.
 */
export async function executeResilientWrite<T>(
  payload: Record<string, unknown>,
  run: (body: Record<string, unknown>) => Promise<{ data: T | null; error: PostgrestError | null }>,
): Promise<{ data: T | null; error: PostgrestError | null }> {
  const current: Record<string, unknown> = { ...payload };
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await run(current);
    if (!res.error) return res;
    if (res.error.code !== "PGRST204" && res.error.code !== "42703") return res;
    const match = MISSING_COL_RE.exec(res.error.message);
    const col = match?.[1] ?? match?.[2];
    if (!col || !(col in current)) return res;
    delete current[col];
  }
  return run(current);
}

export function nullIfBlank(value?: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}
