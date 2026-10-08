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
import type { RichBody } from "@/lib/rich-text";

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

/**
 * One leadership profile. Every optional field is rendered only when it is
 * provided (non-null / non-empty) — nothing is shown for missing data.
 * Portrait framing is adjusted per person with `portrait.focus`
 * (CSS object-position, e.g. "50% 20%") without editing the image.
 */
export interface Leader {
  slug: string;
  role: LeadershipRole;
  /** Display order (president = 1). */
  order: number;
  name: Localized | null;
  /** Official position title. */
  title: Localized;
  /** Secondary / long-form title, e.g. "Chairman of the Judges Panel". */
  subtitle: Localized | null;
  portrait: MediaAsset | null;
  /** Visible on cards: President 3–5 sentences, others 2–3. */
  shortBio: Localized | null;
  /** Detail page biography, one string per paragraph. */
  fullBio: Localized<string[]> | null;
  /** One-line area of responsibility / specialisation shown on cards. */
  specialization: Localized | null;
  /** Free text so it works in every language, e.g. "15+". */
  yearsOfExperience: string | null;
  professionalExperience: Localized<string[]> | null;
  sportsExperience: Localized<string[]> | null;
  /** Head Coach. */
  coachingExperience: Localized<string[]> | null;
  /** Head Coach. */
  nationalTeamResponsibility: Localized<string[]> | null;
  /** Head of Judges. */
  judgingExperience: Localized<string[]> | null;
  /** Federation responsibilities. */
  responsibilities: Localized<string[]> | null;
  achievements: Localized<string[]> | null;
  qualifications: Localized<string[]> | null;
  gallery: MediaAsset[];
  /** Official links only, and only with the person's consent. */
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
  /** Rich text (Admin editor); older records hold plain paragraphs. */
  body: Localized<RichBody | null> | null;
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
  /** Also the national team's Head Coach: shown with a special badge. */
  headCoach?: boolean;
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

export type NewsCategory = "federation" | "competitions" | "athletes" | "regions";

export interface NewsArticle {
  slug: string;
  category: NewsCategory;
  /** ISO date (YYYY-MM-DD) — null for templates. */
  date: string | null;
  title: Localized;
  excerpt: Localized;
  /** Rich text (Admin editor); older records hold plain paragraphs. */
  body: Localized<RichBody | null>;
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
  /** Kind of partnership shown under the logo, e.g. "Fitnes hamkori". */
  category: Localized | null;
  /** A few sentences about the organisation and the partnership. */
  description?: Localized | null;
  logo: MediaAsset | null;
  url: string | null;
  placeholder: boolean;
}

/* -------------------------------------------------------------------- Media */

export type VideoCategory = "competitions" | "memorandums" | "podcasts" | "interviews" | "other";

/**
 * A video hosted on YouTube, Instagram, Telegram or Facebook (or a direct
 * .mp4 link) and played on the site in an embedded player.
 */
export interface Video {
  slug: string;
  title: Localized;
  category: VideoCategory;
  url: string;
  /** "auto" = decided from the link (Shorts / Reels vertical, YouTube videos horizontal). */
  format: "auto" | "vertical" | "horizontal";
  /** Vertical 9:16 cover; YouTube links fall back to the video's own thumbnail. */
  cover: MediaAsset | null;
  /** Optional large caption printed over the cover, e.g. "MEMORANDUM". */
  coverText: Localized | null;
  description: Localized | null;
  date: string | null;
  /** Free text such as "1:24" or "48 min". */
  duration: string | null;
}
