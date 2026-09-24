import { notFound } from "next/navigation";
import { news as allNews } from "@/content/news";
import { JsonLd } from "@/components/layout/JsonLd";
import { PageHeroCrumbsOnly } from "@/components/layout/PageHeroCrumbsOnly";
import { NewsCard } from "@/components/news/NewsCard";
import { TextLink } from "@/components/ui/Button";
import { TemplateChip } from "@/components/ui/Chip";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { TemplateNotice } from "@/components/ui/TemplateNotice";
import { getArticle, getNews, l } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";
import { organizationSchema } from "@/lib/structured-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return allNews.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { locale } = await resolveLocale(params);
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return {};
  return buildMetadata({
    locale,
    path: `${routes.news}/${slug}`,
    title: l(a.title, locale),
    description: l(a.excerpt, locale),
    noindex: a.placeholder,
    image: a.image?.src,
  });
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const related = (await getNews()).filter((n) => n.slug !== slug).slice(0, 2);
  const title = l(article.title, locale);

  return (
    <>
      {!article.placeholder && article.date && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            headline: title,
            datePublished: article.date,
            description: l(article.excerpt, locale),
            url: absoluteUrl(`/${locale}${routes.news}/${slug}`),
            ...(article.image ? { image: absoluteUrl(article.image.src) } : {}),
            publisher: organizationSchema(locale),
          }}
        />
      )}
      <article>
        <header className="grain relative overflow-hidden bg-ink-950 pb-14 pt-[120px] lg:pt-[150px]">
          <div className="shell">
            <PageHeroCrumbsOnly
              locale={locale}
              t={t}
              crumbs={[
                { name: t.nav.news, path: routes.news },
                { name: title, path: `${routes.news}/${slug}` },
              ]}
            />
            <div className="mx-auto mt-14 max-w-4xl lg:mt-20">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 t-label text-stone-400 animate-fade-up">
                <span className="text-azure-400">{t.pages.news.categories[article.category]}</span>
                <span aria-hidden className="h-px w-4 bg-current opacity-40" />
                <time dateTime={article.date ?? undefined}>{formatDate(article.date, locale) ?? t.common.tba}</time>
                {article.placeholder && <TemplateChip label={t.common.template} />}
              </div>
              <h1 className="mt-6 t-display-xl [overflow-wrap:anywhere]">
                <span className="block overflow-hidden pb-[0.05em]">
                  <span className="block animate-line-up [animation-delay:120ms]">{title}</span>
                </span>
              </h1>
              <p className="mt-8 max-w-2xl t-lede text-bone-100/70 animate-fade-up [animation-delay:300ms]">
                {l(article.excerpt, locale)}
              </p>
              {article.placeholder && <TemplateNotice text={t.common.templateNotice} className="mt-10" />}
            </div>
          </div>
        </header>
        <div className="bg-bone-50 text-ink-950 [color-scheme:light]">
          <div className="shell pb-20">
            <MediaFrame
              media={article.image}
              locale={locale}
              tone="light"
              patternId="article-hero"
              caption={t.common.imagePending}
              priority
              sizes="(min-width: 1520px) 1400px, 100vw"
              className="mx-auto aspect-[16/9] max-w-6xl -translate-y-0 lg:aspect-[21/9]"
            />
            <div className="mx-auto mt-14 max-w-2xl space-y-6 text-[1.125rem] leading-[1.8] text-ink-950/80 lg:mt-20">
              {l(article.body, locale).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section className="border-t border-ink-950/10 bg-bone-50 text-ink-950 [color-scheme:light] section-y">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="t-display-md">{t.pages.news.related}</h2>
              <TextLink href={href(locale, routes.news)} tone="light">
                {t.home.news.cta}
              </TextLink>
            </div>
            <ul className="mt-12 grid gap-14 md:grid-cols-2 lg:gap-10">
              {related.map((a) => (
                <li key={a.slug}>
                  <NewsCard article={a} locale={locale} t={t} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
