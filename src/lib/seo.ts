import type { Metadata } from "next";
import { hrefLang, locales, ogLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SITE_URL } from "./paths";

/**
 * Localised metadata with canonical URL, hreflang alternates, Open Graph
 * and Twitter cards. `path` is the locale-independent path, e.g. "/federation".
 */
export function buildMetadata({
  locale,
  path = "",
  title,
  description,
  noindex = false,
  image,
}: {
  locale: Locale;
  path?: string;
  title?: string;
  description?: string;
  noindex?: boolean;
  image?: string;
}): Metadata {
  const t = getDictionary(locale);
  const url = `/${locale}${path}`;
  const languages: Record<string, string> = Object.fromEntries(
    locales.map((l) => [hrefLang[l], `/${l}${path}`]),
  );
  languages["x-default"] = `/${defaultLocale}${path}`;

  const fullTitle = title ? t.meta.titleTemplate.replace("%s", title) : t.meta.homeTitle;
  const desc = description ?? t.meta.description;
  const ogImage = image ?? "/og/uznbf-og.jpg";

  return {
    title: fullTitle,
    description: desc,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      url,
      siteName: t.meta.siteName,
      title: fullTitle,
      description: desc,
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images: [{ url: ogImage, width: 1200, height: 630, alt: t.meta.siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [ogImage],
    },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

export const metadataBase = new URL(SITE_URL);
