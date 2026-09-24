/**
 * Partners. Only add organisations with a confirmed partnership agreement.
 * Placeholder slots reserve the logo wall layout.
 */
import type { Partner } from "./types";

export const partners: Partner[] = Array.from({ length: 6 }, (_, i) => ({
  slug: `partner-slot-${i + 1}`,
  name: null,
  logo: null,
  url: null,
  placeholder: true,
}));
