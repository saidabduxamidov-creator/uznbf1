/**
 * Content repository — the only way public pages read content.
 *
 * Reads from the database (managed in the Admin panel) and caches results
 * under the "content" tag; every Admin save invalidates that tag, so changes
 * appear on the site immediately. Unpublished records are never returned,
 * and unpublished leadership positions are returned without personal data.
 */
import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { getDb, schema } from "@/db/client";
import type { Locale } from "@/i18n/config";
import { defaultMedia, type MediaSlots } from "@/content/media";
import { defaultOrganization, type OrganizationSettings } from "@/content/organization";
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

/* ------------------------------------------------------------- Settings */

export const getOrganization = cached("organization", async (): Promise<OrganizationSettings> => {
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "organization"));
  return { ...defaultOrganization, ...((row?.value as Partial<OrganizationSettings>) ?? {}) };
});

export const getMediaSlots = cached("media-slots", async (): Promise<MediaSlots> => {
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "media"));
  return { ...defaultMedia, ...((row?.value as Partial<MediaSlots>) ?? {}) };
});

/* ----------------------------------------------------------- Leadership */

type LeaderRow = typeof schema.leaders.$inferSelect;

function toLeader(row: LeaderRow): Leader {
  const data = row.data as Omit<Leader, "slug" | "role" | "order" | "placeholder">;
  const base = { ...data, slug: row.slug, role: row.role as Leader["role"], order: row.sortOrder };
  if (row.published) return { ...base, placeholder: false };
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
  return rows.map(toLeader);
});
export async function getLeader(slug: string) {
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
    .where(eq(schema.competitions.published, true))
    .orderBy(desc(schema.competitions.startDate));
  return rows.map((r) => ({ ...(r.data as Competition), slug: r.slug, featured: r.featured, placeholder: false }));
});
export async function getCompetition(slug: string) {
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
    .where(eq(schema.athletes.published, true))
    .orderBy(asc(schema.athletes.sortOrder), asc(schema.athletes.createdAt));
  return rows.map((r) => ({ ...(r.data as Athlete), slug: r.slug, placeholder: false }));
});
export async function getAthlete(slug: string) {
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
    .where(eq(schema.news.published, true))
    .orderBy(desc(schema.news.date), desc(schema.news.createdAt));
  return rows.map((r) => ({ ...(r.data as NewsArticle), slug: r.slug, date: r.date, placeholder: false }));
});
export async function getArticle(slug: string) {
  return (await getNews()).find((n) => n.slug === slug) ?? null;
}

/* ---------------------------------------------------- Documents, partners */

export const getDocuments = cached("documents", async (): Promise<FederationDocument[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.documents)
    .where(eq(schema.documents.published, true))
    .orderBy(asc(schema.documents.sortOrder));
  return rows.map((r) => ({ ...(r.data as FederationDocument), slug: r.slug }));
});

export const getPartners = cached("partners", async (): Promise<Partner[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.partners)
    .where(and(eq(schema.partners.published, true)))
    .orderBy(asc(schema.partners.sortOrder));
  return rows.map((r) => ({ ...(r.data as Partner), slug: r.slug, placeholder: false }));
});
