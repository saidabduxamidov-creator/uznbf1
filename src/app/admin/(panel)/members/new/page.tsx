import { saveMember } from "@/admin/actions/inbox";
import { Editor } from "@/admin/components/Editor";
import { PageHeader } from "@/admin/components/ui";
import { toFormValues } from "@/admin/fields";
import { memberFields } from "@/admin/memberFields";
import { getT } from "@/admin/i18n/server";

export async function generateMetadata() {
  return { title: (await getT())("Yangi aʼzo") };
}

export default async function NewMemberPage() {
  const t = await getT();
  const initial = toFormValues(memberFields, { type: "individual", status: "active", joinedAt: new Date().toISOString().slice(0, 10) });
  return (
    <>
      <PageHeader back={{ href: "/admin/members", label: t("Aʼzolar reyestri") }} title={t("Yangi aʼzo")} description={t("Aʼzoni qoʻlda roʻyxatga olish. Raqam avtomatik beriladi.")} />
      <Editor fields={memberFields} initial={initial} save={saveMember.bind(null, null)} redirectOnCreate="/admin/members/{id}" submitLabel={t("Aʼzoni qoʻshish")} />
    </>
  );
}
