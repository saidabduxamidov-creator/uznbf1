"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "./icons";

/**
 * Swipeable row of cards for small screens with a counter, progress line and
 * previous / next buttons. From `lg` the list becomes the layout given in
 * `className` (e.g. a grid) and the controls are hidden.
 */
export function SnapRail({
  children,
  className,
  labels,
}: {
  children: React.ReactNode;
  className?: string;
  labels: { previous: string; next: string };
}) {
  const list = useRef<HTMLUListElement>(null);
  const count = Children.count(children);
  const [index, setIndex] = useState(0);

  const step = useCallback(() => {
    const el = list.current;
    const [a, b] = [el?.children[0], el?.children[1]] as Array<HTMLElement | undefined>;
    return a ? (b ? b.offsetLeft - a.offsetLeft : a.offsetWidth) : 1;
  }, []);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const update = () => {
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setIndex(atEnd ? count - 1 : Math.min(count - 1, Math.round(el.scrollLeft / step())));
    };
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, [count, step]);

  const go = (i: number) => list.current?.scrollTo({ left: Math.max(0, Math.min(count - 1, i)) * step(), behavior: "smooth" });
  const pad = (n: number) => String(n).padStart(2, "0");
  const button =
    "grid size-10 place-items-center text-bone-50 ring-1 ring-inset ring-bone-50/20 transition-colors duration-300 active:bg-bone-50 active:text-ink-950 disabled:opacity-30";

  return (
    <>
      <ul ref={list} className={className}>
        {children}
      </ul>
      {count > 1 && (
        <div className="shell mt-8 flex items-center gap-5 lg:hidden">
          <p className="t-label text-stone-400 tabular">
            <span className="text-bone-50">{pad(index + 1)}</span> / {pad(count)}
          </p>
          <div aria-hidden className="relative h-px flex-1 bg-bone-50/15">
            <span
              className="absolute inset-y-0 left-0 bg-azure-500 transition-[width] duration-500 ease-out-expo"
              style={{ width: `${((index + 1) / count) * 100}%` }}
            />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label={labels.previous} className={button}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => go(index + 1)} disabled={index === count - 1} aria-label={labels.next} className={button}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
