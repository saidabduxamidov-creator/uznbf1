import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { approveApplication, deleteApplication, saveApplicationNotes, setApplicationStatus } from "@/admin/actions/inbox";
import { ActionButton, NotesForm } from "@/admin/components/Actions";
import { Badge, button, Card, fmtDate, fmtDateTime, PageHeader } from "@/admin/components/ui";
import { appStatus, orgTypeLabel, regionName, roleLabel, typeLabel } from "@/admin/labels";
import { memberNumber } from "@/admin/memberFields";
import { getAdminLang, getT } from "@/admin/i18n/server";
import { requireUser } from "@/lib/server/auth";

export async function generateMetadata() {
  return { title: (await getT())("Ariza") };
}

export default async function ApplicationPage({ params }: PageProps<"/admin/applications/[id]">) {
  const user = await requireUser();
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const [a] = await db.select().from(schema.applications).where(eq(schema.applications.id, id));
  if (!a) notFound();
  const member = a.memberId
    ? (await db.select({ id: schema.members.id, number: schema.members.number }).from(schema.members).where(eq(schema.members.id, a.memberId)))[0]
    : null;

  const rows: Array<[string, React.ReactNode]> = [
    [t("Ariza raqami"), a.reference],
    [t("Aʼzolik turi"), t(typeLabel[a.type])],
    [a.type === "collective" ? t("Tashkilot") : t("F.I.Sh."), a.name],
    ...(a.contactPerson ? [[t("Masʼul shaxs"), a.contactPerson] as [string, string]] : []),
    ...(a.birthDate ? [[t("Tugʻilgan sana"), fmtDate(a.birthDate)] as [string, string]] : []),
    [t("Telefon"), <a key="p" className="text-azure-700 underline" href={`tel:${a.phone.replace(/\s/g, "")}`}>{a.phone}</a>],
    ["Email", <a key="e" className="text-azure-700 underline" href={`mailto:${a.email}`}>{a.email}</a>],
    [t("Hudud"), regionName(a.region, lang)],
    ...(a.role ? [[t("Sportdagi roli"), roleLabel[a.role] ? t(roleLabel[a.role]) : a.role] as [string, string]] : []),
    ...(a.orgType ? [[t("Tashkilot turi"), orgTypeLabel[a.orgType] ? t(orgTypeLabel[a.orgType]) : a.orgType] as [string, string]] : []),
    ...(a.club ? [[t("Klub / tashkilot"), a.club] as [string, string]] : []),
    [t("Sayt tili"), a.locale.toUpperCase()],
    [t("Yuborilgan"), fmtDateTime(a.createdAt)],
  ];

  return (
    <>
      <PageHeader
        back={{ href: "/admin/applications", label: t("Arizalar") }}
        title={a.name}
        description={`${a.reference} · ${fmtDateTime(a.createdAt)}`}
        actions={<Badge tone={appStatus[a.status].tone}>{t(appStatus[a.status].label)}</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title={t("Arizachi maʼlumotlari")}>
            <dl className="divide-y divide-ink-950/[0.06]">
              {rows.map(([k, v]) => (
                <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-3">
                  <dt className="text-[13px] text-stone-600">{k}</dt>
                  <dd className="text-[14px] font-medium sm:col-span-2">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          {(a.experience || a.message) && (
            <Card title={t("Qoʻshimcha maʼlumot")}>
              <div className="space-y-5 p-5 text-[14px] leading-relaxed">
                {a.experience && (
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-600">{t("Sport tajribasi")}</p>
                    <p className="mt-1.5 whitespace-pre-line">{a.experience}</p>
                  </div>
                )}
                {a.message && (
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-600">{t("Xabar")}</p>
                    <p className="mt-1.5 whitespace-pre-line">{a.message}</p>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title={t("Qaror")}>
            <div className="space-y-3 p-5">
              {member ? (
                <div className="border border-verdant-500/30 bg-verdant-500/10 p-4 text-[14px]">
                  {t("Aʼzo sifatida roʻyxatga olingan:")}{" "}
                  <Link href={`/admin/members/${member.id}`} className="font-bold text-verdant-700 underline">
                    {memberNumber(member.number)}
                  </Link>
                </div>
              ) : (
                <ActionButton
                  action={approveApplication.bind(null, a.id)}
                  variant="success"
                  className="w-full"
                  confirm={t("Arizani tasdiqlab, arizachini aʼzolar reyestriga qoʻshasizmi?")}
                >
                  ✓ {t("Tasdiqlash va aʼzo qilish")}
                </ActionButton>
              )}
              {!member && a.status !== "reviewing" && (
                <ActionButton action={setApplicationStatus.bind(null, a.id, "reviewing")} className="w-full">
                  {t("Koʻrib chiqilmoqda deb belgilash")}
                </ActionButton>
              )}
              {!member && a.status !== "rejected" && (
                <ActionButton action={setApplicationStatus.bind(null, a.id, "rejected")} variant="danger" className="w-full" confirm={t("Arizani rad etasizmi?")}>
                  {t("Rad etish")}
                </ActionButton>
              )}
              {!member && a.status === "rejected" && (
                <ActionButton action={setApplicationStatus.bind(null, a.id, "new")} className="w-full">
                  {t("Qayta ochish")}
                </ActionButton>
              )}
              <a href={`mailto:${a.email}?subject=${encodeURIComponent(`UZNBF — ${a.reference}`)}`} className={button("secondary", "w-full")}>
                ✉ {t("Email yozish")}
              </a>
              {a.reviewedBy && <p className="text-[12px] text-stone-600">{t("Oxirgi qaror:")} {a.reviewedBy}</p>}
            </div>
          </Card>
          <Card title={t("Ichki izoh")}>
            <div className="p-5">
              <NotesForm initial={a.adminNotes ?? ""} save={saveApplicationNotes.bind(null, a.id)} />
            </div>
          </Card>
          {user.role === "admin" && (
            <ActionButton
              action={deleteApplication.bind(null, a.id)}
              variant="danger"
              confirm={t("Arizani butunlay oʻchirasizmi? Bu amalni qaytarib boʻlmaydi.")}
              redirectTo="/admin/applications"
            >
              {t("Arizani oʻchirish")}
            </ActionButton>
          )}
        </div>
      </div>
    </>
  );
}
