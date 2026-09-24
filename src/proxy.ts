import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, localeCookie } from "@/i18n/config";

/**
 * Locale routing: every page lives under /uz, /ru or /en.
 * Requests without a locale prefix are redirected — to the visitor's
 * previously chosen language if known, otherwise to Uzbek (default).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];

  if (isLocale(first)) return NextResponse.next();

  const saved = request.cookies.get(localeCookie)?.value;
  const locale = isLocale(saved) ? saved : defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes, metadata files and anything with an extension.
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
