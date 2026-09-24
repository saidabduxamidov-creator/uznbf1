"use server";

import { and, count, eq, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db/client";
import { audit } from "@/lib/server/audit";
import { login, logout, requireUser, revokeSessions } from "@/lib/server/auth";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { ADMIN_LANG_COOKIE, isAdminLang, type T } from "../i18n/core";
import { getT } from "../i18n/server";
import type { ActionResult } from "./result";

export type LoginState = { error?: string; email?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const t = await getT();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: t("Email va parolni kiriting."), email };
  const res = await login(email, password);
  if (!res.ok) {
    const error =
      res.reason === "locked"
        ? t("Juda koʻp urinish. 15 daqiqadan soʻng qayta urinib koʻring.")
        : res.reason === "inactive"
          ? t("Bu hisob faolsizlantirilgan.")
          : t("Email yoki parol notoʻgʻri.");
    return { error, email };
  }
  redirect("/admin");
}

/** Admin interface language (no sign-in needed: it only sets a preference cookie). */
export async function setAdminLang(lang: string) {
  if (!isAdminLang(lang)) return;
  (await cookies()).set(ADMIN_LANG_COOKIE, lang, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

const strongEnough = (p: string) => p.length >= 10 && /[A-Za-zА-Яа-я]/.test(p) && /\d/.test(p);
const weak = (t: T) => t("Parol kamida 10 belgidan iborat boʻlib, harf va raqam qatnashishi kerak.");

export async function changeOwnPassword(current: string, next: string): Promise<ActionResult> {
  const user = await requireUser();
  const t = await getT();
  if (!strongEnough(next)) return { ok: false, error: weak(t) };
  const db = await getDb();
  const [row] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.id, user.id));
  if (!row || !(await verifyPassword(current, row.passwordHash))) return { ok: false, error: t("Joriy parol notoʻgʻri.") };
  await db.update(schema.adminUsers).set({ passwordHash: await hashPassword(next) }).where(eq(schema.adminUsers.id, user.id));
  await audit(user, "update", "users", user.id, "Parol oʻzgartirildi");
  return { ok: true };
}

/* ------------------------------------------------------ User management */

export async function createUser(input: { email: string; name: string; role: string; password: string }): Promise<ActionResult> {
  const actor = await requireUser("admin");
  const t = await getT();
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: t("Email notoʻgʻri.") };
  if (!input.name.trim()) return { ok: false, error: t("Ismni kiriting.") };
  if (!strongEnough(input.password)) return { ok: false, error: weak(t) };
  const role = input.role === "admin" ? "admin" : "editor";
  const db = await getDb();
  const [exists] = await db.select({ id: schema.adminUsers.id }).from(schema.adminUsers).where(eq(schema.adminUsers.email, email));
  if (exists) return { ok: false, error: t("Bu email bilan foydalanuvchi allaqachon mavjud.") };
  const [u] = await db
    .insert(schema.adminUsers)
    .values({ email, name: input.name.trim().slice(0, 120), role, passwordHash: await hashPassword(input.password) })
    .returning({ id: schema.adminUsers.id });
  await audit(actor, "create", "users", u.id, `${email} (${role})`);
  return { ok: true };
}

async function assertNotLastAdmin(userId: string) {
  const db = await getDb();
  const [{ n }] = await db
    .select({ n: count() })
    .from(schema.adminUsers)
    .where(and(eq(schema.adminUsers.role, "admin"), eq(schema.adminUsers.active, true), ne(schema.adminUsers.id, userId)));
  return n > 0;
}

export async function updateUser(id: string, patch: { role?: string; active?: boolean }): Promise<ActionResult> {
  const actor = await requireUser("admin");
  const t = await getT();
  if (id === actor.id) return { ok: false, error: t("Oʻz hisobingizning rolini yoki holatini oʻzgartira olmaysiz.") };
  const db = await getDb();
  const [target] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  if (!target) return { ok: false, error: t("Foydalanuvchi topilmadi.") };
  const demoting = target.role === "admin" && (patch.role === "editor" || patch.active === false);
  if (demoting && !(await assertNotLastAdmin(id))) return { ok: false, error: t("Kamida bitta faol administrator qolishi kerak.") };

  const set: Partial<typeof schema.adminUsers.$inferInsert> = {};
  if (patch.role === "admin" || patch.role === "editor") set.role = patch.role;
  if (typeof patch.active === "boolean") set.active = patch.active;
  await db.update(schema.adminUsers).set(set).where(eq(schema.adminUsers.id, id));
  if (patch.active === false) await revokeSessions(id);
  await audit(actor, "update", "users", id, `${target.email}: ${JSON.stringify(patch)}`);
  return { ok: true };
}

export async function resetUserPassword(id: string, password: string): Promise<ActionResult> {
  const actor = await requireUser("admin");
  const t = await getT();
  if (!strongEnough(password)) return { ok: false, error: weak(t) };
  const db = await getDb();
  const res = await db
    .update(schema.adminUsers)
    .set({ passwordHash: await hashPassword(password) })
    .where(eq(schema.adminUsers.id, id))
    .returning({ email: schema.adminUsers.email });
  if (!res.length) return { ok: false, error: t("Foydalanuvchi topilmadi.") };
  await revokeSessions(id);
  await audit(actor, "update", "users", id, `${res[0].email}: parol yangilandi`);
  return { ok: true };
}

export async function deleteUser(id: string): Promise<ActionResult> {
  const actor = await requireUser("admin");
  const t = await getT();
  if (id === actor.id) return { ok: false, error: t("Oʻz hisobingizni oʻchira olmaysiz.") };
  const db = await getDb();
  const [target] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  if (!target) return { ok: false, error: t("Foydalanuvchi topilmadi.") };
  if (target.role === "admin" && !(await assertNotLastAdmin(id))) return { ok: false, error: t("Kamida bitta faol administrator qolishi kerak.") };
  await db.delete(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  await audit(actor, "delete", "users", id, target.email);
  return { ok: true };
}
