import { and, asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { memberStatus, regionName, roleLabel, typeLabel } from "@/admin/labels";
import { memberNumber } from "@/admin/memberFields";
import { getAdminLang, getT } from "@/admin/i18n/server";
import { getSessionUser } from "@/lib/server/auth";

/** CSV export of the member registry (opens directly in Excel, UTF-8 with BOM). */
export async function GET(request: Request) {
  if (!(await getSessionUser())) return new Response("Unauthorized", { status: 401 });
  const sp = new URL(request.url).searchParams;
  const [t, lang] = await Promise.all([getT(), getAdminLang()]);
  const tb = schema.members;
  const conds = [];
  if (sp.get("status")) conds.push(eq(tb.status, sp.get("status") as never));
  if (sp.get("region")) conds.push(eq(tb.region, sp.get("region")!));
  if (sp.get("type")) conds.push(eq(tb.type, sp.get("type") as never));
  const db = await getDb();
  const rows = await db.select().from(tb).where(conds.length ? and(...conds) : undefined).orderBy(asc(tb.number));

  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    // Neutralise spreadsheet formulas and quote every cell.
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const header = [t("Raqam"), t("Turi"), t("Holati"), t("F.I.Sh. / Tashkilot"), t("Masʼul shaxs"), t("Tugʻilgan sana"), t("Telefon"), "Email", t("Hudud"), t("Roli"), t("Klub"), t("Aʼzo boʻlgan sana"), t("Izoh")];
  const lines = rows.map((m) =>
    [
      memberNumber(m.number),
      t(typeLabel[m.type]),
      t(memberStatus[m.status].label),
      m.name,
      m.contactPerson,
      m.birthDate,
      m.phone,
      m.email,
      regionName(m.region, lang),
      m.role && roleLabel[m.role] ? t(roleLabel[m.role]) : "",
      m.club,
      m.joinedAt,
      m.notes,
    ]
      .map(esc)
      .join(";"),
  );
  const csv = "﻿" + [header.map(esc).join(";"), ...lines].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="uznbf-azolar-${date}.csv"`,
      "cache-control": "no-store",
    },
  });
}
