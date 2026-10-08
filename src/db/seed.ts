/**
 * Idempotent initial content: the five leadership positions, the 14 regions,
 * the Charter entry and organisation settings. Existing rows are never
 * overwritten, so edits made in the Admin panel are always preserved.
 */
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { defaultAthletes } from "@/content/athletes";
import { defaultDocuments } from "@/content/documents";
import { globalCompetitions } from "@/content/globalCompetitions";
import { defaultLeaders } from "@/content/leadership";
import { leaderProfiles } from "@/content/leaderProfiles";
import { defaultMedia } from "@/content/media";
import { defaultNews, newsCover, newsCoverSlugs, newsFromAbroad } from "@/content/news";
import { defaultOrganization } from "@/content/organization";
import { defaultPartners, fitcityDescription } from "@/content/partners";
import { defaultRegions } from "@/content/regions";
import type { DB } from "./client";
import * as s from "./schema";

export async function seed(db: DB) {
  await db
    .insert(s.leaders)
    .values(
      defaultLeaders.map(({ slug, role, order, placeholder: _p, ...data }) => ({
        slug,
        role,
        sortOrder: order,
        published: false,
        data,
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(s.regions)
    .values(defaultRegions.map(({ slug, ...data }, i) => ({ slug, sortOrder: i, data })))
    .onConflictDoNothing();

  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(s.documents);
  if (count === 0) {
    await db.insert(s.documents).values(
      defaultDocuments.map(({ slug, ...data }, i) => ({
        slug,
        sortOrder: i,
        // Only the Charter is listed publicly until files are uploaded.
        published: data.kind === "charter",
        data,
      })),
    );
  }

  await db
    .insert(s.settings)
    .values([
      { key: "organization", value: defaultOrganization },
      { key: "media", value: defaultMedia },
    ])
    .onConflictDoNothing();

  // Partners are added once; after that they are managed in the Admin panel
  // (a marker in settings keeps deleted partners from coming back).
  const [marker] = await db
    .insert(s.settings)
    .values({ key: "seed.partners", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (marker) {
    await db
      .insert(s.partners)
      .values(defaultPartners.map(({ slug, ...data }, i) => ({ slug, sortOrder: i, published: true, data })))
      .onConflictDoNothing();
  }

  // One-time (Oct 2026): FitCity is the only partner. The two universities go
  // to the trash (restorable in the Admin panel for 30 days) and FitCity gets
  // its description unless one was already entered.
  const [fitcityOnly] = await db
    .insert(s.settings)
    .values({ key: "seed.partners-fitcity-only", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (fitcityOnly) {
    await db
      .update(s.partners)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(and(inArray(s.partners.slug, ["tift", "isft"]), isNull(s.partners.deletedAt)));
    const [fitcity] = await db.select({ data: s.partners.data }).from(s.partners).where(eq(s.partners.slug, "fitcity"));
    const data = fitcity?.data as Record<string, unknown> | undefined;
    if (data && !data.description) {
      await db
        .update(s.partners)
        .set({ data: { ...data, description: fitcityDescription }, updatedAt: new Date() })
        .where(eq(s.partners.slug, "fitcity"));
    }
  }

  // Articles are added once per batch; afterwards they are managed in the
  // Admin panel and deleted ones do not come back.
  const newsBatches = [
    { key: "seed.news-2026-10", articles: defaultNews },
    { key: "seed.news-2026-10-abroad", articles: newsFromAbroad },
  ];
  for (const batch of newsBatches) {
    const [added] = await db
      .insert(s.settings)
      .values({ key: batch.key, value: true })
      .onConflictDoNothing()
      .returning({ key: s.settings.key });
    if (added) {
      await db
        .insert(s.news)
        .values(batch.articles.map(({ slug, date, ...data }) => ({ slug, date, published: true, data })))
        .onConflictDoNothing();
    }
  }

  // One-time: designed covers for the articles above, added only where no
  // image has been set yet (photos uploaded in the Admin panel are kept).
  const [covers] = await db
    .insert(s.settings)
    .values({ key: "seed.news-covers-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (covers) {
    const rows = await db.select({ slug: s.news.slug, data: s.news.data }).from(s.news).where(inArray(s.news.slug, newsCoverSlugs));
    for (const row of rows) {
      const data = row.data as Record<string, unknown>;
      if (data.image) continue;
      await db
        .update(s.news)
        .set({ data: { ...data, image: newsCover(row.slug) }, updatedAt: new Date() })
        .where(eq(s.news.slug, row.slug));
    }
  }

  // Athlete profiles are added once (Oct 2026); afterwards they are managed
  // in the Admin panel (portraits are uploaded there).
  const [athletesMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.athletes-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (athletesMarker) {
    await db
      .insert(s.athletes)
      .values(defaultAthletes.map(({ slug, sortOrder, ...data }) => ({ slug, sortOrder, published: true, data })))
      .onConflictDoNothing();
  }

  // Oct 2026 update: Mikhail Volinkin (athlete and Head Coach) leads the list
  // and Abdulla Jabborov joins the roster.
  const [rosterMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.athletes-2026-10-roster", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (rosterMarker) {
    const [volinkin] = await db.select().from(s.athletes).where(eq(s.athletes.slug, "mikhail-volinkin"));
    if (volinkin) {
      await db
        .update(s.athletes)
        .set({ sortOrder: 0, data: { ...(volinkin.data as Record<string, unknown>), headCoach: true }, updatedAt: new Date() })
        .where(eq(s.athletes.slug, "mikhail-volinkin"));
    }
    await db
      .insert(s.athletes)
      .values(defaultAthletes.filter((a) => a.slug === "abdulla-jabborov").map(({ slug, sortOrder, ...data }) => ({ slug, sortOrder, published: true, data })))
      .onConflictDoNothing();
  }

  // Roster order (Oct 2026): Volinkin, Jabborov, Umurzakov, Bakhriev, Turdikulova.
  const [orderMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.athletes-2026-10-order", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (orderMarker) {
    const order = ["mikhail-volinkin", "abdulla-jabborov", "pavel-umurzakov", "farkhod-bakhriev", "guljahon-turdikulova"];
    for (const [i, slug] of order.entries()) await db.update(s.athletes).set({ sortOrder: i }).where(eq(s.athletes.slug, slug));
  }

  // Public-record profiles for officials: once a position (other than the
  // President) carries one of these names, its empty fields are filled once.
  const leaderRows = await db.select().from(s.leaders);
  for (const { key, match, profile } of leaderProfiles) {
    const row = leaderRows.find((r) => {
      const name = (r.data as { name?: Record<string, string> | null }).name;
      return r.role !== "president" && !!name && Object.values(name).some((n) => match.test(n ?? ""));
    });
    if (!row) continue;
    const [marker] = await db
      .insert(s.settings)
      .values({ key: `seed.leader-profile-${key}`, value: true })
      .onConflictDoNothing()
      .returning({ key: s.settings.key });
    if (!marker) continue;
    const data = { ...(row.data as Record<string, unknown>) };
    const empty = (v: unknown) =>
      v == null || v === "" || (typeof v === "object" && Object.values(v as object).every((x) => !x || (Array.isArray(x) && !x.length)));
    for (const [field, value] of Object.entries(profile)) if (empty(data[field])) data[field] = value;
    await db.update(s.leaders).set({ data, updatedAt: new Date() }).where(eq(s.leaders.slug, row.slug));
  }

  // Major international (INBA / PNBA) competitions, added once (Oct 2026). The
  // Natural Olympia becomes the featured event only if none is featured yet.
  const [competitionsMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.competitions-inba-2026", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (competitionsMarker) {
    const [alreadyFeatured] = await db
      .select({ id: s.competitions.id })
      .from(s.competitions)
      .where(and(eq(s.competitions.featured, true), isNull(s.competitions.deletedAt)))
      .limit(1);
    await db
      .insert(s.competitions)
      .values(
        globalCompetitions.map(({ slug, featured, ...data }) => ({
          slug,
          startDate: data.startDate,
          featured: featured && !alreadyFeatured,
          published: true,
          data,
        })),
      )
      .onConflictDoNothing();
  }
}
