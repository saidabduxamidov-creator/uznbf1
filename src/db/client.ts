/**
 * Database connection.
 *
 * - DATABASE_URL set → PostgreSQL (Supabase, Neon, Vercel Postgres, own server).
 * - DATABASE_URL empty → embedded PGlite (real PostgreSQL compiled to WASM)
 *   stored in `.data/pglite` — zero setup for local development or a
 *   single-server install. Not suitable for serverless hosting.
 *
 * Migrations (./drizzle) run automatically on first use, then default
 * content is seeded (see ./seed.ts). Both steps are idempotent.
 */
import path from "node:path";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { seed } from "./seed";

export type DB = NodePgDatabase<typeof schema>;

const MIGRATIONS = path.join(process.cwd(), "drizzle");
const LOCK_ID = 7_270_001;

type Global = typeof globalThis & { __uznbfDb?: Promise<DB> };
const g = globalThis as Global;

async function connectPostgres(url: string): Promise<DB> {
  const { Pool, Client } = await import("pg");
  const ssl = /sslmode=disable|localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false };

  // Migrate on a dedicated connection holding an advisory lock, so parallel
  // cold starts never run migrations twice.
  const client = new Client({ connectionString: url, ssl });
  await client.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [LOCK_ID]);
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    const mdb = drizzlePg(client, { schema, casing: "snake_case" });
    await migrate(mdb, { migrationsFolder: MIGRATIONS });
    await seed(mdb as unknown as DB);
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [LOCK_ID]).catch(() => {});
    await client.end();
  }

  const pool = new Pool({ connectionString: url, ssl, max: Number(process.env.DATABASE_POOL_MAX ?? 5) });
  return drizzlePg(pool, { schema, casing: "snake_case" });
}

async function connectPglite(): Promise<DB> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
  const { mkdirSync } = await import("node:fs");
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle(client, { schema, casing: "snake_case" });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  await seed(db as unknown as DB);
  return db as unknown as DB;
}

/** Shared, lazily-initialised database handle. */
export function getDb(): Promise<DB> {
  if (!g.__uznbfDb) {
    const url = process.env.DATABASE_URL;
    g.__uznbfDb = (url ? connectPostgres(url) : connectPglite()).catch((err) => {
      g.__uznbfDb = undefined; // allow a retry on the next request
      throw err;
    });
  }
  return g.__uznbfDb;
}

export { schema };
