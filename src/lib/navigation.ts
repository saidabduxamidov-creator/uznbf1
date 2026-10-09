import "server-only";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { NavItem, SearchItem } from "@/components/navigation/types";
import { getDocuments, getLeaders, getNews, getRegions, l } from "./content";
import { features } from "./features";
import { href, routes } from "./paths";

// Main menu = the homepage sections in page order; each section's button opens
// the full page. Membership is reached through the "Join" button (header,
// mobile menu, footer).
const PRIMARY = ["federation", "leadership", "competitions", "athletes", "regions", "news", "media"] as const;
const SECONDARY = ["membership", "documents", "contact"] as const;

export function getNavigation(locale: Locale, t: Dictionary) {
  const item = (key: (typeof PRIMARY)[number] | (typeof SECONDARY)[number]): NavItem => ({
    key,
    label: t.nav[key],
    href: href(locale, routes[key]),
  });
  const secondary = SECONDARY.filter((k) => k !== "documents" || features.documents);
  return { primary: PRIMARY.map(item), secondary: secondary.map(item) };
}

/** Builds the per-locale client-side search index from pages and content. */
export async function getSearchIndex(locale: Locale, t: Dictionary): Promise<SearchItem[]> {
  const p = t.pages;
  const pages: SearchItem[] = [
    { title: p.federation.title, description: p.federation.lede, href: href(locale, routes.federation) },
    { title: p.leadership.title, description: p.leadership.lede, href: href(locale, routes.leadership) },
    { title: p.competitions.title, description: p.competitions.lede, href: href(locale, routes.competitions) },
    { title: p.athletes.title, description: p.athletes.lede, href: href(locale, routes.athletes) },
    { title: p.membership.title, description: p.membership.lede, href: href(locale, routes.membership) },
    { title: p.membership.applyTitle, description: p.membership.applyLede, href: href(locale, routes.membershipApply) },
    { title: p.regions.title, description: p.regions.lede, href: href(locale, routes.regions) },
    { title: p.news.title, description: p.news.lede, href: href(locale, routes.news) },
    { title: p.media.title, description: p.media.lede, href: href(locale, routes.media) },
    ...(features.documents ? [{ title: p.documents.title, description: p.documents.lede, href: href(locale, routes.documents) }] : []),
    { title: p.contact.title, description: p.contact.lede, href: href(locale, routes.contact) },
    { title: p.privacy.title, description: p.privacy.lede, href: href(locale, routes.privacy) },
  ].map((x) => ({ ...x, group: t.search.groups.pages }));

  const regions = (await getRegions()).map((r) => ({
    title: l(r.name, locale),
    description: l(r.center, locale),
    href: href(locale, `${routes.regions}/${r.slug}`),
    group: t.search.groups.regions,
  }));

  const leaders = (await getLeaders()).filter((x) => !x.placeholder).map((x) => ({
    title: l(x.name, locale) ?? l(x.title, locale),
    description: l(x.title, locale),
    href: href(locale, `${routes.leadership}/${x.slug}`),
    group: t.search.groups.leadership,
  }));

  const documents = (features.documents ? await getDocuments() : []).map((d) => ({
    title: l(d.title, locale),
    description: l(d.description, locale),
    href: href(locale, `${routes.documents}#${d.slug}`),
    group: t.search.groups.documents,
  }));

  const news = (await getNews())
    .filter((n) => !n.placeholder)
    .map((n) => ({
      title: l(n.title, locale),
      description: l(n.excerpt, locale),
      href: href(locale, `${routes.news}/${n.slug}`),
      group: t.search.groups.news,
    }));

  return [...pages, ...leaders, ...regions, ...documents, ...news];
}
