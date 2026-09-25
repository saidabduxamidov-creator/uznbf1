/**
 * Art-directed homepage photo (hero).
 * Managed in Admin → Sozlamalar → Bosh sahifa rasmlari. An empty slot falls
 * back to the designed composition built into the section.
 */
import type { MediaAsset } from "./types";

export type MediaSlot = "hero";
export type MediaSlots = Record<MediaSlot, MediaAsset | null>;

export const defaultMedia: MediaSlots = {
  hero: null,
};
