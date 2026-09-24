/**
 * UZNBF content model.
 *
 * Every editable entity is defined here once. Data files in /src/content
 * implement these types today; a CMS (Supabase, Sanity, Strapi …) can
 * implement the same shapes later behind the repository in /src/lib/content.
 *
 * Conventions
 * - `Localized<T>` holds one value per site language (uz / ru / en).
 * - `null` means "not provided yet" — the UI renders a polished placeholder,
 *   never an invented value.
 * - `placeholder: true` marks a template record that exists only to show
 *   the layout. Template records are excluded from the sitemap and noindexed.
 */
import type { Locale } from "@/i18n/config";

export type Localized<T = string> = Record<Locale, T>;

/** Image reference. `src` is a path under /public or an absolute CMS URL. */
export interface MediaAsset {
  src: string;
  alt: Localized;
  width?: number;
  height?: number;
  /** Focal point for object-position, e.g. "50% 30%". */
  focus?: string;
}

export interface ExternalLink {
  label: string;
  url: string;
}

/* ---------------------------------------------------------------- Leadership */

export type LeadershipRole =
  | "president"
  | "vice-president"
  | "head-coach"
  | "head-of-judges";

export interface Leader {
  slug: string;
  role: LeadershipRole;
  /** Display order within the leadership block (president = 1). */
  order: number;
  name: Localized | null;
  title: Localized;
  portrait: MediaAsset | null;
  shortBio: Localized | null;
  fullBio: Localized<string[]> | null;
  sportsExperience: Localized<string[]> | null;
  responsibilities: Localized<string[]> | null;
  achievements: Localized<string[]> | null;
  /** Only links the person has agreed to publish. */
  links: ExternalLink[];
  placeholder: boolean;
}

/* -------------------------------------------------------------- Competitions */

export type CompetitionLevel = "national" | "regional" | "international" | "federation";

export type CompetitionStatus =
  | "announced"
  | "upcoming"
  | "registration-open"
  | "registration-closed"
  | "completed";

export interface Competition {
  slug: string;
  level: CompetitionLevel;
  status: CompetitionStatus;
  name: Localized | null;
  /** ISO dates (YYYY-MM-DD). */
  startDate: string | null;
  endDate: string | null;
  registrationDeadline: string | null;
  city: Localized | null;
  venue: Localized | null;
  regionSlug: string | null;
  categories: Localized<string[]> | null;
  summary: Localized | null;
  body: Localized<string[]> | null;
  image: MediaAsset | null;
  registrationUrl: string | null;
  /** Featured as "Next competition" on the homepage. */
  featured: boolean;
  placeholder: boolean;
}

/* ----------------------------------------------------------------- Athletes */

export interface CompetitionResult {
  competition: Localized;
  year: number;
  placing: Localized;
  category: Localized;
}

export interface Athlete {
  slug: string;
  name: Localized | null;
  category: Localized | null;
  regionSlug: string | null;
  coach: Localized | null;
  portrait: MediaAsset | null;
  bio: Localized<string[]> | null;
  results: CompetitionResult[];
  placeholder: boolean;
}

/* ------------------------------------------------------------------ Regions */

export interface Region {
  slug: string;
  /** Official administrative name. */
  name: Localized;
  /** Administrative centre. */
  center: Localized;
  /** Federation regional branch data — null until established/announced. */
  branch: {
    representative: Localized | null;
    clubs: number | null;
    athletes: number | null;
    events: number | null;
    contact: { phone?: string; email?: string; address?: Localized } | null;
  } | null;
}

/* --------------------------------------------------------------------- News */

export type NewsCategory = "federation" | "competitions" | "athletes" | "education" | "regions";

export interface NewsArticle {
  slug: string;
  category: NewsCategory;
  /** ISO date (YYYY-MM-DD) — null for templates. */
  date: string | null;
  title: Localized;
  excerpt: Localized;
  body: Localized<string[]>;
  image: MediaAsset | null;
  placeholder: boolean;
}

/* ---------------------------------------------------------------- Documents */

export type DocumentKind =
  | "charter"
  | "competition-rules"
  | "regulations"
  | "membership"
  | "reports"
  | "other";

export interface FederationDocument {
  slug: string;
  kind: DocumentKind;
  title: Localized;
  description: Localized;
  /** Languages the file is available in. */
  languages: Locale[];
  /** Path under /public or CMS URL. null = file not yet published. */
  file: string | null;
  format: "PDF" | "DOCX" | null;
  /** Date of adoption / publication (ISO), if known. */
  date: string | null;
  official: boolean;
}

/* ----------------------------------------------------------------- Partners */

export interface Partner {
  slug: string;
  name: string | null;
  logo: MediaAsset | null;
  url: string | null;
  placeholder: boolean;
}
