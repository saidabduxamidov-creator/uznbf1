/**
 * Art-directed image slots used by the homepage and page heroes.
 *
 * Each slot is null until a real photograph is supplied. When null, the site
 * renders a designed placeholder composition — never stock imagery of people
 * presented as Federation athletes.
 *
 * Recommended sources (place files in /public/media/…):
 *   hero        2400×1600+, dark, controlled light: male & female natural athletes
 *   statement   2400×1350, training / backstage preparation
 *   membership  1600×2000, community / team moment
 *   finalCta    2400×1350, stage / arena atmosphere
 */
import type { MediaAsset } from "./types";

export const media: Record<"hero" | "statement" | "membership" | "finalCta", MediaAsset | null> = {
  hero: null,
  statement: null,
  membership: null,
  finalCta: null,
};
