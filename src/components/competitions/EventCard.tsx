import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Competition } from "@/content/types";
import { Chip, TemplateChip } from "@/components/ui/Chip";
import { ArrowUpRight } from "@/components/ui/icons";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { l } from "@/lib/content";
import { formatDateRange } from "@/lib/format";
import { href, routes } from "@/lib/paths";

export function statusTone(status: Competition["status"]) {
  if (status === "registration-open") return "verdant" as const;
  if (status === "completed") return "muted" as const;
  return "azure" as const;
}

/** Editorial event card used in listings. */
export function EventCard({ event, locale, t }: { event: Competition; locale: Locale; t: Dictionary }) {
  const date = formatDateRange(event.startDate, event.endDate, locale) ?? t.common.tba;
  return (
    <Link href={href(locale, `${routes.competitions}/${event.slug}`)} className="group block">
      <MediaFrame
        media={event.image}
        locale={locale}
        patternId={`ev-${event.slug}`}
        caption={t.common.imagePending}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/3] transition-transform duration-700 ease-out group-hover:scale-[0.985]"
      />
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Chip tone={statusTone(event.status)} dot>
          {t.status[event.status]}
        </Chip>
        <Chip tone="muted">{t.levels[event.level].title}</Chip>
        {event.placeholder && <TemplateChip label={t.common.template} className="text-stone-400" />}
      </div>
      <h3 className="mt-4 flex items-start justify-between gap-4 t-display-sm text-bone-50">
        <span>{l(event.name, locale) ?? t.common.tba}</span>
        <ArrowUpRight className="mt-1 shrink-0 text-stone-500 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-azure-400" />
      </h3>
      <p className="mt-3 t-small text-stone-400">
        {date} · {l(event.city, locale) ?? t.common.tba}
      </p>
    </Link>
  );
}
