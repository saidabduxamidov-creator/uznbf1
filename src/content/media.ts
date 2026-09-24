/**
 * Art-directed photo slots (hero, statement, membership, final call-to-action).
 * Managed in Admin → Sozlamalar → Bosh sahifa rasmlari. Empty slots fall back
 * to the designed compositions built into each section.
 */
import type { MediaAsset } from "./types";

export type MediaSlot = "hero" | "statement" | "membership" | "finalCta";
export type MediaSlots = Record<MediaSlot, MediaAsset | null>;

export const defaultMedia: MediaSlots = {
  hero: null,
  statement: null,
  membership: null,
  finalCta: null,
};
