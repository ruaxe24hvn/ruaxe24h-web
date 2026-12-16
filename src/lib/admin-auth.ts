import type { PostgrestError } from "@supabase/supabase-js";
import { createSupabaseServer } from "@/lib/supabase/server";

export type AdminSupabase = NonNullable<Awaited<ReturnType<typeof createSupabaseServer>>>;

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

export async function requireAdmin(): Promise<
  { ok: true; supabase: AdminSupabase; userId: string } | { ok: false; message: string }
> {
  const supabase = await createSupabaseServer();
  if (!supabase) {
    return { ok: false, message: "Chưa cấu hình kết nối Supabase trên máy chủ." };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { ok: false, message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  }

  return { ok: true, supabase, userId: user.id };
}

export function formatDbError(error: PostgrestError | null, fallback: string): string {
  if (!error) return fallback;
  if (error.code === "23505") return "Giá trị trùng lặp (ví dụ: đường dẫn slug hoặc mã SKU đã tồn tại).";
  if (error.code === "42501") return "Tài khoản hiện tại chưa được cấp quyền ghi dữ liệu (RLS).";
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
