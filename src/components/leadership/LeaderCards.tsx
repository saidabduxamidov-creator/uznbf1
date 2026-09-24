import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Leader } from "@/content/types";
import { TemplateChip } from "@/components/ui/Chip";
import { ArrowRight } from "@/components/ui/icons";
import { Portrait } from "@/components/ui/Portrait";
import { l } from "@/lib/content";
import { href, routes } from "@/lib/paths";
import { cn } from "@/lib/cn";

const profileHref = (locale: Locale, slug: string) => href(locale, `${routes.leadership}/${slug}`);

/** Featured President profile — the dominant card of the leadership block. */
export function PresidentCard({
  leader,
  locale,
  t,
  headingLevel: H = "h3",
}: {
  leader: Leader;
  locale: Locale;
  t: Dictionary;
  headingLevel?: "h2" | "h3";
}) {
  const name = l(leader.name, locale) ?? l(leader.title, locale);
  return (
    <article className="group relative grid overflow-hidden bg-ink-950 text-bone-50 md:grid-cols-2 lg:flex lg:h-full lg:min-h-[46rem] lg:flex-col lg:justify-end">
      <Portrait
        media={leader.portrait}
        locale={locale}
        tone="dark"
        label={t.common.portraitPending}
        priority={false}
        sizes="(min-width: 1024px) 45vw, (min-width: 768px) 50vw, 100vw"
        className="aspect-[4/5] md:aspect-auto md:h-full md:min-h-[32rem] lg:absolute lg:inset-0 lg:min-h-0"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-ink-950 via-ink-950/75 via-45% to-transparent lg:block"
      />
      <div className="relative flex flex-col justify-end p-6 sm:p-10 lg:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex items-center gap-3 t-label text-azure-400">
            <span aria-hidden className="h-px w-6 bg-azure-500" />
            {l(leader.title, locale)}
          </p>
          {leader.placeholder && <TemplateChip label={t.common.template} className="text-stone-400" />}
        </div>
        <H className="mt-5 t-display-lg">
          <Link
            href={profileHref(locale, leader.slug)}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {name}
          </Link>
        </H>
        {leader.shortBio && (
          <p className="mt-6 max-w-lg t-body text-bone-100/70">{l(leader.shortBio, locale)}</p>
        )}
        <span className="mt-10 inline-flex items-center gap-3 t-nav font-semibold text-bone-50">
          <span className="border-b border-bone-50/30 pb-1 transition-colors group-hover:border-azure-500">
            {t.common.viewProfile}
          </span>
          <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
      {/* Keyboard focus ring for the stretched link */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-azure-500 opacity-0 transition-opacity group-has-[:focus-visible]:opacity-100"
      />
    </article>
  );
}

/** Standard leadership profile card. */
export function LeaderCard({
  leader,
  locale,
  t,
  tone = "light",
  headingLevel: H = "h3",
}: {
  leader: Leader;
  locale: Locale;
  t: Dictionary;
  tone?: "light" | "dark";
  headingLevel?: "h2" | "h3";
}) {
  const light = tone === "light";
  const name = l(leader.name, locale) ?? l(leader.title, locale);
  return (
    <article className="group relative grid grid-cols-[38%_1fr] gap-5 sm:flex sm:flex-col sm:gap-0">
      <Portrait
        media={leader.portrait}
        locale={locale}
        tone={tone}
        label={t.common.portraitPending}
        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 40vw"
        compactLabel
        className="aspect-[4/5] w-full self-start"
      />
      <div className="flex min-w-0 flex-col sm:mt-6">
        <p className={cn("t-label", light ? "text-azure-700" : "text-azure-400")}>{l(leader.title, locale)}</p>
        <H className="mt-3 t-display-sm [overflow-wrap:anywhere]">
          <Link
            href={profileHref(locale, leader.slug)}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {name}
          </Link>
        </H>
        {leader.shortBio && (
          <p className={cn("mt-3 line-clamp-4 t-small", light ? "text-ink-950/60" : "text-bone-100/60")}>
            {l(leader.shortBio, locale)}
          </p>
        )}
        <span
          className={cn(
            "mt-5 inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em]",
            light ? "text-ink-950" : "text-bone-50",
          )}
        >
          {t.common.viewProfile}
          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-2 ring-2 ring-azure-500 opacity-0 transition-opacity group-has-[:focus-visible]:opacity-100"
      />
    </article>
  );
}

/** President + four leadership positions, responsive composition. */
export function LeadershipGrid({ leaders, locale, t }: { leaders: Leader[]; locale: Locale; t: Dictionary }) {
  const [president, ...others] = leaders;
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-8 xl:gap-10">
      {president && (
        <div className="lg:col-span-6 xl:col-span-6">
          <PresidentCard leader={president} locale={locale} t={t} />
        </div>
      )}
      <ul className="grid gap-10 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 lg:col-span-6 lg:gap-x-8">
        {others.map((p) => (
          <li key={p.slug}>
            <LeaderCard leader={p} locale={locale} t={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}
