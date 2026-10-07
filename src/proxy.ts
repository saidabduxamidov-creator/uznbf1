import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, localeCookie } from "@/i18n/config";

const ADMIN_COOKIE = "uznbf_admin";

/**
 * - Public site: every page lives under /uz, /ru or /en; paths without a
 *   locale redirect to the visitor's saved language (default English).
 * - Admin: signed-out visitors are sent to the login page. (Sessions are
 *   fully verified server-side on every admin page and action.)
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname !== "/admin/login" && !request.cookies.has(ADMIN_COOKIE)) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const first = pathname.split("/")[1];
  if (isLocale(first)) return NextResponse.next();

  const saved = request.cookies.get(localeCookie)?.value;
  const locale = isLocale(saved) ? saved : defaultLocale;
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes, uploaded files, metadata files and anything with an extension.
  matcher: ["/((?!_next|api|files|.*\\..*).*)"],
};
