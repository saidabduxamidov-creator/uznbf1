import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Competition } from "@/content/types";
import { l } from "@/lib/content";
import { formatDate, formatDateRange } from "@/lib/format";
import { cn } from "@/lib/cn";

/** Key facts grid. Missing values render as "To be announced" — never invented. */
export function EventFacts({
  event,
  locale,
  t,
  className,
  layout = "grid",
}: {
  layout?: "grid" | "sidebar";
  event: Competition | null;
  locale: Locale;
  t: Dictionary;
  className?: string;
}) {
  const f = t.home.next.fields;
  const tba = t.common.tba;
  const rows: Array<[string, string | null]> = [
    [f.date, event ? formatDateRange(event.startDate, event.endDate, locale) : null],
    [f.city, event ? l(event.city, locale) : null],
    [f.venue, event ? l(event.venue, locale) : null],
    [f.deadline, event ? formatDate(event.registrationDeadline, locale) : null],
    [f.categories, event ? (l(event.categories, locale)?.join(" · ") ?? null) : null],
    [f.registration, event ? t.status[event.status] : null],
  ];

  return (
    <dl
      className={cn(
        "grid gap-px bg-bone-50/10",
        layout === "grid" ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-1",
        className,
      )}
    >
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0 bg-ink-900 py-3.5 pr-3 xs:px-5 sm:py-5">
          <dt className="t-label text-stone-500 max-sm:text-[0.62rem]">{label}</dt>
          <dd className={cn("mt-1.5 text-[0.95rem] leading-snug sm:mt-2.5 sm:text-lg", value ? "text-bone-50" : "text-stone-500")}>
            {value ?? tba}
          </dd>
        </div>
      ))}
    </dl>
  );
}
