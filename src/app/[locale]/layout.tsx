import type { Metadata, Viewport } from "next";
import { Fira_Sans_Extra_Condensed, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { htmlLang, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { getT } from "@/admin/i18n/server";
import { PreviewBanner } from "@/components/layout/PreviewBanner";
import { getOrganization, isPreview } from "@/lib/content";
import { isTestSite } from "@/lib/site-env";
import { getNavigation, getSearchIndex } from "@/lib/navigation";
import { href, routes } from "@/lib/paths";
import { buildMetadata, metadataBase } from "@/lib/seo";
import "../globals.css";

const display = Fira_Sans_Extra_Condensed({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["600", "700", "800"],
  variable: "--font-display-condensed",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

// Content comes from the database (Admin panel), so pages render on request;
// database reads are cached and invalidated on every Admin save.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    metadataBase,
    applicationName: "UZNBF",
    ...buildMetadata({ locale }),
  };
}

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const t = getDictionary(locale);
  const { primary, secondary } = getNavigation(locale, t);
  const [searchIndex, org, preview] = await Promise.all([getSearchIndex(locale, t), getOrganization(), isPreview()]);
  const ta = preview ? await getT() : null;

  return (
    <html lang={htmlLang[locale]} data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable}`}>
      <body>
        {isTestSite && (
          <p className="pointer-events-none fixed bottom-3 right-3 z-[90] bg-crimson-500 px-3 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-white">
            Test site
          </p>
        )}
        <a
          href="#main"
          className="sr-only z-[100] bg-azure-500 px-4 py-3 t-nav text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t.nav.skip}
        </a>
        <MotionProvider>
          <SiteHeader
            locale={locale}
            primary={primary}
            secondary={secondary}
            joinHref={href(locale, routes.membershipApply)}
            searchIndex={searchIndex}
            labels={{
              join: t.nav.join,
              search: t.nav.search,
              openMenu: t.nav.openMenu,
              closeMenu: t.nav.closeMenu,
              language: t.nav.language,
              primary: t.nav.primary,
              federationSubtitle: t.nav.federationSubtitle,
              home: t.nav.home,
              searchTitle: t.search.title,
              searchPlaceholder: t.search.placeholder,
              searchEmpty: t.search.empty,
              searchHint: t.search.hint,
              searchClose: t.search.close,
            }}
          />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter locale={locale} t={t} org={org} />
        </MotionProvider>
        {ta && <PreviewBanner label={ta("Koʻrib chiqish rejimi: qoralamalar ham koʻrinadi")} exitLabel={ta("Chiqish")} />}
      </body>
    </html>
  );
}
