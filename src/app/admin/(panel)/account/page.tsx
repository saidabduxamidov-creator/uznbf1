import { PageHeader } from "@/admin/components/ui";
import { getT } from "@/admin/i18n/server";
import { requireUser } from "@/lib/server/auth";
import { AccountClient } from "./AccountClient";

export async function generateMetadata() {
  return { title: (await getT())("Mening hisobim") };
}

export default async function AccountPage() {
  const user = await requireUser();
  const t = await getT();
  return (
    <>
      <PageHeader title={t("Mening hisobim")} description={`${user.name} · ${user.email} · ${user.role === "admin" ? t("Administrator") : t("Muharrir")}`} />
      <AccountClient />
    </>
  );
}
