import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { NewsArticle } from "@/content/types";
import { NewsCard } from "@/components/news/NewsCard";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

/**
 * Homepage news: the latest article featured, the next two beside it, and a
 * button to the full news page. Stays on the page with an empty note when no
 * news is published, so the menu link always has a target.
 */
export function NewsSection({ news, locale, t }: { news: NewsArticle[]; locale: Locale; t: Dictionary }) {
  const s = t.home.news;
  const [featured, ...rest] = news;
  return (
    <section id="news" className="anchor-section border-t border-ink-950/10 bg-bone-50 text-ink-950 [color-scheme:light] section-y">
      <div className="shell">
        <SectionIntro tone="light" label={s.label} title={s.title} size="lg" />

        {featured ? (
          <Reveal className="mt-8 sm:mt-16 lg:mt-20">
            <NewsCard article={featured} locale={locale} t={t} featured />
          </Reveal>
        ) : (
          <p className="mt-16 border-y border-ink-950/10 py-12 t-lede text-ink-950/60 lg:mt-20">{s.empty}</p>
        )}

        {rest.length > 0 && (
          <ul className="mt-8 grid gap-6 border-t border-ink-950/10 pt-8 sm:mt-16 sm:gap-14 sm:pt-14 md:grid-cols-2 lg:gap-10">
            {rest.slice(0, 2).map((a, i) => (
              <li key={a.slug}>
                <Reveal delay={i * 0.08}>
                  <NewsCard article={a} locale={locale} t={t} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}

        <Reveal className="mt-8 flex justify-center border-t border-ink-950/10 pt-8 sm:mt-16 sm:pt-12 lg:mt-20">
          <ButtonLink href={href(locale, routes.news)} tone="light">
            {s.cta}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
