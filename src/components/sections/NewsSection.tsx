import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { NewsArticle } from "@/content/types";
import { NewsCard } from "@/components/news/NewsCard";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";

export function NewsSection({ news, locale, t }: { news: NewsArticle[]; locale: Locale; t: Dictionary }) {
  const s = t.home.news;
  if (news.length === 0) return null;
  const [featured, ...rest] = news;
  return (
    <section id="news" className="anchor-section bg-bone-50 text-ink-950 [color-scheme:light] section-y">
      <div className="shell">
        <SectionIntro
          tone="light"
          label={s.label}
          title={s.title}
          size="lg"
          action={
            <TextLink href={href(locale, routes.news)} tone="light">
              {s.cta}
            </TextLink>
          }
        />
        {featured && (
          <Reveal className="mt-16 lg:mt-20">
            <NewsCard article={featured} locale={locale} t={t} featured />
          </Reveal>
        )}
        {rest.length > 0 && (
          <ul className="mt-16 grid gap-14 border-t border-ink-950/10 pt-14 md:grid-cols-2 lg:gap-10">
            {rest.slice(0, 2).map((a, i) => (
              <li key={a.slug}>
                <Reveal delay={i * 0.08}>
                  <NewsCard article={a} locale={locale} t={t} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
