"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, Lock, Mail } from "lucide-react";
import { ADMIN_INPUT, ADMIN_LABEL, resolveSafeAdminNext } from "@/lib/admin-helpers";
import { BRAND } from "@/lib/default-data";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { validateSupabaseEnv } from "@/lib/supabase/env";

interface AuthErrorLike {
  message?: string;
  code?: string;
  status?: number;
}

function formatRawErrorDetail(err: AuthErrorLike): string {
  const rawMsg = err.message?.trim() ?? "";
  const rawCode = err.code?.trim() ?? "";
  if (rawCode && rawMsg && !rawMsg.toLowerCase().includes(rawCode.toLowerCase())) {
    return `${rawCode}: ${rawMsg}`;
  }
  return rawMsg || rawCode;
}

function translateAuthError(input: AuthErrorLike | string): string {
  const err: AuthErrorLike =
    typeof input === "string" ? { message: input } : input;
  const message = err.message?.trim() ?? "";
  const m = message.toLowerCase();
  const code = err.code?.toLowerCase() ?? "";
  const detail = formatRawErrorDetail(err);
  const isDev = process.env.NODE_ENV !== "production";

  if (
    m.includes("next_public_supabase_url") ||
    m.includes("next_public_supabase_anon_key") ||
    m.includes("thiếu cấu hình") ||
    m.includes("thiếu hoặc sai cấu hình")
  ) {
    return (
      message ||
      "Thiếu cấu hình biến môi trường NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  let friendly: string | null = null;

  if (
    code === "invalid_credentials" ||
    m.includes("invalid login credentials")
  ) {
    friendly = "Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.";
  } else if (
    code === "email_not_confirmed" ||
    m.includes("email not confirmed")
  ) {
    friendly = "Tài khoản chưa được xác nhận email trên hệ thống Supabase.";
  } else if (
    code === "over_request_rate_limit" ||
    m.includes("too many requests") ||
    m.includes("rate limit")
  ) {
    friendly =
      "Bạn thử đăng nhập quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.";
  } else if (
    m.includes("failed to fetch") ||
    m.includes("networkerror") ||
    m.includes("load failed") ||
    m.includes("network")
  ) {
    friendly =
      "Không thể kết nối máy chủ xác thực Supabase. Vui lòng kiểm tra kết nối mạng hoặc NEXT_PUBLIC_SUPABASE_URL.";
  }

  if (friendly) {
    return isDev && detail ? `${friendly} (Chi tiết: ${detail})` : friendly;
  }

  return detail
    ? `Đăng nhập không thành công (Chi tiết: ${detail})`
    : "Đăng nhập không thành công. Vui lòng kiểm tra cấu hình Supabase và thử lại.";
}

export default function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending) return;

    setError("");
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    const envValidation = validateSupabaseEnv();
    if (!envValidation.valid) {
      const envError = new Error(
        envValidation.errorMessage ??
          "Thiếu cấu hình biến môi trường NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      );
      console.error("[Admin Login Error]", envError);
      setError(envError.message);
      return;
    }

    setIsPending(true);
    try {
      const supabase = createSupabaseBrowser();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      if (authError) {
        console.error("[Admin Login Error]", authError);
        setError(translateAuthError(authError));
        setIsPending(false);
        return;
      }

      const safeNext = resolveSafeAdminNext(searchParams.get("next"));
      // Điều hướng cứng để trình duyệt gửi đầy đủ cookie phiên mới lên Middleware & Server Components;
      // giữ nguyên isPending = true cho đến khi chuyển trang hoàn tất để tránh bấm lặp.
      window.location.assign(safeNext);
    } catch (err) {
      console.error("[Admin Login Error]", err);
      const errObj: AuthErrorLike =
        err instanceof Error
          ? {
              message: err.message,
              code:
                "code" in err && typeof err.code === "string"
                  ? err.code
                  : undefined,
            }
          : { message: String(err ?? "") };
      setError(translateAuthError(errObj));
      setIsPending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Image src={BRAND.logo} alt={BRAND.fullName} width={56} height={56} priority className="size-14 rounded-2xl shadow-sm" />
          <h1 className="mt-4 text-2xl font-extrabold text-navy">Đăng nhập quản trị</h1>
          <p className="mt-1 text-sm text-muted">{BRAND.fullName}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className={ADMIN_LABEL}>
              Email quản trị
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ezwash.vn"
                className={`${ADMIN_INPUT} pl-10`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className={ADMIN_LABEL}>
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`${ADMIN_INPUT} pl-10`}
              />
            </div>
          </div>

          {error ? (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <button type="submit" disabled={isPending} className="btn-cta w-full disabled:cursor-not-allowed disabled:opacity-70">
            {isPending ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : null}
            {isPending ? "Đang xác thực..." : "Đăng nhập"}
          </button>
        </form>

        <div className="mt-6 border-t border-line pt-4 text-center">
          <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-navy hover:text-cta-hover">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Quay về trang chủ ruaxe24h.vn
          </Link>
        </div>
      </div>
    </div>
  );
}
