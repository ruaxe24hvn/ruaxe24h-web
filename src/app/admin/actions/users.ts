"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createSupabaseAdmin,
  formatDbError,
  hasServiceRoleKey,
  isMissingTableError,
  parseAccountsFromJson,
  requireAdmin,
  type ActionResult,
  type AdminSupabase,
} from "@/lib/admin-auth";
import {
  inferRoleFromPermissions,
  normalizePermissions,
  type AdminAccountRecord,
  type AdminPermission,
  type AdminRoleKey,
} from "@/lib/admin-permissions";

const accountSchema = z.object({
  id: z.string().trim().optional(),
  full_name: z.string().trim().min(2, "Vui lòng nhập họ tên nhân sự.").max(120),
  email: z.string().trim().email("Địa chỉ email chưa hợp lệ.").max(160),
  role: z.enum([
    "super_admin",
    "manager",
    "product_manager",
    "content_editor",
    "sales",
    "custom",
  ]),
  permissions: z
    .array(
      z.enum([
        "view_overview",
        "manage_leads",
        "manage_site",
        "manage_products",
        "manage_content",
        "manage_users",
      ]),
    )
    .min(1, "Vui lòng cấp ít nhất 1 quyền cho tài khoản."),
  is_active: z.boolean().default(true),
  note: z.string().trim().max(300).default(""),
  password: z
    .string()
    .trim()
    .refine((v) => v === "" || v.length >= 6, "Mật khẩu tối thiểu 6 ký tự.")
    .default(""),
});

export type SaveAdminAccountInput = z.input<typeof accountSchema>;

export interface LoadedAdminAccounts {
  accounts: AdminAccountRecord[];
  storageMode: "table" | "fallback" | "none";
  hasServiceRole: boolean;
}

function mapAccountRow(row: Record<string, unknown>): AdminAccountRecord {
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

function readSocialObject(row: unknown): Record<string, string | null> {
  if (!row || typeof row !== "object") return {};
  const raw = (row as { social_links?: unknown }).social_links;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, string | null> = {};
  for (const [k, v] of Object.entries(raw)) {
    out[k] = typeof v === "string" ? v : null;
  }
  return out;
}

async function readFallbackAccounts(supabase: AdminSupabase): Promise<{
  settingsId: string | null;
  socialLinks: Record<string, string | null>;
  accounts: AdminAccountRecord[];
}> {
  const { data } = await supabase
    .from("site_settings")
    .select("id, social_links")
    .limit(1)
    .maybeSingle();
  const socialLinks = readSocialObject(data);
  const accounts = parseAccountsFromJson(socialLinks._admin_accounts);
  return {
    settingsId: (data?.id as string | undefined) ?? null,
    socialLinks,
    accounts,
  };
}

async function writeFallbackAccounts(
  supabase: AdminSupabase,
  settingsId: string | null,
  socialLinks: Record<string, string | null>,
  accounts: AdminAccountRecord[],
): Promise<{ error: string | null }> {
  const nextSocial = {
    ...socialLinks,
    _admin_accounts: JSON.stringify(accounts),
  };
  if (settingsId) {
    const { error } = await supabase
      .from("site_settings")
      .update({ social_links: nextSocial, updated_at: new Date().toISOString() })
      .eq("id", settingsId);
    return { error: error ? formatDbError(error, "Không thể lưu danh sách tài khoản.") : null };
  }
  const { error } = await supabase
    .from("site_settings")
    .insert({ social_links: nextSocial, updated_at: new Date().toISOString() });
  return { error: error ? formatDbError(error, "Không thể lưu danh sách tài khoản.") : null };
}

export async function loadAdminAccounts(): Promise<LoadedAdminAccounts> {
  const hasServiceRole = hasServiceRoleKey();
  const supabase = await createSupabaseAdmin();
  if (!supabase) {
    return { accounts: [], storageMode: "none", hasServiceRole };
  }

  const { data, error } = await supabase
    .from("admin_accounts")
    .select("*")
    .order("created_at", { ascending: false });

  if (!error) {
    const rows = (data as Record<string, unknown>[] | null) ?? [];
    return {
      accounts: rows.map(mapAccountRow).filter((a) => a.id && a.email),
      storageMode: "table",
      hasServiceRole,
    };
  }

  if (isMissingTableError(error)) {
    const fallback = await readFallbackAccounts(supabase);
    return {
      accounts: fallback.accounts,
      storageMode: "fallback",
      hasServiceRole,
    };
  }

  return { accounts: [], storageMode: "table", hasServiceRole };
}

async function syncSupabaseAuthUser(
  supabase: AdminSupabase,
  opts: {
    existingAuthId?: string | null;
    email: string;
    password: string;
    fullName: string;
    isActive: boolean;
  },
): Promise<{ authUserId: string | null; warning: string | null }> {
  if (!hasServiceRoleKey()) {
    return {
      authUserId: opts.existingAuthId ?? null,
      warning: opts.password
        ? "Đã lưu phân quyền, nhưng chưa tạo/đổi mật khẩu Supabase Auth do thiếu SUPABASE_SERVICE_ROLE_KEY trên máy chủ."
        : null,
    };
  }

  try {
    const banDuration = opts.isActive ? "none" : "876000h";

    if (opts.existingAuthId) {
      const { error } = await supabase.auth.admin.updateUserById(opts.existingAuthId, {
        email: opts.email,
        ban_duration: banDuration,
        user_metadata: { full_name: opts.fullName },
        ...(opts.password ? { password: opts.password } : {}),
      });
      if (error) {
        return {
          authUserId: opts.existingAuthId,
          warning: `Đã lưu phân quyền nhưng chưa cập nhật được Supabase Auth (${error.message}).`,
        };
      }
      return { authUserId: opts.existingAuthId, warning: null };
    }

    if (opts.password) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: opts.email,
        password: opts.password,
        email_confirm: true,
        ban_duration: banDuration,
        user_metadata: { full_name: opts.fullName },
      });
      if (error) {
        return {
          authUserId: null,
          warning: `Đã lưu phân quyền nhưng chưa tạo được tài khoản Supabase Auth (${error.message}).`,
        };
      }
      return { authUserId: data.user?.id ?? null, warning: null };
    }

    return { authUserId: null, warning: null };
  } catch {
    return {
      authUserId: opts.existingAuthId ?? null,
      warning: "Đã lưu phân quyền nhưng không kết nối được Supabase Auth Admin API.",
    };
  }
}

export async function saveAdminAccountAction(
  raw: SaveAdminAccountInput,
): Promise<ActionResult<AdminAccountRecord>> {
  const auth = await requireAdmin("manage_users");
  if (!auth.ok) return auth;

  const parsed = accountSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Thông tin tài khoản chưa hợp lệ.",
    };
  }

  const d = parsed.data;
  const email = d.email.toLowerCase();
  const permissions: AdminPermission[] = normalizePermissions(d.permissions);
  const role: AdminRoleKey =
    d.role === "custom" ? inferRoleFromPermissions(permissions) : d.role;
  const nowIso = new Date().toISOString();

  const { data: probe, error: probeError } = await auth.supabase
    .from("admin_accounts")
    .select("*")
    .limit(1);

  const useFallback = Boolean(probeError && isMissingTableError(probeError));
  void probe;

  if (!useFallback) {
    let existingAuthId: string | null = null;
    if (d.id) {
      const { data: existingRow } = await auth.supabase
        .from("admin_accounts")
        .select("auth_user_id")
        .eq("id", d.id)
        .maybeSingle();
      existingAuthId = (existingRow?.auth_user_id as string | null | undefined) ?? null;
    }

    const synced = await syncSupabaseAuthUser(auth.supabase, {
      existingAuthId,
      email,
      password: d.password,
      fullName: d.full_name,
      isActive: d.is_active,
    });

    const payload = {
      email,
      full_name: d.full_name,
      role,
      permissions,
      is_active: d.is_active,
      auth_user_id: synced.authUserId,
      note: d.note || null,
      updated_at: nowIso,
    };

    const { data, error } = d.id
      ? await auth.supabase
          .from("admin_accounts")
          .update(payload)
          .eq("id", d.id)
          .select("*")
          .single()
      : await auth.supabase.from("admin_accounts").insert(payload).select("*").single();

    if (error || !data) {
      return { ok: false, message: formatDbError(error, "Không thể lưu tài khoản quản trị.") };
    }

    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return {
      ok: true,
      message: synced.warning
        ? synced.warning
        : d.id
          ? "Đã cập nhật thông tin và phân quyền tài khoản."
          : "Đã tạo tài khoản quản trị mới.",
      data: mapAccountRow(data as Record<string, unknown>),
    };
  }

  // Fallback lưu JSONB trong `site_settings.social_links._admin_accounts` khi chưa chạy migration SQL.
  const fb = await readFallbackAccounts(auth.supabase);
  const existing = d.id ? fb.accounts.find((a) => a.id === d.id) : undefined;
  const duplicate = fb.accounts.find((a) => a.email === email && a.id !== d.id);
  if (duplicate) {
    return { ok: false, message: "Email này đã tồn tại trong danh sách tài khoản." };
  }

  const synced = await syncSupabaseAuthUser(auth.supabase, {
    existingAuthId: existing?.auth_user_id ?? null,
    email,
    password: d.password,
    fullName: d.full_name,
    isActive: d.is_active,
  });

  const saved: AdminAccountRecord = {
    id: existing?.id ?? randomUUID(),
    email,
    full_name: d.full_name,
    role,
    permissions,
    is_active: d.is_active,
    auth_user_id: synced.authUserId,
    note: d.note || null,
    created_at: existing?.created_at ?? nowIso,
    updated_at: nowIso,
  };

  const nextList = existing
    ? fb.accounts.map((a) => (a.id === existing.id ? saved : a))
    : [saved, ...fb.accounts];

  const writeRes = await writeFallbackAccounts(auth.supabase, fb.settingsId, fb.socialLinks, nextList);
  if (writeRes.error) return { ok: false, message: writeRes.error };

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return {
    ok: true,
    message: synced.warning
      ? synced.warning
      : existing
        ? "Đã cập nhật tài khoản và phân quyền."
        : "Đã thêm tài khoản quản trị mới.",
    data: saved,
  };
}

export async function toggleAdminAccountActiveAction(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  const auth = await requireAdmin("manage_users");
  if (!auth.ok) return auth;
  if (!id.trim()) return { ok: false, message: "Thiếu mã tài khoản." };

  const { data: row, error: fetchError } = await auth.supabase
    .from("admin_accounts")
    .select("auth_user_id")
    .eq("id", id)
    .maybeSingle();

  if (!fetchError) {
    const authUserId = (row?.auth_user_id as string | null | undefined) ?? null;
    if (authUserId && hasServiceRoleKey()) {
      await auth.supabase.auth.admin.updateUserById(authUserId, {
        ban_duration: isActive ? "none" : "876000h",
      });
    }
    const { error } = await auth.supabase
      .from("admin_accounts")
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return { ok: false, message: formatDbError(error, "Không thể đổi trạng thái tài khoản.") };
    revalidatePath("/admin/users");
    return {
      ok: true,
      message: isActive ? "Đã mở khóa tài khoản." : "Đã tạm khóa tài khoản.",
    };
  }

  if (isMissingTableError(fetchError)) {
    const fb = await readFallbackAccounts(auth.supabase);
    const target = fb.accounts.find((a) => a.id === id);
    if (!target) return { ok: false, message: "Không tìm thấy tài khoản." };
    if (target.auth_user_id && hasServiceRoleKey()) {
      await auth.supabase.auth.admin.updateUserById(target.auth_user_id, {
        ban_duration: isActive ? "none" : "876000h",
      });
    }
    const nextList = fb.accounts.map((a) =>
      a.id === id ? { ...a, is_active: isActive, updated_at: new Date().toISOString() } : a,
    );
    const writeRes = await writeFallbackAccounts(auth.supabase, fb.settingsId, fb.socialLinks, nextList);
    if (writeRes.error) return { ok: false, message: writeRes.error };
    revalidatePath("/admin/users");
    return {
      ok: true,
      message: isActive ? "Đã mở khóa tài khoản." : "Đã tạm khóa tài khoản.",
    };
  }

  return { ok: false, message: formatDbError(fetchError, "Không thể đổi trạng thái tài khoản.") };
}

export async function deleteAdminAccountAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin("manage_users");
  if (!auth.ok) return auth;
  if (!id.trim()) return { ok: false, message: "Thiếu mã tài khoản cần xóa." };

  const { data: row, error: fetchError } = await auth.supabase
    .from("admin_accounts")
    .select("auth_user_id")
    .eq("id", id)
    .maybeSingle();

  if (!fetchError) {
    const authUserId = (row?.auth_user_id as string | null | undefined) ?? null;
    const { error } = await auth.supabase.from("admin_accounts").delete().eq("id", id);
    if (error) return { ok: false, message: formatDbError(error, "Không thể xóa tài khoản.") };
    if (authUserId && hasServiceRoleKey()) {
      await auth.supabase.auth.admin.deleteUser(authUserId);
    }
    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return { ok: true, message: "Đã xóa tài khoản khỏi hệ thống." };
  }

  if (isMissingTableError(fetchError)) {
    const fb = await readFallbackAccounts(auth.supabase);
    const target = fb.accounts.find((a) => a.id === id);
    if (!target) return { ok: false, message: "Không tìm thấy tài khoản." };
    const nextList = fb.accounts.filter((a) => a.id !== id);
    const writeRes = await writeFallbackAccounts(auth.supabase, fb.settingsId, fb.socialLinks, nextList);
    if (writeRes.error) return { ok: false, message: writeRes.error };
    if (target.auth_user_id && hasServiceRoleKey()) {
      await auth.supabase.auth.admin.deleteUser(target.auth_user_id);
    }
    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return { ok: true, message: "Đã xóa tài khoản khỏi hệ thống." };
  }

  return { ok: false, message: formatDbError(fetchError, "Không thể xóa tài khoản.") };
}
