"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

/** Loads the minimal Motion feature set and honours prefers-reduced-motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
