import type { Locale } from "@/i18n/config";
import { brand, type OrganizationSettings } from "@/content/organization";
import { absoluteUrl, SITE_URL } from "./paths";

/** schema.org SportsOrganization — only verified facts are included. */
export function organizationSchema(locale: Locale, org: OrganizationSettings) {
  const sameAs = Object.values(org.social).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    "@id": `${SITE_URL}/#organization`,
    name: org.officialName[locale],
    alternateName: [brand.shortName, org.officialName.uz, org.officialName.en].filter((n) => n !== org.officialName[locale]),
    url: absoluteUrl(`/${locale}`),
    logo: absoluteUrl("/brand/uznbf-logo.jpg"),
    sport: "Bodybuilding",
    foundingDate: String(brand.established),
    areaServed: { "@type": "Country", name: "Uzbekistan" },
    ...(sameAs.length ? { sameAs } : {}),
    ...(org.email ? { email: org.email } : {}),
    ...(org.phone ? { telephone: org.phone } : {}),
  };
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}
