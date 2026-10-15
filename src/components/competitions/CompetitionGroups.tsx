import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Competition } from "@/content/types";
import { isGlobalCompetition } from "@/content/competitions";
import { EventCard } from "@/components/competitions/EventCard";
import { Reveal } from "@/components/motion/Reveal";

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
 */
export function CompetitionGroups({
  events,
  locale,
  t,
  limit,
  exclude,
}: {
  events: Competition[];
  locale: Locale;
  t: Dictionary;
  limit?: number;
  exclude?: string | null;
}) {
  const p = t.pages.competitions;
  const ordered = calendarOrder(events.filter((e) => e.slug !== exclude));
  const global = ordered.filter((e) => isGlobalCompetition(e.level)).slice(0, limit);
  const local = ordered.filter((e) => !isGlobalCompetition(e.level)).slice(0, limit);

  const groups = [
    { key: "global", index: "01", title: p.globalTitle, text: p.globalText, items: global },
    { key: "local", index: "02", title: p.localTitle, text: null, items: local },
  ];

  return (
    <div className="space-y-20 lg:space-y-28">
      {groups.map((g) => (
        <div key={g.key}>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bone-50/10 pb-6">
            <h3 className="flex items-baseline gap-4 t-display-md">
              <span className="font-display text-lg font-bold tracking-[0.2em] text-azure-400 tabular">{g.index}</span>
              {g.title}
            </h3>
            {g.text && <p className="max-w-md t-small text-stone-400">{g.text}</p>}
          </div>
          {g.items.length === 0 ? (
            <p className="py-10 t-lede text-stone-400">{p.localEmpty}</p>
          ) : (
            <ul className="mt-10 grid gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {g.items.map((e, i) => (
                <li key={e.slug}>
                  <Reveal delay={i * 0.06}>
                    <EventCard event={e} locale={locale} t={t} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
