import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Region } from "@/content/types";
import { l } from "@/lib/content";
import { href, routes } from "@/lib/paths";
import type { MapLabels, MapRegion } from "./UzbekistanMap";

export function toMapRegions(regions: Region[], locale: Locale): MapRegion[] {
  return regions.map((r) => ({
    slug: r.slug,
    name: l(r.name, locale),
    center: l(r.center, locale),
    href: href(locale, `${routes.regions}/${r.slug}`),
    representative: r.branch ? l(r.branch.representative, locale) : null,
    clubs: r.branch?.clubs ?? null,
    athletes: r.branch?.athletes ?? null,
    events: r.branch?.events ?? null,
    established: !!r.branch,
  }));
}

export function mapLabels(t: Dictionary): MapLabels {
  const s = t.home.regions;
  return {
    hint: s.hint,
    representative: s.representative,
    clubs: s.clubs,
    athletes: s.athletes,
    events: s.events,
    center: s.center,
    branchPending: t.pages.regions.notEstablished,
    open: s.open,
    listTitle: t.pages.regions.listTitle,
  };
}
