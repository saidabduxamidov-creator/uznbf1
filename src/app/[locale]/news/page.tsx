import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { NewsCard } from "@/components/news/NewsCard";
import { getNews } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/news">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.news, title: t.pages.news.title, description: t.pages.news.lede });
}

export default async function NewsPage({ params }: PageProps<"/[locale]/news">) {
  const { locale, t } = await resolveLocale(params);
  const [featured, ...rest] = await getNews();
  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={t.pages.news.label}
        title={t.pages.news.title}
        lede={t.pages.news.lede}
        crumbs={[{ name: t.nav.news, path: routes.news }]}
      />
      <section className="bg-bone-50 text-ink-950 [color-scheme:light] section-y">
        <div className="shell">
          <h2 className="sr-only">{t.home.news.title}</h2>
          {!featured && <p className="border-y border-ink-950/10 py-12 t-lede text-ink-950/60">{t.home.news.empty}</p>}
          {featured && (
            <Reveal>
              <NewsCard article={featured} locale={locale} t={t} featured />
            </Reveal>
          )}
          {rest.length > 0 && (
            <ul className="mt-16 grid gap-14 border-t border-ink-950/10 pt-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
              {rest.map((a, i) => (
                <li key={a.slug}>
                  <Reveal delay={(i % 3) * 0.06}>
                    <NewsCard article={a} locale={locale} t={t} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
