import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Leader } from "@/content/types";
import { ArrowRight } from "@/components/ui/icons";
import { Portrait } from "@/components/ui/Portrait";
import { l } from "@/lib/content";
import { href, routes } from "@/lib/paths";
import { cn } from "@/lib/cn";
import { FlagHoverLine } from "./FlagHoverLine";

/**
 * Leadership profile card (Vice Presidents, Head Coach, Head of Judges).
 * Editorial layout: position + index over a 4:5 portrait, name, visible
 * short biography, area of responsibility and a profile link.
 */
export function LeaderProfileCard({
  leader,
  locale,
  t,
  total,
  tone = "light",
  headingLevel: H = "h3",
}: {
  leader: Leader;
  locale: Locale;
  t: Dictionary;
  total: number;
  tone?: "light" | "dark";
  headingLevel?: "h2" | "h3";
}) {
  const light = tone === "light";
  const vacant = leader.placeholder;
  const name = l(leader.name, locale);
  const specialization = l(leader.specialization, locale);

  return (
    <article
      className={cn("group relative flex h-full min-w-0 flex-col border-t pt-4 sm:pt-5", light ? "border-ink-950/20" : "border-bone-50/15")}
    >
      <div className="flex items-baseline justify-between gap-4">
        <p className={cn("min-h-[2.4em] t-label", light ? "text-azure-700" : "text-azure-400")}>{l(leader.title, locale)}</p>
        <span className="shrink-0 font-display text-sm font-bold text-stone-500 tabular">
          0{leader.order}
          <span className="opacity-50"> / 0{total}</span>
        </span>
      </div>

      <div className="relative mt-3 overflow-hidden sm:mt-5">
        <Portrait
          media={leader.portrait}
          locale={locale}
          tone="dark"
          sizes="(min-width: 1024px) 24vw, (min-width: 768px) 46vw, 100vw"
          className="aspect-[4/5] w-full"
        />
        <FlagHoverLine tone={tone} />
      </div>

      {vacant || !name ? (
        <H className={cn("mt-4 t-display-sm max-sm:text-[1.15rem] sm:mt-6", light ? "text-ink-950/35" : "text-bone-50/35")}>{t.home.leadership.vacant}</H>
      ) : (
        <H className="mt-4 t-display-sm [overflow-wrap:anywhere] max-sm:text-[1.15rem] sm:mt-6">
          <Link
            href={href(locale, `${routes.leadership}/${leader.slug}`)}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {name}
          </Link>
        </H>
      )}
      {leader.subtitle && (
        <p className={cn("mt-1.5 t-small", light ? "text-stone-600" : "text-stone-400")}>{l(leader.subtitle, locale)}</p>
      )}

      {leader.shortBio && (
        <p className={cn("mt-3 t-small max-sm:line-clamp-3 sm:mt-4", light ? "text-ink-950/70" : "text-bone-100/65")}>{l(leader.shortBio, locale)}</p>
      )}

      {specialization && (
        <dl className={cn("mt-5 border-t pt-4", light ? "border-ink-950/10" : "border-bone-50/10")}>
          <dt className={cn("text-[0.66rem] font-medium uppercase tracking-[0.16em]", light ? "text-stone-600" : "text-stone-500")}>
            {t.pages.leadership.specialization}
          </dt>
          <dd className={cn("mt-1.5 t-small", light ? "text-ink-950" : "text-bone-50")}>{specialization}</dd>
        </dl>
      )}

      {leader.role === "head-coach" && !vacant && (
        <Link
          href={href(locale, routes.athletes)}
          className={cn(
            "relative z-10 mt-4 inline-flex items-center gap-2 self-start text-[0.7rem] font-semibold uppercase tracking-[0.14em] underline-offset-4 hover:underline",
            light ? "text-azure-700" : "text-azure-400",
          )}
        >
          <span aria-hidden className="size-1.5 bg-verdant-500" />
          {t.pages.leadership.nationalTeamLink}
        </Link>
      )}

      {!vacant && (
        <span
          className={cn(
            "mt-auto inline-flex items-center gap-2 pt-4 text-[0.7rem] sm:pt-7 font-semibold uppercase tracking-[0.16em]",
            light ? "text-ink-950" : "text-bone-50",
          )}
        >
          {t.common.viewProfile}
          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      )}
    </article>
  );
}
