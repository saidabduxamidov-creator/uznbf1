import { count, eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { logoutAction } from "@/admin/actions/account";
import { Sidebar, type NavGroup } from "@/admin/components/Sidebar";
import { requireUser } from "@/lib/server/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const db = await getDb();
  const [[apps], [msgs]] = await Promise.all([
    db.select({ n: count() }).from(schema.applications).where(eq(schema.applications.status, "new")),
    db.select({ n: count() }).from(schema.messages).where(eq(schema.messages.status, "new")),
  ]);

  const groups: NavGroup[] = [
    { label: "Asosiy", items: [{ href: "/admin", label: "Bosh panel", exact: true }] },
    {
      label: "Aʼzolik",
      items: [
        { href: "/admin/applications", label: "Arizalar", badge: apps.n },
        { href: "/admin/members", label: "Aʼzolar reyestri" },
        { href: "/admin/messages", label: "Xabarlar", badge: msgs.n },
      ],
    },
    {
      label: "Sayt kontenti",
      items: [
        { href: "/admin/leadership", label: "Rahbariyat" },
        { href: "/admin/content/news", label: "Yangiliklar" },
        { href: "/admin/content/competitions", label: "Musobaqalar" },
        { href: "/admin/content/athletes", label: "Sportchilar" },
        { href: "/admin/regions", label: "Hududlar" },
        { href: "/admin/content/documents", label: "Hujjatlar" },
        { href: "/admin/content/partners", label: "Hamkorlar" },
      ],
    },
    {
      label: "Tizim",
      items: [
        ...(user.role === "admin" ? [{ href: "/admin/settings", label: "Sozlamalar" }, { href: "/admin/users", label: "Foydalanuvchilar" }] : []),
        { href: "/admin/activity", label: "Harakatlar jurnali" },
        { href: "/admin/account", label: "Mening hisobim" },
      ],
    },
  ];

  return (
    <div className="min-h-svh">
      <Sidebar groups={groups} user={{ name: user.name, role: user.role }} logout={logoutAction} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">{children}</div>
      </main>
    </div>
  );
}
