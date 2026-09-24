import "server-only";
import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db/client";

/**
 * Fixed-window rate limiter stored in the database (works across serverless
 * instances). Returns whether the action is allowed right now.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number, lockSeconds = 0) {
  const db = await getDb();
  const [row] = await db
    .insert(schema.rateLimits)
    .values({ key, count: 1 })
    .onConflictDoUpdate({
      target: schema.rateLimits.key,
      set: {
        count: sql`CASE WHEN ${schema.rateLimits.windowStart} < now() - make_interval(secs => ${windowSeconds}) THEN 1 ELSE ${schema.rateLimits.count} + 1 END`,
        windowStart: sql`CASE WHEN ${schema.rateLimits.windowStart} < now() - make_interval(secs => ${windowSeconds}) THEN now() ELSE ${schema.rateLimits.windowStart} END`,
      },
    })
    .returning();

  if (row.lockedUntil && row.lockedUntil > new Date()) return { allowed: false, retryAfter: row.lockedUntil };
  if (row.count > limit) {
    if (lockSeconds > 0) {
      const until = new Date(Date.now() + lockSeconds * 1000);
      await db.update(schema.rateLimits).set({ lockedUntil: until }).where(eq(schema.rateLimits.key, key));
      return { allowed: false, retryAfter: until };
    }
    return { allowed: false, retryAfter: null };
  }
  return { allowed: true, retryAfter: null };
}

export async function resetRateLimit(key: string) {
  const db = await getDb();
  await db.delete(schema.rateLimits).where(eq(schema.rateLimits.key, key));
}
