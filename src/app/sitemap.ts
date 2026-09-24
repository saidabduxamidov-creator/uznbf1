import type { MetadataRoute } from "next";
import { hrefLang, locales, defaultLocale } from "@/i18n/config";
import { athletes } from "@/content/athletes";
import { competitions } from "@/content/competitions";
import { leaders } from "@/content/leadership";
import { news } from "@/content/news";
import { regions } from "@/content/regions";
import { absoluteUrl, routes } from "@/lib/paths";

/** All public pages × 3 languages, with hreflang alternates. Template records are excluded. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths: Array<{ path: string; priority: number }> = [
    { path: "", priority: 1 },
    ...[routes.federation, routes.leadership, routes.competitions, routes.athletes, routes.membership, routes.regions, routes.education, routes.news, routes.documents, routes.contact].map(
      (p) => ({ path: p, priority: 0.8 }),
    ),
    { path: routes.privacy, priority: 0.3 },
    ...leaders.filter((x) => !x.placeholder).map((x) => ({ path: `${routes.leadership}/${x.slug}`, priority: 0.6 })),
    ...competitions.filter((x) => !x.placeholder).map((x) => ({ path: `${routes.competitions}/${x.slug}`, priority: 0.7 })),
    ...athletes.filter((x) => !x.placeholder).map((x) => ({ path: `${routes.athletes}/${x.slug}`, priority: 0.6 })),
    ...news.filter((x) => !x.placeholder).map((x) => ({ path: `${routes.news}/${x.slug}`, priority: 0.6 })),
    ...regions.map((x) => ({ path: `${routes.regions}/${x.slug}`, priority: 0.5 })),
  ];

  const lastModified = new Date();
  return paths.flatMap(({ path, priority }) =>
    locales.map((locale) => ({
      url: absoluteUrl(`/${locale}${path}`),
      lastModified,
      changeFrequency: "weekly" as const,
      priority,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [hrefLang[l], absoluteUrl(`/${l}${path}`)])),
          "x-default": absoluteUrl(`/${defaultLocale}${path}`),
        },
      },
    })),
  );
}
