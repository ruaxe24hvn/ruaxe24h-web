import { createClient, type PostgrestError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  ALL_ADMIN_PERMISSIONS,
  getRoleMeta,
  hasAdminPermission,
  normalizePermissions,
  type AdminAccountRecord,
  type AdminPermission,
  type AdminRoleKey,
} from "@/lib/admin-permissions";
import { getSupabaseEnvConfig } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

export type AdminSupabase = NonNullable<Awaited<ReturnType<typeof createSupabaseServer>>>;

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

export interface AdminSessionInfo {
  mode: "direct" | "account";
  email: string;
  fullName: string;
  role: AdminRoleKey;
  roleLabel: string;
  permissions: readonly AdminPermission[];
  isActive: boolean;
}

export function hasServiceRoleKey(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  return (
    serviceKey.length > 0 &&
    !serviceKey.toLowerCase().includes("your_supabase_service_role_key")
  );
}

function getServiceRoleClient(): AdminSupabase | null {
  const config = getSupabaseEnvConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!config || !hasServiceRoleKey()) {
    return null;
  }
  return createClient(config.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }) as unknown as AdminSupabase;
}

/**
 * Tạo Supabase client dùng riêng cho khu vực `/admin`.
 * Luôn `await cookies()` trước để đảm bảo render động theo request với `cacheComponents: true`.
 * Ưu tiên `SUPABASE_SERVICE_ROLE_KEY` phía máy chủ để đọc/ghi trọn vẹn cả `leads`, bài nháp và mục ẩn.
 */
export async function createSupabaseAdmin(): Promise<AdminSupabase | null> {
  await cookies();
  const serviceClient = getServiceRoleClient();
  if (serviceClient) return serviceClient;
  return createSupabaseServer();
}

function isMissingTableError(error: PostgrestError | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /could not find the table|relation .* does not exist/i.test(error.message)
  );
}

function parseAccountsFromJson(raw: unknown): AdminAccountRecord[] {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((row) => ({
        id: String(row.id ?? ""),
        email: String(row.email ?? "").trim().toLowerCase(),
        full_name: String(row.full_name ?? "").trim(),
        role: (typeof row.role === "string" ? row.role : "custom") as AdminRoleKey,
        permissions: normalizePermissions(row.permissions),
        is_active: row.is_active !== false,
        auth_user_id: typeof row.auth_user_id === "string" ? row.auth_user_id : null,
        note: typeof row.note === "string" ? row.note : null,
        created_at: typeof row.created_at === "string" ? row.created_at : undefined,
        updated_at: typeof row.updated_at === "string" ? row.updated_at : undefined,
      }))
      .filter((acc) => acc.id && acc.email);
  } catch {
    return [];
  }
}

async function findAccountByEmail(email: string): Promise<AdminAccountRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  const supabase = await createSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("admin_accounts")
    .select("*")
    .eq("email", normalized)
    .maybeSingle();

  if (!error && data) {
    const row = data as Record<string, unknown>;
    return {
      id: String(row.id ?? ""),
      email: String(row.email ?? "").trim().toLowerCase(),
      full_name: String(row.full_name ?? "").trim(),
      role: (typeof row.role === "string" ? row.role : "custom") as AdminRoleKey,
      permissions: normalizePermissions(row.permissions),
      is_active: row.is_active !== false,
      auth_user_id: typeof row.auth_user_id === "string" ? row.auth_user_id : null,
      note: typeof row.note === "string" ? row.note : null,
      created_at: typeof row.created_at === "string" ? row.created_at : undefined,
      updated_at: typeof row.updated_at === "string" ? row.updated_at : undefined,
    };
  }

  if (isMissingTableError(error)) {
    const { data: settingsRow } = await supabase
      .from("site_settings")
      .select("social_links")
      .limit(1)
      .maybeSingle();
    const socialLinks = (settingsRow as { social_links?: Record<string, unknown> } | null)?.social_links;
    const list = parseAccountsFromJson(socialLinks?._admin_accounts);
    return list.find((item) => item.email === normalized) ?? null;
  }

  return null;
}

/**
 * Đọc phiên quản trị hiện tại:
 * - Nếu KHÔNG có cookie phiên Supabase (`sb-*`) -> chế độ truy cập trực tiếp (toàn quyền).
 * - Nếu CÓ cookie phiên -> xác thực qua Supabase Auth và đối chiếu phân quyền trong `admin_accounts`.
 */
export async function getCurrentAdminSession(): Promise<AdminSessionInfo> {
  const cookieStore = await cookies();
  const hasSupabaseCookie = cookieStore.getAll().some((c) => c.name.startsWith("sb-"));

  if (!hasSupabaseCookie) {
    return {
      mode: "direct",
      email: "",
      fullName: "Quản trị trực tiếp",
      role: "super_admin",
      roleLabel: "Quản trị trực tiếp",
      permissions: ALL_ADMIN_PERMISSIONS,
      isActive: true,
    };
  }

  const supabase = await createSupabaseServer();
  if (!supabase) {
    return {
      mode: "direct",
      email: "",
      fullName: "Quản trị trực tiếp",
      role: "super_admin",
      roleLabel: "Quản trị trực tiếp",
      permissions: ALL_ADMIN_PERMISSIONS,
      isActive: true,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return {
      mode: "direct",
      email: "",
      fullName: "Quản trị trực tiếp",
      role: "super_admin",
      roleLabel: "Quản trị trực tiếp",
      permissions: ALL_ADMIN_PERMISSIONS,
      isActive: true,
    };
  }

  const account = await findAccountByEmail(user.email);
  if (!account) {
    return {
      mode: "account",
      email: user.email,
      fullName: user.email,
      role: "super_admin",
      roleLabel: getRoleMeta("super_admin").label,
      permissions: ALL_ADMIN_PERMISSIONS,
      isActive: true,
    };
  }

  return {
    mode: "account",
    email: account.email,
    fullName: account.full_name || account.email,
    role: account.role,
    roleLabel: getRoleMeta(account.role).label,
    permissions: account.permissions,
    isActive: account.is_active,
  };
}

export async function requireAdmin(
  permission?: AdminPermission,
): Promise<
  { ok: true; supabase: AdminSupabase; userId: string } | { ok: false; message: string }
> {
  const session = await getCurrentAdminSession();

  if (session.mode === "account" && !session.isActive) {
    return { ok: false, message: "Tài khoản quản trị này đang bị tạm khóa." };
  }

  if (permission && !hasAdminPermission(session.permissions, permission)) {
    return {
      ok: false,
      message: "Tài khoản của bạn chưa được cấp quyền thực hiện thao tác này.",
    };
  }

  const supabase = await createSupabaseAdmin();
  if (!supabase) {
    return { ok: false, message: "Chưa cấu hình kết nối Supabase trên máy chủ." };
  }

  return { ok: true, supabase, userId: session.email || "admin-direct" };
}

export function formatDbError(error: PostgrestError | null, fallback: string): string {
  if (!error) return fallback;
  if (error.code === "23505") return "Giá trị trùng lặp (ví dụ: đường dẫn slug, SKU hoặc email đã tồn tại).";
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

export { isMissingTableError, parseAccountsFromJson };
