import { PageHeader } from "@/admin/components/ui";
import { requireUser } from "@/lib/server/auth";
import { AccountClient } from "./AccountClient";

export const metadata = { title: "Mening hisobim" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <PageHeader title="Mening hisobim" description={`${user.name} · ${user.email} · ${user.role === "admin" ? "Administrator" : "Muharrir"}`} />
      <AccountClient />
    </>
  );
}
