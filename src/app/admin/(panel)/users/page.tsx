import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { fmtDateTime, PageHeader } from "@/admin/components/ui";
import { requireUser } from "@/lib/server/auth";
import { UsersClient } from "./UsersClient";

export const metadata = { title: "Foydalanuvchilar" };

export default async function UsersPage() {
  const me = await requireUser("admin");
  const db = await getDb();
  const users = await db
    .select({
      id: schema.adminUsers.id,
      email: schema.adminUsers.email,
      name: schema.adminUsers.name,
      role: schema.adminUsers.role,
      active: schema.adminUsers.active,
      lastLoginAt: schema.adminUsers.lastLoginAt,
    })
    .from(schema.adminUsers)
    .orderBy(asc(schema.adminUsers.createdAt));
  return (
    <>
      <PageHeader title="Foydalanuvchilar" description="Admin panelga kira oladigan xodimlar. Har bir xodimga alohida hisob yarating." />
      <UsersClient users={users.map((u) => ({ ...u, lastLoginAt: u.lastLoginAt ? fmtDateTime(u.lastLoginAt) : null }))} me={me.id} />
    </>
  );
}
