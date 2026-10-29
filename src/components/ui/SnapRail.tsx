"use client";

import { Children, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "./icons";

/** Distance between two cards (one swipe step). */
function step(el: HTMLElement) {
  const [a, b] = [el.children[0], el.children[1]] as Array<HTMLElement | undefined>;
  return a ? (b ? b.offsetLeft - a.offsetLeft : a.offsetWidth) : 1;
}

/**
 * Swipeable row of cards for small screens with a counter, progress line and
 * previous / next buttons. Where the list becomes a grid (e.g. from `lg`, set
 * in `className`), hide the controls with `controlsClassName`.
 */
export function SnapRail({
  children,
  className,
  labels,
  listRef,
  controlsClassName = "shell lg:hidden",
}: {
  children: React.ReactNode;
  className?: string;
  labels: { previous: string; next: string };
  /** Pass a ref when the parent also needs the list (e.g. desktop arrows). */
  listRef?: React.RefObject<HTMLUListElement | null>;
  controlsClassName?: string;
}) {
  const ownList = useRef<HTMLUListElement>(null);
  const list = listRef ?? ownList;
  const count = Children.count(children);
  // First card at the left edge and how many cards fit on screen at once.
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(1);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const update = () => {
      const fit = Math.max(1, Math.min(count, Math.floor((el.clientWidth + 8) / step(el))));
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      setVisible(fit);
      setIndex(atEnd ? count - fit : Math.min(count - fit, Math.round(el.scrollLeft / step(el))));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [count, list]);

  const go = (i: number) => {
    const el = list.current;
    el?.scrollTo({ left: Math.max(0, Math.min(count - 1, i)) * step(el), behavior: "smooth" });
  };
  const pad = (n: number) => String(n).padStart(2, "0");
  const last = index + visible;
  const button =
    "grid size-11 place-items-center bg-bone-50/[0.06] text-bone-50 ring-1 ring-inset ring-bone-50/35 transition-colors duration-300 active:bg-bone-50 active:text-ink-950 disabled:opacity-25";

  return (
    <>
      <ul ref={list} className={className}>
        {children}
      </ul>
      {count > visible && (
        <div className={`${controlsClassName} mt-5 flex items-center gap-4`}>
          <p className="shrink-0 font-display text-base font-bold text-stone-400 tabular" aria-live="polite">
            <span className="text-bone-50">{visible > 1 ? `${pad(index + 1)}–${pad(last)}` : pad(index + 1)}</span> / {pad(count)}
          </p>
          <div aria-hidden className="relative h-0.5 flex-1 bg-bone-50/15">
            <span
              className="absolute inset-y-0 left-0 bg-azure-500 transition-[width] duration-500 ease-out-expo"
              style={{ width: `${(last / count) * 100}%` }}
            />
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label={labels.previous} className={button}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => go(index + 1)} disabled={last >= count} aria-label={labels.next} className={button}>
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
