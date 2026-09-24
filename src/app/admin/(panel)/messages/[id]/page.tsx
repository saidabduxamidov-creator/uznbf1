import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { deleteMessage, saveMessageNotes, setMessageStatus } from "@/admin/actions/inbox";
import { ActionButton, NotesForm } from "@/admin/components/Actions";
import { Badge, button, Card, fmtDateTime, PageHeader } from "@/admin/components/ui";
import { msgStatus, topicLabel } from "@/admin/labels";
import { getT } from "@/admin/i18n/server";
import { requireUser } from "@/lib/server/auth";

export async function generateMetadata() {
  return { title: (await getT())("Xabar") };
}

export default async function MessagePage({ params }: PageProps<"/admin/messages/[id]">) {
  const user = await requireUser();
  const t = await getT();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  let [m] = await db.select().from(schema.messages).where(eq(schema.messages.id, id));
  if (!m) notFound();
  if (m.status === "new") {
    [m] = await db.update(schema.messages).set({ status: "read" }).where(eq(schema.messages.id, id)).returning();
  }

  return (
    <>
      <PageHeader
        back={{ href: "/admin/messages", label: t("Xabarlar") }}
        title={m.name}
        description={`${topicLabel[m.topic] ? t(topicLabel[m.topic]) : m.topic} · ${fmtDateTime(m.createdAt)} · ${m.reference}`}
        actions={<Badge tone={msgStatus[m.status].tone}>{t(msgStatus[m.status].label)}</Badge>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title={t("Xabar")} className="lg:col-span-2">
          <p className="whitespace-pre-line p-5 text-[15px] leading-relaxed">{m.message}</p>
          <dl className="grid gap-3 border-t border-ink-950/10 p-5 text-[14px] sm:grid-cols-2">
            <div>
              <dt className="text-[12px] text-stone-600">Email</dt>
              <dd>
                <a className="font-medium text-azure-700 underline" href={`mailto:${m.email}`}>{m.email}</a>
              </dd>
            </div>
            {m.phone && (
              <div>
                <dt className="text-[12px] text-stone-600">{t("Telefon")}</dt>
                <dd>
                  <a className="font-medium text-azure-700 underline" href={`tel:${m.phone.replace(/\s/g, "")}`}>{m.phone}</a>
                </dd>
              </div>
            )}
          </dl>
        </Card>
        <div className="space-y-6">
          <Card title={t("Amallar")}>
            <div className="space-y-3 p-5">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: UZNBF — ${topicLabel[m.topic] ?? ""}`)}`} className={button("primary", "w-full")}>
                ✉ {t("Javob yozish")}
              </a>
              {m.status !== "archived" ? (
                <ActionButton action={setMessageStatus.bind(null, m.id, "archived")} className="w-full" redirectTo="/admin/messages">
                  {t("Arxivga oʻtkazish")}
                </ActionButton>
              ) : (
                <ActionButton action={setMessageStatus.bind(null, m.id, "read")} className="w-full">
                  {t("Arxivdan qaytarish")}
                </ActionButton>
              )}
              {user.role === "admin" && (
                <ActionButton action={deleteMessage.bind(null, m.id)} variant="danger" className="w-full" confirm={t("Xabarni oʻchirasizmi?")} redirectTo="/admin/messages">
                  {t("Oʻchirish")}
                </ActionButton>
              )}
            </div>
          </Card>
          <Card title={t("Ichki izoh")}>
            <div className="p-5">
              <NotesForm initial={m.adminNotes ?? ""} save={saveMessageNotes.bind(null, m.id)} />
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
