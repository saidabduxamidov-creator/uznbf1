import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Leader } from "@/content/types";
import { FlagRule } from "@/components/ui/FlagRule";
import { ArrowRight } from "@/components/ui/icons";
import { Octagram } from "@/components/ui/Motifs";
import { Portrait } from "@/components/ui/Portrait";
import { l } from "@/lib/content";
import { href, routes } from "@/lib/paths";
import { FlagHoverLine } from "./FlagHoverLine";

/**
 * Featured President / Federation Leader profile — the dominant element of
 * the leadership section: large portrait left, identity and biography right.
 * Optional facts (experience, achievements, responsibilities) appear only
 * when provided.
 */
export function PresidentFeature({
  leader,
  locale,
  t,
  total,
  headingLevel: H = "h3",
}: {
  leader: Leader;
  locale: Locale;
  t: Dictionary;
  total: number;
  headingLevel?: "h2" | "h3";
}) {
  const p = t.pages.leadership;
  const vacant = leader.placeholder;
  const name = l(leader.name, locale);
  const achievements = l(leader.achievements, locale)?.slice(0, 2) ?? [];
  const responsibilities = l(leader.responsibilities, locale)?.slice(0, 2) ?? [];

  const facts: Array<{ label: string; value: React.ReactNode }> = [];
  if (leader.yearsOfExperience)
    facts.push({
      label: p.yearsOfExperience,
      value: <span className="font-display text-5xl font-extrabold leading-none tabular">{leader.yearsOfExperience}</span>,
    });
  if (achievements.length) facts.push({ label: p.keyAchievements, value: <FactList items={achievements} /> });
  if (responsibilities.length) facts.push({ label: p.responsibilities, value: <FactList items={responsibilities} /> });

  return (
    <article className="group relative isolate overflow-hidden bg-ink-950 text-bone-50">
      <div className="grid grid-cols-[38%_1fr] md:grid-cols-12">
        {/* Portrait */}
        <div className="relative md:col-span-5">
          <Portrait
            media={leader.portrait}
            locale={locale}
            tone="dark"
            sizes="(min-width: 1520px) 600px, (min-width: 768px) 42vw, 100vw"
            className="aspect-[4/5] w-full max-md:aspect-auto max-md:h-full max-md:min-h-44 md:aspect-auto md:h-full md:min-h-[30rem] lg:min-h-[36rem]"
          />
          <FlagHoverLine />
        </div>

        {/* Identity & biography */}
        <div className="relative flex min-w-0 flex-col border-bone-50/10 p-4 sm:p-10 md:col-span-7 md:border-l lg:p-14 xl:p-16">
          <Octagram className="pointer-events-none absolute -right-16 -top-16 w-72 text-bone-50 opacity-[0.05] transition-transform duration-[1.6s] ease-out group-hover:rotate-45" />

          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="font-display text-sm font-bold tracking-[0.2em] text-stone-500 tabular">
              0{leader.order} / 0{total}
            </span>
            <FlagRule className="w-12" />
          </div>

          <p className="mt-4 t-label text-azure-400 sm:mt-10 lg:mt-14">{l(leader.title, locale)}</p>
          {leader.subtitle && <p className="mt-2 t-small text-stone-400">{l(leader.subtitle, locale)}</p>}
          {vacant || !name ? (
            <>
              <H className="mt-2 t-display-lg text-bone-50/35 max-sm:text-[1.45rem] sm:mt-5">{t.home.leadership.vacant}</H>
              <p className="mt-3 max-w-xl t-small text-bone-100/55 sm:mt-8 sm:t-body">{t.home.leadership.vacantText}</p>
            </>
          ) : (
            <H className="mt-2 t-display-lg [overflow-wrap:anywhere] max-sm:text-[1.45rem] sm:mt-5">
              <Link
                href={href(locale, `${routes.leadership}/${leader.slug}`)}
                className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
              >
                {name}
              </Link>
            </H>
          )}

          {!vacant && leader.shortBio && (
            <p className="mt-3 max-w-2xl t-small text-bone-100/75 max-sm:line-clamp-4 sm:mt-8 sm:t-lede">{l(leader.shortBio, locale)}</p>
          )}

          {facts.length > 0 && (
            <dl className="mt-12 hidden border-t md:grid border-bone-50/10 sm:grid-cols-2 sm:gap-x-6 xl:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label} className="border-b border-bone-50/10 py-5">
                  <dt className="t-label text-stone-500">{f.label}</dt>
                  <dd className="mt-3 text-bone-100/85">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {!vacant && (
            <span className="mt-4 inline-flex items-center gap-3 self-start t-nav font-semibold sm:mt-12 lg:mt-auto lg:pt-14">
              <span className="border-b border-bone-50/30 pb-1.5 transition-colors duration-300 group-hover:border-azure-500">
                {t.common.viewFullProfile}
              </span>
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          )}
        </div>
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 opacity-0 ring-2 ring-inset ring-azure-500 transition-opacity group-has-[:focus-visible]:opacity-100"
      />
    </article>
  );
}

function FactList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 t-small">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2.5">
          <span aria-hidden className="mt-[0.7em] h-px w-2.5 shrink-0 bg-azure-500" />
          {it}
        </li>
      ))}
    </ul>
  );
}
