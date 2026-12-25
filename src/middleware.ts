import { NextResponse, type NextRequest } from "next/server";
import { resolveSafeAdminNext } from "@/lib/admin-helpers";

const LOGIN_PATH = "/admin/login";
const PRIVATE_CACHE_CONTROL = "private, no-cache, no-store, must-revalidate";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginRoute =
    pathname === LOGIN_PATH || pathname.startsWith(`${LOGIN_PATH}/`);

  // Bỏ qua bước nhập tài khoản/mật khẩu: nếu truy cập /admin/login thì đưa thẳng vào trang quản trị.
  if (isLoginRoute) {
    const safeNext = resolveSafeAdminNext(
      request.nextUrl.searchParams.get("next"),
    );
    const redirectResponse = NextResponse.redirect(
      new URL(safeNext, request.url),
    );
    redirectResponse.headers.set("Cache-Control", PRIVATE_CACHE_CONTROL);
    return redirectResponse;
  }

  const response = NextResponse.next({ request });
  response.headers.set("Cache-Control", PRIVATE_CACHE_CONTROL);
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
