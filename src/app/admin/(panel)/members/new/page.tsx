import { saveMember } from "@/admin/actions/inbox";
import { Editor } from "@/admin/components/Editor";
import { PageHeader } from "@/admin/components/ui";
import { toFormValues } from "@/admin/fields";
import { memberFields } from "@/admin/memberFields";

export const metadata = { title: "Yangi aʼzo" };

export default function NewMemberPage() {
  const initial = toFormValues(memberFields, { type: "individual", status: "active", joinedAt: new Date().toISOString().slice(0, 10) });
  return (
    <>
      <PageHeader back={{ href: "/admin/members", label: "Aʼzolar reyestri" }} title="Yangi aʼzo" description="Aʼzoni qoʻlda roʻyxatga olish. Raqam avtomatik beriladi." />
      <Editor fields={memberFields} initial={initial} save={saveMember.bind(null, null)} redirectOnCreate="/admin/members/{id}" submitLabel="Aʼzoni qoʻshish" />
    </>
  );
}
