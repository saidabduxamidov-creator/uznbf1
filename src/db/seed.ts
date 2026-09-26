/**
 * Idempotent initial content: the five leadership positions, the 14 regions,
 * the Charter entry and organisation settings. Existing rows are never
 * overwritten, so edits made in the Admin panel are always preserved.
 */
import { eq, sql } from "drizzle-orm";
import { defaultDocuments } from "@/content/documents";
import { defaultLeaders } from "@/content/leadership";
import { defaultMedia } from "@/content/media";
import { defaultOrganization } from "@/content/organization";
import { defaultPartners } from "@/content/partners";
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

  // One-time: FitCity moved to the front. Only reorders when the original
  // order (tift 0, isft 1, fitcity 2) was never changed in the Admin panel.
  const [reorder] = await db
    .insert(s.settings)
    .values({ key: "seed.partners-order-2", value: true })
    .onConflictDoNothing()
    .returning({ key: s.settings.key });
  if (reorder) {
    const rows = await db.select({ slug: s.partners.slug, sortOrder: s.partners.sortOrder }).from(s.partners);
    const order = Object.fromEntries(rows.map((r) => [r.slug, r.sortOrder]));
    if (order.tift === 0 && order.isft === 1 && order.fitcity === 2) {
      for (const [slug, sortOrder] of [["fitcity", 0], ["tift", 1], ["isft", 2]] as const) {
        await db.update(s.partners).set({ sortOrder }).where(eq(s.partners.slug, slug));
      }
    }
  }
}
