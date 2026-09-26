/**
 * Creates (or resets the password of) an administrator account and lifts any
 * login lock from failed attempts.
 * Usage: npm run admin:create -- email@example.com "StrongPassword123" "Full Name"
 * Without DATABASE_URL (local database in .data), stop `npm run dev` first.
 */
import { eq, like, or } from "drizzle-orm";
import { getDb, schema } from "../src/db/client";
import { hashPassword } from "../src/lib/server/password";

async function main() {
  const [email, password, name = "Administrator"] = process.argv.slice(2);
  if (!email || !password) {
    console.error('Usage: npm run admin:create -- email@example.com "StrongPassword123" "Full Name"');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error("Password must be at least 10 characters.");
    process.exit(1);
  }
  const db = await getDb();
  const normalized = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const [existing] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.email, normalized));
  if (existing) {
    await db.update(schema.adminUsers).set({ passwordHash, active: true, role: "admin" }).where(eq(schema.adminUsers.id, existing.id));
    await db.delete(schema.sessions).where(eq(schema.sessions.userId, existing.id));
    console.log(`Updated administrator ${normalized} (password reset, sessions revoked).`);
  } else {
    await db.insert(schema.adminUsers).values({ email: normalized, name, role: "admin", passwordHash });
    console.log(`Created administrator ${normalized}.`);
  }
  // Failed attempts may have locked the account or this computer for 15 minutes.
  await db
    .delete(schema.rateLimits)
    .where(or(eq(schema.rateLimits.key, `login:${normalized}`), like(schema.rateLimits.key, "login-ip:%")));
  console.log("Login locks cleared. You can sign in now at /admin.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
