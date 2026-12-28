"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentAdminSession, type ActionResult } from "@/lib/admin-auth";
import { resolveSafeAdminNext } from "@/lib/admin-helpers";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  getAdminSessionCookieOptions,
  getPrimaryAdminCredentials,
  verifyPrimaryAdminCredentials,
} from "@/lib/admin-session";
import { validateSupabaseEnv } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

const signInSchema = z.object({
  identifier: z.string().trim().min(1, "Vui lòng nhập tên đăng nhập hoặc email.").max(160),
  password: z.string().min(1, "Vui lòng nhập mật khẩu.").max(200),
  next: z.string().optional(),
});

function translateSupabaseAuthError(message: string, code?: string): string {
  const m = message.toLowerCase();
  const c = (code ?? "").toLowerCase();
  if (c === "invalid_credentials" || m.includes("invalid login credentials")) {
    return "Tên đăng nhập hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.";
  }
  if (c === "email_not_confirmed" || m.includes("email not confirmed")) {
    return "Tài khoản chưa được xác nhận email trên hệ thống Supabase.";
  }
  if (c === "over_request_rate_limit" || m.includes("too many requests") || m.includes("rate limit")) {
    return "Bạn thử đăng nhập quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.";
  }
  if (m.includes("failed to fetch") || m.includes("networkerror") || m.includes("network")) {
    return "Không thể kết nối máy chủ xác thực Supabase. Vui lòng kiểm tra cấu hình mạng hoặc URL.";
  }
  return "Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin và thử lại.";
}

export async function signInAdminAction(raw: {
  identifier: string;
  password: string;
  next?: string;
}): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = signInSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.",
    };
  }

  const trimmedId = parsed.data.identifier.trim();
  const { password } = parsed.data;
  const safeNext = resolveSafeAdminNext(parsed.data.next);
  const primaryCreds = getPrimaryAdminCredentials();

  // 1. Tài khoản quản trị chính (mặc định: admin / ezwash@2026, có thể ghi đè qua biến môi trường).
  if (trimmedId.toLowerCase() === primaryCreds.username) {
    const valid = await verifyPrimaryAdminCredentials(trimmedId, password);
    if (!valid) {
      return {
        ok: false,
        message: "Tên đăng nhập hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.",
      };
    }

    const token = await createAdminSessionToken(primaryCreds.username);
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_SESSION_COOKIE, token, getAdminSessionCookieOptions());

    return {
      ok: true,
      message: "Đăng nhập thành công.",
      data: { redirectTo: safeNext },
    };
  }

  // 2. Tài khoản nhân sự qua Supabase Auth (email).
  if (trimmedId.includes("@")) {
    const envCheck = validateSupabaseEnv();
    if (!envCheck.valid) {
      return {
        ok: false,
        message:
          envCheck.errorMessage ??
          "Chưa cấu hình kết nối Supabase trên máy chủ để đăng nhập bằng email nhân sự.",
      };
    }

    const supabase = await createSupabaseServer();
    if (!supabase) {
      return {
        ok: false,
        message: "Không thể khởi tạo kết nối Supabase trên máy chủ.",
      };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedId.toLowerCase(),
      password,
    });

    if (error) {
      return {
        ok: false,
        message: translateSupabaseAuthError(error.message, error.code),
      };
    }

    const cookieStore = await cookies();
    cookieStore.set(ADMIN_SESSION_COOKIE, "", getAdminSessionCookieOptions(0));

    const session = await getCurrentAdminSession();
    if (!session.isActive) {
      await supabase.auth.signOut();
      return {
        ok: false,
        message: "Tài khoản quản trị này đang bị tạm khóa.",
      };
    }

    return {
      ok: true,
      message: "Đăng nhập thành công.",
      data: { redirectTo: safeNext },
    };
  }

  return {
    ok: false,
    message: "Tên đăng nhập hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.",
  };
}

export async function signOutAction() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, "", getAdminSessionCookieOptions(0));

  const supabase = await createSupabaseServer();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
