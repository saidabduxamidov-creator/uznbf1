/**
 * Lists admin interface strings that have no Russian translation yet.
 * Usage: npm run i18n:check   (exits with code 1 when something is missing)
 *
 * Sources: every t("…") / ta("…") call in src/, plus the labels, help texts
 * and options of the declarative admin forms and status labels.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { entities, leaderFields, mediaFields, organizationFields, regionFields } from "../src/admin/entities";
import type { FieldDef } from "../src/admin/fields";
import * as labels from "../src/admin/labels";
import { memberFields } from "../src/admin/memberFields";
import { ru } from "../src/admin/i18n/ru";
import { defaultRegions } from "../src/content/regions";

const keys = new Set<string>();

function walk(dir: string) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.(tsx?|mts)$/.test(name)) {
      const src = readFileSync(full, "utf8");
      for (const m of src.matchAll(/\bta?\(\s*"((?:[^"\\]|\\.)*)"/g)) keys.add(JSON.parse(`"${m[1]}"`));
    }
  }
}
walk(path.join(process.cwd(), "src"));

function addFields(fields: FieldDef[]) {
  for (const f of fields) {
    keys.add(f.label);
    if (f.help) keys.add(f.help);
    if ("placeholder" in f && f.placeholder) keys.add(f.placeholder);
    if (f.type === "repeater") {
      keys.add(f.addLabel);
      addFields(f.fields);
    }
    if ((f.type === "select" && !f.name.toLowerCase().includes("region")) || f.type === "checkboxes") for (const o of f.options) keys.add(o.label);
  }
}
for (const e of Object.values(entities)) {
  keys.add(e.title);
  keys.add(e.singular);
  keys.add(e.description);
  addFields(e.fields);
}
[leaderFields, mediaFields, organizationFields, regionFields, memberFields].forEach(addFields);
for (const value of Object.values(labels)) {
  if (typeof value !== "object") continue;
  for (const v of Object.values(value as Record<string, unknown>)) keys.add(typeof v === "string" ? v : (v as { label: string }).label);
}

// Used dynamically: region names in selects, and fixed activity-log summaries.
for (const r of defaultRegions) keys.add(r.name.uz).add(r.center.uz);
["Eʼlon qilindi", "Qoralamaga qaytarildi", "Arxivlandi", "Parol oʻzgartirildi"].forEach((k) => keys.add(k));

const missing = [...keys].filter((k) => k && !/^[\s\d\W]*$/.test(k) && !ru[k]).sort();
const unused = Object.keys(ru).filter((k) => !keys.has(k));

if (process.argv.includes("--json")) console.log(JSON.stringify(missing, null, 2));
else {
  if (unused.length) console.log(`Unused Russian entries (${unused.length}):\n  ${unused.join("\n  ")}\n`);
  if (missing.length) console.log(`Missing Russian translations (${missing.length}):\n  ${missing.join("\n  ")}`);
  else console.log(`All ${keys.size} admin strings are translated.`);
}
process.exit(missing.length ? 1 : 0);
