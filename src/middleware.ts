import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveSafeAdminNext } from "@/lib/admin-helpers";
import { getSupabaseEnvConfig } from "@/lib/supabase/env";

const LOGIN_PATH = "/admin/login";
const PRIVATE_CACHE_CONTROL = "private, no-cache, no-store, must-revalidate";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginRoute =
    pathname === LOGIN_PATH || pathname.startsWith(`${LOGIN_PATH}/`);

  const pendingCookies = new Map<
    string,
    { name: string; value: string; options: CookieOptions }
  >();
  const pendingHeaders = new Map<string, string>();

  function applyResponseMeta(target: NextResponse): NextResponse {
    pendingCookies.forEach(({ name, value, options }) => {
      target.cookies.set(name, value, options);
    });
    pendingHeaders.forEach((value, key) => {
      target.headers.set(key, value);
    });
    const hasSupabaseCacheControl = Array.from(pendingHeaders.keys()).some(
      (key) => key.toLowerCase() === "cache-control",
    );
    if (!hasSupabaseCacheControl) {
      target.headers.set("Cache-Control", PRIVATE_CACHE_CONTROL);
    }
    return target;
  }

  // Bỏ qua bước nhập tài khoản/mật khẩu: nếu truy cập /admin/login thì đưa thẳng vào trang quản trị.
  if (isLoginRoute) {
    const safeNext = resolveSafeAdminNext(
      request.nextUrl.searchParams.get("next"),
    );
    return applyResponseMeta(
      NextResponse.redirect(new URL(safeNext, request.url)),
    );
  }

  const supabaseConfig = getSupabaseEnvConfig();
  if (!supabaseConfig) {
    return applyResponseMeta(NextResponse.next({ request }));
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    supabaseConfig.url,
    supabaseConfig.anonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            pendingCookies.set(name, { name, value, options });
          });
          Object.entries(headers).forEach(([key, value]) => {
            pendingHeaders.set(key, value);
          });
          response = applyResponseMeta(NextResponse.next({ request }));
        },
      },
    },
  );

  // Đồng bộ cookie phiên nếu có sẵn (không chặn truy cập khi chưa đăng nhập).
  await supabase.auth.getUser();

  return applyResponseMeta(response);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
