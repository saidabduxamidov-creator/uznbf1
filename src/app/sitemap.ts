import { features } from "@/lib/features";
import type { MetadataRoute } from "next";
import { defaultLocale, hrefLang, locales } from "@/i18n/config";
import { getAthletes, getCompetitions, getLeaders, getNews, getRegions } from "@/lib/content";
import { absoluteUrl, routes } from "@/lib/paths";

export const dynamic = "force-dynamic";

/** All public pages × 3 languages with hreflang alternates (published content only). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [leaders, competitions, athletes, news, regions] = await Promise.all([
    getLeaders(),
    getCompetitions(),
    getAthletes(),
    getNews(),
    getRegions(),
  ]);
  const paths: Array<{ path: string; priority: number }> = [
    { path: "", priority: 1 },
    ...[routes.federation, routes.leadership, routes.competitions, routes.athletes, routes.membership, routes.regions, routes.news, routes.media, ...(features.documents ? [routes.documents] : []), routes.contact].map(
      (p) => ({ path: p, priority: 0.8 }),
    ),
    { path: routes.privacy, priority: 0.3 },
    ...leaders.filter((x) => !x.placeholder).map((x) => ({ path: `${routes.leadership}/${x.slug}`, priority: 0.6 })),
    ...competitions.map((x) => ({ path: `${routes.competitions}/${x.slug}`, priority: 0.7 })),
    ...athletes.map((x) => ({ path: `${routes.athletes}/${x.slug}`, priority: 0.6 })),
    ...news.map((x) => ({ path: `${routes.news}/${x.slug}`, priority: 0.6 })),
    ...regions.map((x) => ({ path: `${routes.regions}/${x.slug}`, priority: 0.5 })),
  ];

  return paths.flatMap(({ path, priority }) =>
    locales.map((locale) => ({
      url: absoluteUrl(`/${locale}${path}`),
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
