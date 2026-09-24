/**
 * National team & registered athletes.
 *
 * No athlete information has been supplied yet. The records below are
 * TEMPLATES (placeholder: true) that reserve the layout. Replace them with
 * real, consented athlete profiles — never publish personal data an athlete
 * has not agreed to share.
 */
import type { Athlete } from "./types";

const template = (n: number): Athlete => ({
  slug: `athlete-template-${n}`,
  name: null,
  category: null,
  regionSlug: null,
  coach: null,
  portrait: null,
  bio: null,
  results: [],
  placeholder: true,
});

export const athletes: Athlete[] = [template(1), template(2), template(3), template(4)];
