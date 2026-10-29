import { count, eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { logoutAction } from "@/admin/actions/account";
import { Sidebar, type NavGroup } from "@/admin/components/Sidebar";
import { getT } from "@/admin/i18n/server";
import { features } from "@/lib/features";
import { requireUser } from "@/lib/server/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const t = await getT();
  const db = await getDb();
  const [[apps], [msgs]] = await Promise.all([
    db.select({ n: count() }).from(schema.applications).where(eq(schema.applications.status, "new")),
    db.select({ n: count() }).from(schema.messages).where(eq(schema.messages.status, "new")),
  ]);

  const groups: NavGroup[] = [
    { label: t("Asosiy"), items: [{ href: "/admin", label: t("Bosh panel"), exact: true }] },
    {
      label: t("Sayt kontenti"),
      items: [
        { href: "/admin/content/news", label: t("Yangiliklar") },
        { href: "/admin/content/competitions", label: t("Musobaqalar") },
        { href: "/admin/content/athletes", label: t("Sportchilar") },
        { href: "/admin/content/videos", label: t("Videolar") },
        { href: "/admin/leadership", label: t("Rahbariyat") },
        { href: "/admin/regions", label: t("Hududlar") },
        // Hidden like the Documents section of the site (lib/features.ts).
        ...(features.documents ? [{ href: "/admin/content/documents", label: t("Hujjatlar") }] : []),
        { href: "/admin/content/partners", label: t("Hamkorlar") },
        { href: "/admin/media", label: t("Fayllar kutubxonasi") },
      ],
    },
    {
      label: t("Aʼzolik"),
      items: [
        { href: "/admin/applications", label: t("Arizalar"), badge: apps.n },
        { href: "/admin/members", label: t("Aʼzolar reyestri") },
        { href: "/admin/messages", label: t("Xabarlar"), badge: msgs.n },
      ],
    },
    {
      label: t("Tizim"),
      items: [
        ...(user.role === "admin" ? [{ href: "/admin/settings", label: t("Sozlamalar") }, { href: "/admin/users", label: t("Foydalanuvchilar") }] : []),
        { href: "/admin/activity", label: t("Harakatlar jurnali") },
        { href: "/admin/account", label: t("Mening hisobim") },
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
