import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveSafeAdminNext } from "@/lib/admin-helpers";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/admin-session";
import { getSupabaseEnvConfig } from "@/lib/supabase/env";

const LOGIN_PATH = "/admin/login";
const PRIVATE_CACHE_CONTROL = "private, no-cache, no-store, must-revalidate";

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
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
    const hasCacheHeader = Array.from(pendingHeaders.keys()).some(
      (key) => key.toLowerCase() === "cache-control",
    );
    if (!hasCacheHeader) {
      target.headers.set("Cache-Control", PRIVATE_CACHE_CONTROL);
    }
    return target;
  }

  const primaryToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const primarySession = primaryToken
    ? await verifyAdminSessionToken(primaryToken)
    : null;

  let response = NextResponse.next({ request });
  let supabaseAuthenticated = false;

  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  if (!primarySession && hasSupabaseCookie) {
    const supabaseConfig = getSupabaseEnvConfig();
    if (supabaseConfig) {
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

      const {
        data: { user },
      } = await supabase.auth.getUser();
      supabaseAuthenticated = Boolean(user?.email);
    }
  }

  const isAuthenticated = Boolean(primarySession || supabaseAuthenticated);

  if (isLoginRoute) {
    if (isAuthenticated && request.nextUrl.searchParams.get("mode") !== "signin") {
      const safeNext = resolveSafeAdminNext(
        request.nextUrl.searchParams.get("next"),
      );
      return applyResponseMeta(
        NextResponse.redirect(new URL(safeNext, request.url)),
      );
    }
    return applyResponseMeta(response);
  }

  if (!isAuthenticated) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    if (pathname !== "/admin" || search) {
      loginUrl.searchParams.set("next", resolveSafeAdminNext(`${pathname}${search}`));
    }
    return applyResponseMeta(NextResponse.redirect(loginUrl));
  }

  return applyResponseMeta(response);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
