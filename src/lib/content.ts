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
import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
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
  Video,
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
  for (const alt of ["en", "uz", "ru"] as const) if (!empty(value[alt])) return value[alt];
  return value[locale];
}

/**
 * Cache entries are scoped to this server start: data written at startup
 * (first-run content, one-time fixes in db/seed.ts) or by a new deployment is
 * never hidden behind entries cached by the previous run. Admin saves still
 * invalidate the cache immediately via the "content" tag.
 */
const CACHE_EPOCH = Date.now().toString(36);

const cached = <A extends unknown[], R>(key: string, fn: (...args: A) => Promise<R>) =>
  unstable_cache(fn, [key, CACHE_EPOCH], { tags: [CONTENT_TAG], revalidate: 3600 });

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

const getStoredCompetitions = cached("competitions", async (): Promise<Competition[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.competitions)
    .where(and(eq(schema.competitions.published, true), isNull(schema.competitions.deletedAt)))
    .orderBy(desc(schema.competitions.startDate));
  return rows.map(toCompetition);
});
export async function getCompetitions() {
  return (await getStoredCompetitions()).map(withDateStatus);
}
const toCompetition = (r: typeof schema.competitions.$inferSelect): Competition => ({
  ...(r.data as Competition),
  slug: r.slug,
  featured: r.featured,
  placeholder: false,
});
/**
 * An event whose last day has passed is shown as completed. Applied when the
 * page is rendered, outside the cache; the status stored in the Admin panel is
 * left unchanged.
 */
const withDateStatus = (c: Competition): Competition => {
  const last = c.endDate ?? c.startDate;
  const today = new Date().toISOString().slice(0, 10);
  return last && last < today && c.status !== "completed" ? { ...c, status: "completed" } : c;
};
export async function getCompetition(slug: string) {
  if (await isPreview()) {
    const db = await getDb();
    const t = schema.competitions;
    const [row] = await db.select().from(t).where(and(eq(t.slug, slug), isNull(t.deletedAt)));
    return row ? withDateStatus(toCompetition(row)) : null;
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

/* ----------------------------------------------------------------- Videos */

export const getVideos = cached("videos", async (): Promise<Video[]> => {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.videos)
    .where(and(eq(schema.videos.published, true), isNull(schema.videos.deletedAt)))
    .orderBy(sql`${schema.videos.date} DESC NULLS LAST`, desc(schema.videos.createdAt));
  return rows.map((r) => {
    const d = r.data as Partial<Video>;
    return {
      slug: r.slug,
      title: d.title!,
      category: d.category ?? "other",
      url: d.url ?? "",
      format: d.format ?? "auto",
      cover: d.cover ?? null,
      coverText: d.coverText ?? null,
      description: d.description ?? null,
      date: r.date,
      duration: d.duration ?? null,
    };
  });
});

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
  const partners: Partner[] = rows.map((r) => {
    const d = r.data as Partner;
    return { ...d, category: d.category ?? null, description: d.description ?? null, slug: r.slug, placeholder: false };
  });

  // Logos uploaded in the Admin panel: take their pixel size from the file library.
  const ids = partners.map((p) => p.logo?.src.match(/^\/files\/([0-9a-f-]{36})$/i)?.[1]).filter((x): x is string => !!x);
  if (ids.length) {
    const sizes = await db
      .select({ id: schema.media.id, width: schema.media.width, height: schema.media.height })
      .from(schema.media)
      .where(inArray(schema.media.id, ids));
    const byId = new Map(sizes.map((m) => [m.id, m]));
    for (const p of partners) {
      const m = p.logo && byId.get(p.logo.src.slice("/files/".length));
      if (p.logo && m?.width && m.height) p.logo = { ...p.logo, width: m.width, height: m.height };
    }
  }
  return partners;
});
