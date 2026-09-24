import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { deleteMember, saveMember } from "@/admin/actions/inbox";
import { ActionButton } from "@/admin/components/Actions";
import { Editor } from "@/admin/components/Editor";
import { PageHeader } from "@/admin/components/ui";
import { toFormValues } from "@/admin/fields";
import { memberFields, memberNumber } from "@/admin/memberFields";
import { getT } from "@/admin/i18n/server";
import { requireUser } from "@/lib/server/auth";

export async function generateMetadata() {
  return { title: (await getT())("Aʼzo") };
}

export default async function MemberPage({ params }: PageProps<"/admin/members/[id]">) {
  const user = await requireUser();
  const t = await getT();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const [m] = await db.select().from(schema.members).where(eq(schema.members.id, id));
  if (!m) notFound();

  return (
    <>
      <PageHeader
        back={{ href: "/admin/members", label: t("Aʼzolar reyestri") }}
        title={m.name}
        description={t("Aʼzo raqami: {n}", { n: memberNumber(m.number) })}
        actions={
          <>
            {m.applicationId && (
              <Link href={`/admin/applications/${m.applicationId}`} className="inline-flex h-10 items-center text-[13px] font-semibold text-azure-700">
                {t("Asl ariza →")}
              </Link>
            )}
            {user.role === "admin" && (
              <ActionButton action={deleteMember.bind(null, m.id)} variant="danger" confirm={t("Aʼzoni reyestrdan oʻchirasizmi?")} redirectTo="/admin/members">
                {t("Oʻchirish")}
              </ActionButton>
            )}
          </>
        }
      />
      <Editor fields={memberFields} initial={toFormValues(memberFields, m as never)} save={saveMember.bind(null, m.id)} />
    </>
  );
}
