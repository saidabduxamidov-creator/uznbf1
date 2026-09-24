"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UZ_MAP_PATHS, UZ_MAP_VIEWBOX } from "@/content/geo/uzbekistan-map";
import { ArrowRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export interface MapRegion {
  slug: string;
  name: string;
  center: string;
  href: string;
  representative: string | null;
  clubs: number | null;
  athletes: number | null;
  events: number | null;
  established: boolean;
}

export interface MapLabels {
  hint: string;
  representative: string;
  clubs: string;
  athletes: string;
  events: string;
  center: string;
  branchPending: string;
  open: string;
  listTitle: string;
}

/**
 * Interactive SVG map of Uzbekistan's 14 administrative regions.
 * Every region is a real link (keyboard focusable); the list below the map
 * mirrors it for small screens and assistive technology.
 */
export function UzbekistanMap({
  regions,
  labels,
  showList = true,
}: {
  regions: MapRegion[];
  labels: MapLabels;
  showList?: boolean;
}) {
  const router = useRouter();
  const [active, setActive] = useState<string | null>(null);
  const bySlug = new Map(regions.map((r) => [r.slug, r]));
  const current = active ? bySlug.get(active) ?? null : null;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-8" onMouseLeave={() => setActive(null)}>
        <svg
          viewBox={UZ_MAP_VIEWBOX}
          className="h-auto w-full overflow-visible"
          role="group"
          aria-label={labels.listTitle}
        >
          <defs>
            <pattern id="map-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(25,167,203,0.25)" strokeWidth="1" />
            </pattern>
          </defs>
          {UZ_MAP_PATHS.map(({ id, d }) => {
            if (id === "aral-sea") {
              return <path key={id} d={d} fill="url(#map-hatch)" stroke="rgba(25,167,203,0.2)" strokeWidth="0.75" aria-hidden />;
            }
            const region = bySlug.get(id);
            if (!region) return null;
            const isActive = active === id;
            return (
              <a
                key={id}
                href={region.href}
                aria-label={region.name}
                onClick={(e) => {
                  e.preventDefault();
                  router.push(region.href);
                }}
                onMouseEnter={() => setActive(id)}
                onFocus={() => setActive(id)}
                onBlur={() => setActive(null)}
                className="outline-none"
              >
                <path
                  d={d}
                  className={cn(
                    "cursor-pointer transition-[fill,stroke] duration-300",
                    isActive
                      ? "fill-azure-500/35 stroke-azure-400"
                      : region.established
                        ? "fill-verdant-500/20 stroke-bone-50/40"
                        : "fill-ink-700 stroke-bone-50/35 hover:fill-ink-600",
                  )}
                  strokeWidth={isActive ? 1.5 : 0.8}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </a>
            );
          })}
        </svg>
      </div>

      {/* Detail panel */}
      <div className="lg:col-span-4" aria-live="polite">
        <div className="min-h-[19rem] border-t border-bone-50/15 pt-6">
          {current ? (
            <div key={current.slug} className="animate-fade-up [animation-duration:500ms]">
              <p className="t-label text-stone-500">
                {labels.center}: <span className="text-stone-300">{current.center}</span>
              </p>
              <h3 className="mt-4 t-display-md">{current.name}</h3>
              {current.established ? (
                <dl className="mt-8 grid grid-cols-2 gap-px bg-bone-50/10">
                  {(
                    [
                      [labels.representative, current.representative],
                      [labels.clubs, current.clubs],
                      [labels.athletes, current.athletes],
                      [labels.events, current.events],
                    ] as const
                  )
                    .filter(([, v]) => v != null && v !== "")
                    .map(([k, v]) => (
                      <div key={k} className="bg-ink-950 py-4 pr-4">
                        <dt className="text-[0.66rem] uppercase tracking-[0.16em] text-stone-500">{k}</dt>
                        <dd className="mt-1.5 text-lg text-bone-50 tabular">{v}</dd>
                      </div>
                    ))}
                </dl>
              ) : (
                <p className="mt-6 max-w-sm t-small text-stone-400">{labels.branchPending}</p>
              )}
              <Link
                href={current.href}
                className="mt-6 inline-flex items-center gap-2 t-nav font-semibold text-bone-50 hover:text-azure-400"
              >
                {labels.open}
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-between gap-10">
              <p className="t-label text-stone-500">{labels.hint}</p>
              <p className="font-display text-[5.5rem] font-extrabold leading-none text-bone-50/10 tabular">
                {String(regions.length).padStart(2, "0")}
              </p>
            </div>
          )}
        </div>
      </div>

      {showList && (
        <div className="lg:col-span-12">
          <h3 className="sr-only">{labels.listTitle}</h3>
          <ul className="grid grid-cols-1 border-t border-bone-50/10 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {regions.map((r) => (
              <li key={r.slug} className="border-b border-bone-50/10">
                <Link
                  href={r.href}
                  onMouseEnter={() => setActive(r.slug)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(r.slug)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "group flex items-center justify-between gap-3 py-4 pr-4 text-[0.95rem] transition-colors",
                    active === r.slug ? "text-azure-400" : "text-bone-100/80 hover:text-bone-50",
                  )}
                >
                  <span>{r.name}</span>
                  <ArrowRight size={14} className="shrink-0 opacity-40 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
