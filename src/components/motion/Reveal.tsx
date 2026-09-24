"use client";

import * as m from "motion/react-m";
import { useRef } from "react";
import { useScroll, useTransform, type MotionValue } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts content into place the first time it enters the viewport. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </m.div>
  );
}

/**
 * Headline lines slide up from behind a mask, one after another.
 * The in-view trigger sits on the heading itself: the masked lines start
 * fully clipped, so observing them directly would never fire.
 */
export function LineReveal({
  lines,
  className,
  lineClassName,
  as: Tag = "h2",
  stagger = 0.08,
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "h3" | "p";
  stagger?: number;
}) {
  const MTag = m[Tag];
  return (
    <MTag
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    >
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pt-[0.12em] -mt-[0.12em] pb-[0.06em] -mb-[0.06em]">
          <m.span
            className={`block ${lineClassName ?? ""}`}
            custom={i}
            variants={{
              hidden: { y: "105%" },
              shown: (n: number) => ({ y: "0%", transition: { duration: 1.05, ease: EASE, delay: n * stagger } }),
            }}
          >
            {line}
          </m.span>
        </span>
      ))}
    </MTag>
  );
}

/** Image mask reveal: a panel wipes away to uncover the media. */
export function MaskReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.3, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

function useParallax(value: MotionValue<number>, distance: number) {
  return useTransform(value, [0, 1], [-distance, distance]);
}

/** Slow vertical drift tied to scroll position. */
export function Parallax({
  children,
  distance = 60,
  className,
}: {
  children: React.ReactNode;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useParallax(scrollYProgress, distance);
  return (
    <div ref={ref} className={className}>
      <m.div style={{ y }} className="h-full w-full">
        {children}
      </m.div>
    </div>
  );
}
