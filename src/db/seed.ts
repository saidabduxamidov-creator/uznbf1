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
import { createHash } from "node:crypto";
import { leaderProfiles } from "@/content/leaderProfiles";
import { defaultMedia } from "@/content/media";
import { defaultNews, newsCover, newsCoverSlugs, newsFromAbroad, newsSeasonFinale } from "@/content/news";
import { defaultOrganization } from "@/content/organization";
import { defaultPartners, fitcityDescription } from "@/content/partners";
import { defaultRegions } from "@/content/regions";
import { editorialPhotos } from "@/lib/editorial-photography";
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
    { key: "seed.news-2026-10-season", articles: newsSeasonFinale },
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
  // President) carries one of these names, its fields are filled — only where
  // still empty or still holding the first (longer) seeded text.
  const leaderRows = await db.select().from(s.leaders);
  for (const { key, match, profile, previous } of leaderProfiles) {
    const row = leaderRows.find((r) => {
      const name = (r.data as { name?: Record<string, string> | null }).name;
      return r.role !== "president" && !!name && Object.values(name).some((n) => match.test(n ?? ""));
    });
    if (!row) continue;
    const [marker] = await db
      .insert(s.settings)
      .values({ key: `seed.leader-profile-${key}-v2`, value: true })
      .onConflictDoNothing()
      .returning({ key: s.settings.key });
    if (!marker) continue;
    const data = { ...(row.data as Record<string, unknown>) };
    for (const field of new Set([...Object.keys(previous), ...Object.keys(profile)])) {
      const current = data[field];
      if (isEmpty(current) || digest(current) === previous[field]) data[field] = profile[field as keyof typeof profile] ?? null;
    }
    await db.update(s.leaders).set({ data, updatedAt: new Date() }).where(eq(s.leaders.slug, row.slug));
  }

  // Shorter biography for Abdulla Jabborov, unless it was edited in the admin.
  const [jabborov] = await db.select().from(s.athletes).where(eq(s.athletes.slug, "abdulla-jabborov"));
  const jabborovBio = defaultAthletes.find((a) => a.slug === "abdulla-jabborov")?.bio;
  if (jabborov && jabborovBio && ["a7b0b400cd4263a9", "5bf903fca96b94dc"].includes(digest((jabborov.data as { bio?: unknown }).bio))) {
    await db
      .update(s.athletes)
      .set({ data: { ...(jabborov.data as Record<string, unknown>), bio: jabborovBio }, updatedAt: new Date() })
      .where(eq(s.athletes.slug, "abdulla-jabborov"));
  }

  // The website-launch announcement is retired from the homepage (moved to the
  // admin trash, restorable for 30 days).
  const [launchMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.news-retire-launch-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (launchMarker) {
    await db
      .update(s.news)
      .set({ deletedAt: new Date() })
      .where(and(eq(s.news.slug, "uznbf-website-launch"), isNull(s.news.deletedAt)));
  }

  // Federation videos from Instagram (Oct 2026), first link shown first. Cover,
  // title and category are taken from each post in the background
  // (lib/server/videoCovers.ts); everything stays editable in Admin → Videolar.
  const [videosMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.videos-instagram-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (videosMarker) {
    const links = ["DXUaMk_iE7R", "Dd3EATOtawW", "DVsn3rMjJWO", "DdT8ooMNN_W", "Dcv-ShnMRD-"];
    const now = Date.now();
    await db
      .insert(s.videos)
      .values(
        links.map((code, i) => ({
          slug: `ig-${code.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`,
          date: null,
          published: true,
          createdAt: new Date(now - i * 1000),
          data: {
            title: { en: "UZNBF on Instagram", uz: "UZNBF Instagramʼda", ru: "UZNBF в Instagram" },
            category: "other",
            url: `https://www.instagram.com/p/${code}/`,
            format: null,
            cover: null,
            coverText: null,
            description: null,
            duration: null,
            autoTitle: true,
            autoCategory: true,
          },
        })),
      )
      .onConflictDoNothing();
  }

  // Covers, titles and order for the Instagram videos (supplied by the
  // federation, Oct 2026). Only fields still holding the seeded defaults change.
  const [videoCoversMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.videos-instagram-covers-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (videoCoversMarker) {
    const L = (en: string, uz: string, ru: string) => ({ en, uz, ru });
    const setup = [
      { slug: "ig-dcv-shnmrd-", category: "memorandums", format: null, title: L("Memorandum signing with FitCity", "FitCity bilan memorandum imzolandi", "Подписание меморандума с FitCity") },
      { slug: "ig-dxuamk-ie7r", category: "other", format: "horizontal", title: L("Opening of a FitCity club", "FitCity klubining ochilishi", "Открытие клуба FitCity") },
      { slug: "ig-dd3eatotaww", category: "other", format: null, title: L("FitCity opening ceremony", "FitCity ochilish marosimi", "Церемония открытия FitCity") },
      { slug: "ig-ddt8oomnn-w", category: "other", format: null, title: L("Inside FitCity", "FitCity ichida", "Внутри FitCity") },
      { slug: "ig-dvsn3rmjjwo", category: "other", format: "horizontal", title: L("FitCity event", "FitCity tadbiri", "Мероприятие FitCity") },
    ];
    const rows = await db.select().from(s.videos).where(inArray(s.videos.slug, setup.map((v) => v.slug)));
    const base = Date.now();
    for (const [i, v] of setup.entries()) {
      const row = rows.find((r) => r.slug === v.slug);
      if (!row) continue;
      const data = { ...(row.data as Record<string, unknown>) };
      if (!data.cover) data.cover = { src: `/media/videos/${v.slug}.webp`, alt: v.title, width: 1080, height: 1920 };
      if (data.autoTitle) data.title = v.title;
      if (data.autoCategory) data.category = v.category;
      if (!data.format) data.format = v.format;
      delete data.autoTitle;
      delete data.autoCategory;
      delete data.coverTriedAt;
      // Newest first on the site, so the first video gets the latest timestamp.
      await db
        .update(s.videos)
        .set({ data, createdAt: new Date(base - i * 1000), updatedAt: new Date() })
        .where(eq(s.videos.slug, v.slug));
    }
  }

  // The memorandum signing and the opening ceremony are played from our own
  // files instead of Instagram (Oct 2026), with covers taken from their best
  // moments. Only videos still linked to the original posts change, and only
  // fields still holding the seeded values; title and order stay as they are.
  const [ownFilesMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.videos-own-files-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (ownFilesMarker) {
    const own = [
      { slug: "ig-dcv-shnmrd-", post: "Dcv-ShnMRD-", file: "fitcity-memorandum", duration: "0:43" },
      { slug: "ig-dd3eatotaww", post: "Dd3EATOtawW", file: "fitcity-opening", duration: "0:29" },
    ];
    const rows = await db.select().from(s.videos).where(inArray(s.videos.slug, own.map((v) => v.slug)));
    for (const v of own) {
      const row = rows.find((r) => r.slug === v.slug);
      const data = { ...((row?.data ?? {}) as Record<string, unknown>) };
      if (!row || !String(data.url ?? "").includes(v.post)) continue;
      const cover = data.cover as { src?: string; alt?: unknown } | null | undefined;
      data.url = `/media/videos/${v.file}.mp4`;
      data.format = "vertical";
      if (!data.duration) data.duration = v.duration;
      if (!cover?.src || cover.src === `/media/videos/${v.slug}.webp`) {
        data.cover = { src: `/media/videos/${v.file}.webp`, alt: cover?.alt ?? data.title, width: 720, height: 1280 };
      }
      await db.update(s.videos).set({ data, updatedAt: new Date() }).where(eq(s.videos.slug, v.slug));
    }
  }

  // Ribbon-cutting video from our own file, shown first (Oct 2026). Added
  // once; afterwards title, category and order are managed in Admin → Videolar.
  const [ribbonMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.videos-ribbon-cutting-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (ribbonMarker) {
    const title = { en: "Ribbon-cutting ceremony", uz: "Lenta kesish marosimi", ru: "Церемония перерезания ленты" };
    await db
      .insert(s.videos)
      .values({
        slug: "ribbon-cutting-ceremony",
        date: null,
        published: true,
        // Newest entry, so it leads the Media section.
        createdAt: new Date(),
        data: {
          title,
          category: "other",
          url: "/media/videos/ribbon-cutting.mp4",
          format: "vertical",
          cover: { src: "/media/videos/ribbon-cutting.webp", alt: title, width: 400, height: 712 },
          coverText: null,
          description: null,
          duration: "0:11",
        },
      })
      .onConflictDoNothing();
  }

  // Media shows only the federation's own video files (Oct 2026): the three
  // remaining Instagram posts go to the admin trash (restorable for 30 days).
  const [instagramOffMarker] = await db
    .insert(s.settings)
    .values({ key: "seed.videos-instagram-retired-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (instagramOffMarker) {
    await db
      .update(s.videos)
      .set({ deletedAt: new Date() })
      .where(and(inArray(s.videos.slug, ["ig-dxuamk-ie7r", "ig-ddt8oomnn-w", "ig-dvsn3rmjjwo"]), isNull(s.videos.deletedAt)));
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

  await photosIntoRecords(db);
}

/**
 * One-time (Oct 2026): the stock photos shown on news and competition cards
 * become the records' own images, so the Admin panel shows exactly what the
 * site shows and every change there reaches the site. Runs after all records
 * above exist; images already replaced in the Admin are kept.
 */
async function photosIntoRecords(db: DB) {
  const [marker] = await db
    .insert(s.settings)
    .values({ key: "seed.photos-into-records-2026-10", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (!marker) return;
  for (const table of [s.news, s.competitions]) {
    const rows = await db.select({ id: table.id, data: table.data }).from(table);
    for (const row of rows) {
      const data = row.data as { image?: { src?: string } | null };
      const photo = data.image?.src ? editorialPhotos[data.image.src] : undefined;
      if (!photo) continue;
      const image = { src: photo.src, alt: photo.alt, ...(photo.focus ? { focus: photo.focus } : {}) };
      await db.update(table).set({ data: { ...data, image }, updatedAt: new Date() }).where(eq(table.id, row.id));
    }
  }
}

/** Key-order independent JSON (jsonb reorders object keys). */
const stable = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(stable).join(",")}]`
    : v && typeof v === "object"
      ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`).join(",")}}`
      : JSON.stringify(v ?? null);
const digest = (v: unknown) => createHash("sha1").update(stable(v)).digest("hex").slice(0, 16);
const isEmpty = (v: unknown) =>
  v == null || v === "" || (typeof v === "object" && Object.values(v as object).every((x) => !x || (Array.isArray(x) && !x.length)));
