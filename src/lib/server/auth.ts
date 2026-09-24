import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, count, eq, gt } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb, schema } from "@/db/client";
import { hashPassword, verifyPassword } from "./password";
import { rateLimit, resetRateLimit } from "./rate-limit";

export const SESSION_COOKIE = "uznbf_admin";
const SESSION_DAYS = 14;

export type AdminRole = "admin" | "editor";
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= hashPassword(randomBytes(16).toString("hex")));

/**
 * First-run bootstrap: when no admin exists yet, the account from
 * ADMIN_EMAIL / ADMIN_PASSWORD is created as the first administrator.
 */
export async function ensureBootstrapAdmin() {
  const db = await getDb();
  const [{ n }] = await db.select({ n: count() }).from(schema.adminUsers);
  if (n > 0) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) return;
  await db
    .insert(schema.adminUsers)
    .values({ email, name: "Administrator", role: "admin", passwordHash: await hashPassword(password) })
    .onConflictDoNothing();
}

export async function hasAnyAdmin() {
  const db = await getDb();
  const [{ n }] = await db.select({ n: count() }).from(schema.adminUsers);
  return n > 0;
}

async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}

export type LoginResult = { ok: true } | { ok: false; reason: "invalid" | "locked" | "inactive" };

export async function login(emailRaw: string, password: string): Promise<LoginResult> {
  const email = emailRaw.trim().toLowerCase();
  const ip = await clientIp();

  // 5 failed attempts per account / 20 per IP within 15 minutes → 15 minute lock.
  const byUser = await rateLimit(`login:${email}`, 5, 900, 900);
  const byIp = await rateLimit(`login-ip:${ip}`, 20, 900, 900);
  if (!byUser.allowed || !byIp.allowed) return { ok: false, reason: "locked" };

  await ensureBootstrapAdmin();
  const db = await getDb();
  const [user] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.email, email)).limit(1);
  // Always run a hash comparison so timing does not reveal whether the email exists.
  const valid = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid) return { ok: false, reason: "invalid" };
  if (!user.active) return { ok: false, reason: "inactive" };

  await resetRateLimit(`login:${email}`);
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  const ua = (await headers()).get("user-agent")?.slice(0, 250) ?? null;
  await db.insert(schema.sessions).values({ id: sha256(token), userId: user.id, expiresAt, userAgent: ua });
  await db.update(schema.adminUsers).set({ lastLoginAt: new Date() }).where(eq(schema.adminUsers.id, user.id));

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return { ok: true };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(token)));
  }
  jar.delete(SESSION_COOKIE);
}

/** Current admin user (memoised per request), or null. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      id: schema.adminUsers.id,
      email: schema.adminUsers.email,
      name: schema.adminUsers.name,
      role: schema.adminUsers.role,
      active: schema.adminUsers.active,
    })
    .from(schema.sessions)
    .innerJoin(schema.adminUsers, eq(schema.sessions.userId, schema.adminUsers.id))
    .where(and(eq(schema.sessions.id, sha256(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  if (!row || !row.active) return null;
  return { id: row.id, email: row.email, name: row.name, role: row.role };
});

/** Guards admin pages and server actions. */
export async function requireUser(role?: AdminRole): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (role === "admin" && user.role !== "admin") redirect("/admin?denied=1");
  return user;
}

/** Signs a user out of every device (used after password changes / deactivation). */
export async function revokeSessions(userId: string) {
  const db = await getDb();
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
}
