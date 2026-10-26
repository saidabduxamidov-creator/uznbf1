"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { UZ_MAP_PATHS, UZ_MAP_VIEWBOX } from "@/content/geo/uzbekistan-map";
import { buttonClass } from "@/components/ui/Button";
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
 * Clicking (or Enter on) a region selects it: the piece lifts out of the map
 * and the panel shows its details with a link to the region page. Clicking it
 * again clears the selection, as does clicking outside the map, Escape,
 * tabbing away, scrolling the map out of view or leaving the page.
 * Hovering previews another region meanwhile.
 * Regions stay real links (href) so they work without JavaScript; the list
 * below the map links straight to each region page.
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
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // While a region is selected, clear it as soon as the visitor's attention leaves the map.
  useEffect(() => {
    const el = root.current;
    if (!selected || !el) return;
    const clear = () => {
      setSelected(null);
      setHovered(null);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!el.contains(e.target as Node)) clear();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") clear();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) clear();
    });
    observer.observe(el);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("pagehide", clear);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pagehide", clear);
    };
  }, [selected]);
  const active = hovered ?? selected;
  const bySlug = new Map(regions.map((r) => [r.slug, r]));
  const current = active ? bySlug.get(active) ?? null : null;
  // The selected piece is drawn last so its lifted outline sits above its neighbours.
  const paths = selected ? [...UZ_MAP_PATHS.filter((p) => p.id !== selected), ...UZ_MAP_PATHS.filter((p) => p.id === selected)] : UZ_MAP_PATHS;

  return (
    <div
      ref={root}
      className="grid gap-6 sm:gap-10 lg:grid-cols-12"
      onBlur={(e) => {
        // Keyboard focus moved to another element outside the map (clicks are handled
        // above). A container of the map taking focus (e.g. <main> after a click on
        // plain text) is not leaving it.
        const next = e.relatedTarget as Node | null;
        if (next && !e.currentTarget.contains(next) && !next.contains(e.currentTarget)) {
          setSelected(null);
          setHovered(null);
        }
      }}
    >
      <div className="lg:col-span-8" onMouseLeave={() => setHovered(null)}>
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
          {paths.map(({ id, d }) => {
            if (id === "aral-sea") {
              return <path key={id} d={d} fill="url(#map-hatch)" stroke="rgba(25,167,203,0.2)" strokeWidth="0.75" aria-hidden />;
            }
            const region = bySlug.get(id);
            if (!region) return null;
            const isSelected = selected === id;
            const isHovered = hovered === id && !isSelected;
            const dimmed = selected !== null && !isSelected && !isHovered;
            return (
              <a
                key={id}
                href={region.href}
                aria-label={region.name}
                aria-current={isSelected ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setSelected(isSelected ? null : id);
                  // Deselecting also drops the hover preview (touch screens keep it otherwise).
                  if (isSelected) setHovered(null);
                }}
                onMouseEnter={() => setHovered(id)}
                onFocus={() => setHovered(id)}
                onBlur={() => setHovered(null)}
                className="outline-none"
              >
                <path
                  d={d}
                  className={cn(
                    "cursor-pointer transition-[fill,stroke,opacity,transform,filter] duration-500 ease-out",
                    isSelected
                      ? "-translate-y-1.5 fill-azure-500/40 stroke-azure-400 [filter:drop-shadow(0_14px_18px_rgba(0,0,0,0.65))]"
                      : isHovered
                        ? "fill-azure-500/25 stroke-azure-400/80"
                        : region.established
                          ? "fill-verdant-500/20 stroke-bone-50/40"
                          : "fill-ink-700 stroke-bone-50/35",
                    dimmed && "opacity-45",
                  )}
                  strokeWidth={isSelected ? 1.6 : isHovered ? 1.2 : 0.8}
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
        <div className={cn("lg:min-h-[19rem] lg:border-t lg:border-bone-50/15 lg:pt-6", current && "border-t border-bone-50/15 pt-6")}>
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
              <Link href={current.href} className={buttonClass({ size: "sm", className: "mt-8 gap-2" })}>
                {labels.open}
                <ArrowRight size={16} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
              </Link>
            </div>
          ) : (
            <div className="hidden h-full flex-col justify-between gap-10 lg:flex">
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
          <ul className="grid grid-cols-2 gap-x-4 border-t border-bone-50/10 md:grid-cols-3 lg:gap-x-0 lg:grid-cols-4">
            {regions.map((r) => (
              <li key={r.slug} className="border-b border-bone-50/10">
                <Link
                  href={r.href}
                  onMouseEnter={() => setHovered(r.slug)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(r.slug)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    "group flex items-center justify-between gap-2 py-3 text-[0.85rem] transition-colors max-sm:leading-snug sm:gap-3 sm:py-4 sm:pr-4 sm:text-[0.95rem]",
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
