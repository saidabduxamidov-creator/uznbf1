import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Competition } from "@/content/types";
import { isGlobalCompetition } from "@/content/competitions";
import { EventCard } from "@/components/competitions/EventCard";
import { Reveal } from "@/components/motion/Reveal";
import { SnapRail } from "@/components/ui/SnapRail";
import { cn } from "@/lib/cn";

/** Upcoming events first (soonest first), then completed ones (most recent first). */
export function calendarOrder(events: Competition[]) {
  const upcoming = events
    .filter((e) => e.status !== "completed")
    .sort((a, b) => (a.startDate ?? "9999").localeCompare(b.startDate ?? "9999"));
  const past = events
    .filter((e) => e.status === "completed")
    .sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? ""));
  return [...upcoming, ...past];
}

/**
 * Competitions split into global (international) and local (held in
 * Uzbekistan) — global first. `limit` caps each list (homepage). `exclude`
 * leaves out the event already shown in the "Next competition" block above.
 * `rail` shows each list as a swipeable row on phones.
 */
export function CompetitionGroups({
  events,
  locale,
  t,
  limit,
  exclude,
  rail = false,
}: {
  events: Competition[];
  locale: Locale;
  t: Dictionary;
  limit?: number;
  exclude?: string | null;
  rail?: boolean;
}) {
  const p = t.pages.competitions;
  const ordered = calendarOrder(events.filter((e) => e.slug !== exclude));
  const global = ordered.filter((e) => isGlobalCompetition(e.level)).slice(0, limit);
  const local = ordered.filter((e) => !isGlobalCompetition(e.level)).slice(0, limit);

  const groups = [
    { key: "global", index: "01", title: p.globalTitle, text: p.globalText, items: global },
    { key: "local", index: "02", title: p.localTitle, text: null, items: local },
  ];

  const grid = "mt-6 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-12 lg:grid-cols-3 lg:gap-8";
  const card = (e: Competition, i: number) => (
    <Reveal delay={i * 0.06}>
      <EventCard event={e} locale={locale} t={t} />
    </Reveal>
  );

  return (
    <div className="space-y-12 sm:space-y-20 lg:space-y-28">
      {groups.map((g) => (
        <div key={g.key}>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bone-50/10 pb-4 sm:pb-6">
            <h3 className="flex items-baseline gap-4 t-display-md">
              <span className="font-display text-lg font-bold tracking-[0.2em] text-azure-400 tabular">{g.index}</span>
              {g.title}
            </h3>
            {g.text && <p className="max-w-md t-small text-stone-400">{g.text}</p>}
          </div>
          {g.items.length === 0 ? (
            <p className="py-6 t-lede text-stone-400 sm:py-10">{p.localEmpty}</p>
          ) : rail ? (
            <SnapRail
              labels={t.common}
              controlsClassName="sm:hidden"
              className={cn(grid, "no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto px-[var(--gutter)] sm:mx-0 sm:overflow-visible sm:px-0")}
            >
              {g.items.map((e, i) => (
                <li key={e.slug} className="w-[78%] shrink-0 snap-start sm:w-auto">
                  {card(e, i)}
                </li>
              ))}
            </SnapRail>
          ) : (
            <ul className={cn(grid, "grid gap-10")}>
              {g.items.map((e, i) => (
                <li key={e.slug}>{card(e, i)}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
