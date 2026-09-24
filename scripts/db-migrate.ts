/**
 * Applies migrations and default content, then prints a short summary.
 * Usage: npm run db:migrate   (uses DATABASE_URL, or local PGlite if unset)
 */
import { sql } from "drizzle-orm";
import { getDb, schema } from "../src/db/client";

async function main() {
  const db = await getDb();
  const count = async (t: typeof schema.leaders | typeof schema.regions | typeof schema.documents | typeof schema.adminUsers) =>
    (await db.select({ n: sql<number>`count(*)::int` }).from(t))[0].n;
  console.log("Database ready:", process.env.DATABASE_URL ? "PostgreSQL (DATABASE_URL)" : "PGlite (.data/pglite)");
  console.log({
    leaders: await count(schema.leaders),
    regions: await count(schema.regions),
    documents: await count(schema.documents),
    admins: await count(schema.adminUsers),
  });
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
