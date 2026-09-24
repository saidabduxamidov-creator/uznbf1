import { and, asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db/client";
import { memberStatus, regionName, roleLabel, typeLabel } from "@/admin/labels";
import { memberNumber } from "@/admin/memberFields";
import { getSessionUser } from "@/lib/server/auth";

/** CSV export of the member registry (opens directly in Excel, UTF-8 with BOM). */
export async function GET(request: Request) {
  if (!(await getSessionUser())) return new Response("Unauthorized", { status: 401 });
  const sp = new URL(request.url).searchParams;
  const t = schema.members;
  const conds = [];
  if (sp.get("status")) conds.push(eq(t.status, sp.get("status") as never));
  if (sp.get("region")) conds.push(eq(t.region, sp.get("region")!));
  if (sp.get("type")) conds.push(eq(t.type, sp.get("type") as never));
  const db = await getDb();
  const rows = await db.select().from(t).where(conds.length ? and(...conds) : undefined).orderBy(asc(t.number));

  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    // Neutralise spreadsheet formulas and quote every cell.
    return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const header = ["Raqam", "Turi", "Holati", "F.I.Sh. / Tashkilot", "Masʼul shaxs", "Tugʻilgan sana", "Telefon", "Email", "Hudud", "Roli", "Klub", "Aʼzo boʻlgan sana", "Izoh"];
  const lines = rows.map((m) =>
    [
      memberNumber(m.number),
      typeLabel[m.type],
      memberStatus[m.status].label,
      m.name,
      m.contactPerson,
      m.birthDate,
      m.phone,
      m.email,
      regionName(m.region),
      m.role ? roleLabel[m.role] : "",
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
