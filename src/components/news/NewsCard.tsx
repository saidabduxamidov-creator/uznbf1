import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { NewsArticle } from "@/content/types";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { l } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { href, routes } from "@/lib/paths";
import { cn } from "@/lib/cn";

export function NewsCard({
  article,
  locale,
  t,
  featured = false,
  tone = "light",
}: {
  article: NewsArticle;
  locale: Locale;
  t: Dictionary;
  featured?: boolean;
  tone?: "light" | "dark";
}) {
  const light = tone === "light";
  return (
    <article
      className={cn(
        "group relative",
        featured ? "lg:grid lg:grid-cols-12 lg:gap-10" : "max-md:grid max-md:grid-cols-[6.5rem_1fr] max-md:items-start max-md:gap-4",
      )}
    >
      <MediaFrame
        media={article.image}
        locale={locale}
        tone={tone}
        patternId={`news-${article.slug}${featured ? "-f" : ""}`}
        sizes={featured ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 30vw, 100vw"}
        className={cn(
          "transition-transform duration-700 ease-out group-hover:scale-[0.985]",
          featured ? "aspect-[16/10] lg:col-span-7" : "aspect-[16/10] max-md:aspect-square",
        )}
      />
      <div className={cn(featured ? "mt-4 sm:mt-6 lg:col-span-5 lg:mt-0 lg:flex lg:flex-col lg:justify-end" : "mt-6 max-md:mt-0 max-md:min-w-0")}>
        <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 t-label", !featured && "max-md:gap-x-2.5 max-md:text-[0.62rem]", light ? "text-stone-600" : "text-stone-400")}>
          <span className={light ? "text-azure-700" : "text-azure-400"}>{t.pages.news.categories[article.category] ?? t.pages.news.categories.federation}</span>
          <span aria-hidden className="h-px w-4 bg-current opacity-40" />
          <time dateTime={article.date ?? undefined}>{formatDate(article.date, locale) ?? t.common.tba}</time>
        </div>
        <h3 className={cn("mt-3 sm:mt-4", featured ? "t-display-md" : "t-display-sm max-md:mt-2 max-md:text-[1.05rem] max-md:leading-[1.08]")}>
          <Link
            href={href(locale, `${routes.news}/${article.slug}`)}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
              {l(article.title, locale)}
            </span>
          </Link>
        </h3>
        <p className={cn("mt-4 t-small", light ? "text-ink-950/60" : "text-bone-100/60", featured ? "max-w-md max-sm:line-clamp-3" : "line-clamp-3 max-md:hidden")}>
          {l(article.excerpt, locale)}
        </p>
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-2 ring-2 ring-azure-500 opacity-0 transition-opacity group-has-[:focus-visible]:opacity-100"
      />
    </article>
  );
}
