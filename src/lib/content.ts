/**
 * Content repository — the only way public pages read content.
 *
 * Reads from the database (managed in the Admin panel) and caches results
 * under the "content" tag; every Admin save invalidates that tag, so changes
 * appear on the site immediately. Unpublished and trashed records are never
 * returned, and unpublished leadership positions are returned without
 * personal data.
 *
 * Preview: when a signed-in admin opens a record via "Preview" (Draft Mode),
 * the single-record getters also return drafts, straight from the database.
 */
import "server-only";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { getDb, schema } from "@/db/client";
import type { Locale } from "@/i18n/config";
import { defaultMedia, type MediaSlots } from "@/content/media";
import { defaultOrganization, type OrganizationSettings } from "@/content/organization";
import { getSessionUser } from "@/lib/server/auth";
import type {
  Athlete,
  Competition,
  FederationDocument,
  Leader,
  Localized,
  NewsArticle,
  Partner,
  Region,
} from "@/content/types";

export const CONTENT_TAG = "content";

/** Resolve a localized field for the given locale. */
export function l<T>(value: Localized<T>, locale: Locale): T;
export function l<T>(value: Localized<T> | null | undefined, locale: Locale): T | null;
export function l<T>(value: Localized<T> | null | undefined, locale: Locale): T | null {
  if (!value) return null;
  // Fall back to another language when a translation has not been entered yet.
  const empty = (v: unknown) => v == null || v === "" || (Array.isArray(v) && v.length === 0);
  if (!empty(value[locale])) return value[locale];
  for (const alt of ["uz", "ru", "en"] as const) if (!empty(value[alt])) return value[alt];
  return value[locale];
}

const cached = <A extends unknown[], R>(key: string, fn: (...args: A) => Promise<R>) =>
  unstable_cache(fn, [key], { tags: [CONTENT_TAG], revalidate: 3600 });

/** True while a signed-in admin previews drafts (Draft Mode). */
export async function isPreview() {
  if (!(await draftMode()).isEnabled) return false;
  return !!(await getSessionUser());
}

/* ------------------------------------------------------------- Settings */

export const getOrganization = cached("organization", async (): Promise<OrganizationSettings> => {
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "organization"));
  return { ...defaultOrganization, ...((row?.value as Partial<OrganizationSettings>) ?? {}) };
});

export const getMediaSlots = cached("media-slots", async (): Promise<MediaSlots> => {
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "media"));
  const stored = (row?.value as Partial<MediaSlots>) ?? {};
  // Only current slots: photos of removed homepage sections are ignored.
  return Object.fromEntries(Object.keys(defaultMedia).map((k) => [k, stored[k as keyof MediaSlots] ?? null])) as MediaSlots;
});

/* ----------------------------------------------------------- Leadership */

type LeaderRow = typeof schema.leaders.$inferSelect;

function toLeader(row: LeaderRow, preview = false): Leader {
  const data = row.data as Omit<Leader, "slug" | "role" | "order" | "placeholder">;
  const base = { ...data, slug: row.slug, role: row.role as Leader["role"], order: row.sortOrder };
  if (row.published || (preview && data.name)) return { ...base, placeholder: false };
  // Vacant / not yet announced: expose only the position.
  return {
    ...base,
    name: null,
    portrait: null,
    shortBio: null,
    fullBio: null,
    specialization: null,
    yearsOfExperience: null,
    professionalExperience: null,
    sportsExperience: null,
    coachingExperience: null,
    nationalTeamResponsibility: null,
    judgingExperience: null,
    responsibilities: null,
    achievements: null,
    qualifications: null,
    gallery: [],
    links: [],
    placeholder: true,
  };
}

export const getLeaders = cached("leaders", async () => {
  const db = await getDb();
  const rows = await db.select().from(schema.leaders).orderBy(asc(schema.leaders.sortOrder));
  return rows.map((r) => toLeader(r));
});
export async function getLeader(slug: string) {
  if (await isPreview()) {
    const db = await getDb();
    const [row] = await db.select().from(schema.leaders).where(eq(schema.leaders.slug, slug));
    return row ? toLeader(row, true) : null;
  }
  return (await getLeaders()).find((p) => p.slug === slug) ?? null;
}
export async function getLeaderByRole(role: Leader["role"]) {
  return (await getLeaders()).find((p) => p.role === role) ?? null;
}

/* --------------------------------------------------------- Competitions */

export const getCompetitions = cached("competitions", async (): Promise<Competition[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.competitions)
    .where(and(eq(schema.competitions.published, true), isNull(schema.competitions.deletedAt)))
    .orderBy(desc(schema.competitions.startDate));
  return rows.map(toCompetition);
});
const toCompetition = (r: typeof schema.competitions.$inferSelect): Competition => ({
  ...(r.data as Competition),
  slug: r.slug,
  featured: r.featured,
  placeholder: false,
});
export async function getCompetition(slug: string) {
  if (await isPreview()) {
    const db = await getDb();
    const t = schema.competitions;
    const [row] = await db.select().from(t).where(and(eq(t.slug, slug), isNull(t.deletedAt)));
    return row ? toCompetition(row) : null;
  }
  return (await getCompetitions()).find((c) => c.slug === slug) ?? null;
}
/** The featured event, otherwise the nearest upcoming one. */
export async function getNextCompetition() {
  const today = new Date().toISOString().slice(0, 10);
  const open = (await getCompetitions()).filter((c) => c.status !== "completed");
  return (
    open.find((c) => c.featured) ??
    open
      .filter((c) => c.startDate && c.startDate >= today)
      .sort((a, b) => a.startDate!.localeCompare(b.startDate!))[0] ??
    null
  );
}

/* ------------------------------------------------------------- Athletes */

export const getAthletes = cached("athletes", async (): Promise<Athlete[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.athletes)
    .where(and(eq(schema.athletes.published, true), isNull(schema.athletes.deletedAt)))
    .orderBy(asc(schema.athletes.sortOrder), asc(schema.athletes.createdAt));
  return rows.map(toAthlete);
});
const toAthlete = (r: typeof schema.athletes.$inferSelect): Athlete => ({ ...(r.data as Athlete), slug: r.slug, placeholder: false });
export async function getAthlete(slug: string) {
  if (await isPreview()) {
    const db = await getDb();
    const t = schema.athletes;
    const [row] = await db.select().from(t).where(and(eq(t.slug, slug), isNull(t.deletedAt)));
    return row ? toAthlete(row) : null;
  }
  return (await getAthletes()).find((a) => a.slug === slug) ?? null;
}

/* -------------------------------------------------------------- Regions */

export const getRegions = cached("regions", async (): Promise<Region[]> => {
  const db = await getDb();
  const rows = await db.select().from(schema.regions).orderBy(asc(schema.regions.sortOrder));
  return rows.map((r) => ({ ...(r.data as Region), slug: r.slug }));
});
export async function getRegion(slug: string) {
  return (await getRegions()).find((r) => r.slug === slug) ?? null;
}

/* ----------------------------------------------------------------- News */

export const getNews = cached("news", async (): Promise<NewsArticle[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.news)
    .where(and(eq(schema.news.published, true), isNull(schema.news.deletedAt)))
    .orderBy(desc(schema.news.date), desc(schema.news.createdAt));
  return rows.map(toArticle);
});
const toArticle = (r: typeof schema.news.$inferSelect): NewsArticle => ({
  ...(r.data as NewsArticle),
  slug: r.slug,
  date: r.date,
  placeholder: false,
});
export async function getArticle(slug: string) {
  if (await isPreview()) {
    const db = await getDb();
    const t = schema.news;
    const [row] = await db.select().from(t).where(and(eq(t.slug, slug), isNull(t.deletedAt)));
    return row ? toArticle(row) : null;
  }
  return (await getNews()).find((n) => n.slug === slug) ?? null;
}

/* ---------------------------------------------------- Documents, partners */

export const getDocuments = cached("documents", async (): Promise<FederationDocument[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.documents)
    .where(and(eq(schema.documents.published, true), isNull(schema.documents.deletedAt)))
    .orderBy(asc(schema.documents.sortOrder));
  return rows.map((r) => ({ ...(r.data as FederationDocument), slug: r.slug }));
});

export const getPartners = cached("partners", async (): Promise<Partner[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.partners)
    .where(and(eq(schema.partners.published, true), isNull(schema.partners.deletedAt)))
    .orderBy(asc(schema.partners.sortOrder));
  return rows.map((r) => ({ ...(r.data as Partner), slug: r.slug, placeholder: false }));
});
