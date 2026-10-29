import type { Locale } from "@/i18n/config";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://uznbf.com").replace(/\/$/, "");

/** Site sections. Paths are shared across languages: /uz/federation, /ru/federation … */
export const routes = {
  home: "",
  federation: "/federation",
  leadership: "/leadership",
  competitions: "/competitions",
  athletes: "/athletes",
  membership: "/membership",
  membershipApply: "/membership#apply",
  regions: "/regions",
  news: "/news",
  media: "/media",
  documents: "/documents",
  contact: "/contact",
  privacy: "/privacy",
} as const;

export type RouteKey = keyof typeof routes;

export function href(locale: Locale, path: string = ""): string {
  if (!path || path === "/") return `/${locale}`;
  return `/${locale}${path.startsWith("/") || path.startsWith("#") ? path : `/${path}`}`;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
