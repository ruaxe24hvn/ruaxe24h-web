"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, User } from "lucide-react";
import { signInAdminAction } from "@/app/admin/actions/auth";
import { ADMIN_INPUT, ADMIN_LABEL, resolveSafeAdminNext } from "@/lib/admin-helpers";
import { BRAND } from "@/lib/default-data";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPending) return;

    setError("");
    const trimmedId = identifier.trim();
    if (!trimmedId || !password) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }

    setIsPending(true);
    try {
      const res = await signInAdminAction({
        identifier: trimmedId,
        password,
        next: searchParams.get("next") ?? undefined,
      });

      if (!res.ok || !res.data?.redirectTo) {
        setError(res.message || "Tên đăng nhập hoặc mật khẩu chưa chính xác.");
        setIsPending(false);
        return;
      }

      // Điều hướng cứng để trình duyệt gửi đầy đủ cookie phiên mới lên Middleware & Server Components.
      window.location.assign(resolveSafeAdminNext(res.data.redirectTo));
    } catch {
      setError("Không thể kết nối máy chủ xác thực. Vui lòng thử lại.");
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
            <label htmlFor="admin-identifier" className={ADMIN_LABEL}>
              Tên đăng nhập hoặc Email
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="admin-identifier"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin"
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
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`${ADMIN_INPUT} pl-10 pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-alt hover:text-navy"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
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
