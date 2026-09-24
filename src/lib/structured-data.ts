import type { Locale } from "@/i18n/config";
import { organization } from "@/content/organization";
import { absoluteUrl, SITE_URL } from "./paths";

/** schema.org SportsOrganization — only verified facts are included. */
export function organizationSchema(locale: Locale) {
  const sameAs = organization.social.map((s) => s.url).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    "@id": `${SITE_URL}/#organization`,
    name: organization.officialName[locale],
    alternateName: [organization.shortName, organization.officialName.uz, organization.officialName.en].filter(
      (n) => n !== organization.officialName[locale],
    ),
    url: absoluteUrl(`/${locale}`),
    logo: absoluteUrl("/brand/uznbf-logo.jpg"),
    sport: "Bodybuilding",
    foundingDate: String(organization.established),
    areaServed: { "@type": "Country", name: "Uzbekistan" },
    ...(sameAs.length ? { sameAs } : {}),
    ...(organization.contact.email ? { email: organization.contact.email } : {}),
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
