import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Athlete, Region } from "@/content/types";
import { ArrowUpRight } from "@/components/ui/icons";
import { Portrait } from "@/components/ui/Portrait";
import { l } from "@/lib/content";
import { href, routes } from "@/lib/paths";

export function AthleteCard({
  athlete,
  index,
  region,
  locale,
  t,
}: {
  /** null = empty slot shown until real athletes are added in the admin panel. */
  athlete: Athlete | null;
  index: number;
  region: Region | null;
  locale: Locale;
  t: Dictionary;
}) {
  const s = t.home.athletes;
  const name = athlete ? l(athlete.name, locale) : null;
  return (
    <article className="group relative">
      <div className="relative">
        <Portrait
          media={athlete?.portrait ?? null}
          locale={locale}
          tone="dark"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 75vw"
          className="aspect-[3/4]"
        />
        {athlete?.headCoach && (
          <span className="absolute left-3 top-3 inline-flex h-7 items-center gap-2 bg-ink-950/70 px-2.5 text-[0.62rem] font-semibold uppercase leading-none tracking-[0.16em] max-sm:text-[0.68rem] max-sm:tracking-[0.1em] text-azure-400 ring-1 ring-inset ring-azure-500/40 backdrop-blur-md">
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {s.headCoachBadge}
          </span>
        )}
        <span
          aria-hidden
          className="absolute bottom-3 right-4 font-display text-6xl font-extrabold leading-none text-bone-50/10 tabular"
        >
          {String(index).padStart(2, "0")}
        </span>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <p className={`t-label ${athlete?.headCoach ? "text-azure-400" : "text-stone-500"}`}>
          {athlete?.headCoach ? s.athleteAndCoach : s.profile}
        </p>
      </div>
      <h3 className="mt-3 flex items-start justify-between gap-3 t-display-sm">
        {athlete ? (
          <>
            <Link
              href={href(locale, `${routes.athletes}/${athlete.slug}`)}
              className={`after:absolute after:inset-0 after:content-[''] ${name ? "text-bone-50" : "text-bone-50/45"}`}
            >
              {name ?? s.nameTba}
            </Link>
            <ArrowUpRight className="mt-0.5 shrink-0 text-stone-600 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-azure-400" />
          </>
        ) : (
          <span className="text-bone-50/35">{s.nameTba}</span>
        )}
      </h3>
      <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-bone-50/10 pt-4 t-small">
        <div>
          <dt className="text-[0.66rem] uppercase tracking-[0.16em] text-stone-500">{t.pages.athletes.category}</dt>
          <dd className="mt-1 text-bone-100/80">{(athlete && l(athlete.category, locale)) ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-[0.66rem] uppercase tracking-[0.16em] text-stone-500">{t.pages.athletes.region}</dt>
          <dd className="mt-1 text-bone-100/80">{region ? l(region.name, locale) : "—"}</dd>
        </div>
      </dl>
    </article>
  );
}
