/**
 * Declarative field definitions for Admin forms.
 * The same definitions drive the form UI (client) and the server-side
 * normalisation / validation, so a field is described exactly once.
 */
import type { Locale } from "@/i18n/config";
import { paragraphsToDoc, sanitizeRichDoc, type RichDoc } from "@/lib/rich-text";
import { tUz, type T } from "./i18n/core";

export const LOCALES: Locale[] = ["uz", "ru", "en"];
export const LOCALE_NAMES: Record<Locale, string> = { uz: "Oʻzbekcha", ru: "Русский", en: "English" };

interface Base {
  name: string;
  label: string;
  help?: string;
  required?: boolean;
  /** Grid width on desktop. */
  width?: "full" | "half" | "third";
}

export type FieldDef =
  | (Base & {
      type: "text" | "email" | "url" | "tel";
      placeholder?: string;
      /** url: also accept a path on this site, e.g. /media/videos/clip.mp4 */
      allowSitePath?: boolean;
    })
  | (Base & { type: "textarea"; rows?: number })
  | (Base & { type: "ltext"; placeholder?: string })
  | (Base & { type: "ltextarea"; rows?: number })
  | (Base & { type: "llist"; rows?: number })
  | (Base & { type: "lparagraphs"; rows?: number })
  /** Formatted text (headings, lists, links, images) per language. */
  | (Base & { type: "richtext" })
  | (Base & { type: "number"; min?: number; max?: number })
  | (Base & { type: "date" })
  | (Base & { type: "switch" })
  | (Base & { type: "select"; options: Array<{ value: string; label: string }>; allowEmpty?: boolean })
  | (Base & { type: "checkboxes"; options: Array<{ value: string; label: string }> })
  /** fit "contain": logos, shown whole without a focus point (photos default to "cover"). */
  | (Base & { type: "image"; aspect?: string; fit?: "cover" | "contain" })
  | (Base & { type: "pdf" })
  | (Base & { type: "repeater"; fields: FieldDef[]; addLabel: string })
  | (Base & { type: "heading" });

export type Values = Record<string, unknown>;
export type FieldErrors = Record<string, string>;

const isBlank = (v: unknown) => v == null || (typeof v === "string" && v.trim() === "");

/**
 * Normalises raw form input into clean document data, collecting errors.
 * `t` translates error messages into the admin's interface language.
 */
export function normalize(fields: FieldDef[], input: Values, t: T = tUz, prefix = ""): { data: Values; errors: FieldErrors } {
  const data: Values = {};
  const errors: FieldErrors = {};
  const err = (name: string, msg: string) => (errors[prefix + name] = msg);

  for (const f of fields) {
    if (f.type === "heading") continue;
    const raw = input[f.name];

    switch (f.type) {
      case "text":
      case "email":
      case "url":
      case "tel":
      case "textarea": {
        const v = typeof raw === "string" ? raw.trim() : "";
        if (!v) {
          if (f.required) err(f.name, t("Toʻldirish majburiy"));
          data[f.name] = null;
          break;
        }
        if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) err(f.name, t("Email notoʻgʻri"));
        if (f.type === "url" && !/^https?:\/\/\S+$/i.test(v) && !(f.allowSitePath && /^\/[\w-]\S*$/.test(v)))
          err(f.name, t("Havola https:// bilan boshlanishi kerak"));
        data[f.name] = v.slice(0, f.type === "textarea" ? 5000 : 500);
        break;
      }
      case "ltext":
      case "ltextarea": {
        const obj = (raw ?? {}) as Record<string, unknown>;
        const out: Record<string, string> = {};
        for (const l of LOCALES) out[l] = typeof obj[l] === "string" ? (obj[l] as string).trim().slice(0, 5000) : "";
        const empty = LOCALES.every((l) => !out[l]);
        if (empty && f.required) err(f.name, t("Kamida oʻzbekcha matn majburiy"));
        else if (f.required && !out.uz) err(f.name, t("Oʻzbekcha matn majburiy"));
        data[f.name] = empty ? null : out;
        break;
      }
      case "llist":
      case "lparagraphs": {
        const obj = (raw ?? {}) as Record<string, unknown>;
        const out: Record<string, string[]> = {};
        const sep = f.type === "llist" ? /\n+/ : /\n\s*\n+/;
        for (const l of LOCALES) {
          const text = typeof obj[l] === "string" ? (obj[l] as string) : "";
          out[l] = text
            .split(sep)
            .map((x) => x.replace(/\s*\n\s*/g, " ").trim())
            .filter(Boolean)
            .slice(0, 60);
        }
        const empty = LOCALES.every((l) => out[l].length === 0);
        if (empty && f.required) err(f.name, t("Toʻldirish majburiy"));
        data[f.name] = empty ? null : out;
        break;
      }
      case "richtext": {
        const obj = (raw ?? {}) as Record<string, unknown>;
        const out: Record<string, RichDoc | null> = {};
        for (const l of LOCALES) out[l] = sanitizeRichDoc(obj[l]);
        const empty = LOCALES.every((l) => !out[l]);
        if (empty && f.required) err(f.name, t("Kamida oʻzbekcha matn majburiy"));
        else if (f.required && !out.uz) err(f.name, t("Oʻzbekcha matn majburiy"));
        data[f.name] = empty ? null : out;
        break;
      }
      case "number": {
        if (isBlank(raw)) {
          if (f.required) err(f.name, t("Toʻldirish majburiy"));
          data[f.name] = null;
          break;
        }
        const n = Number(raw);
        if (!Number.isFinite(n)) err(f.name, t("Raqam kiriting"));
        else if (f.min != null && n < f.min) err(f.name, t("Kamida {n}", { n: f.min }));
        else if (f.max != null && n > f.max) err(f.name, t("Koʻpi bilan {n}", { n: f.max }));
        data[f.name] = Number.isFinite(n) ? Math.round(n) : null;
        break;
      }
      case "date": {
        const v = typeof raw === "string" ? raw.trim() : "";
        if (!v) {
          if (f.required) err(f.name, t("Sanani kiriting"));
          data[f.name] = null;
        } else if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) err(f.name, t("Sana notoʻgʻri"));
        else data[f.name] = v;
        break;
      }
      case "switch":
        data[f.name] = raw === true || raw === "true" || raw === "on";
        break;
      case "select": {
        const v = typeof raw === "string" ? raw : "";
        if (!v) {
          if (f.required) err(f.name, t("Tanlang"));
          data[f.name] = null;
        } else if (!f.options.some((o) => o.value === v)) err(f.name, t("Notoʻgʻri qiymat"));
        else data[f.name] = v;
        break;
      }
      case "checkboxes": {
        const arr = Array.isArray(raw) ? raw.filter((x) => f.options.some((o) => o.value === x)) : [];
        data[f.name] = arr;
        break;
      }
      case "image": {
        const v = raw as { src?: unknown; alt?: Record<string, unknown>; focus?: unknown; width?: unknown; height?: unknown } | null;
        if (!v || typeof v.src !== "string" || !v.src) {
          if (f.required) err(f.name, t("Rasm yuklang"));
          data[f.name] = null;
          break;
        }
        if (!/^\/(files|brand|media)\/[\w./-]+$/.test(v.src) && !/^https:\/\/\S+$/.test(v.src)) {
          err(f.name, t("Rasm manzili notoʻgʻri"));
          break;
        }
        const alt: Record<string, string> = {};
        for (const l of LOCALES) alt[l] = typeof v.alt?.[l] === "string" ? (v.alt[l] as string).trim().slice(0, 300) : "";
        const focus = typeof v.focus === "string" && /^\d{1,3}% \d{1,3}%$/.test(v.focus) ? v.focus : undefined;
        // Pixel size of built-in images (e.g. partner logos) is kept so layouts can balance them.
        const dim = (n: unknown) => (typeof n === "number" && Number.isInteger(n) && n > 0 && n <= 20000 ? n : undefined);
        const [width, height] = [dim(v.width), dim(v.height)];
        data[f.name] = { src: v.src, alt, ...(focus ? { focus } : {}), ...(width && height ? { width, height } : {}) };
        break;
      }
      case "pdf": {
        const v = typeof raw === "string" ? raw : "";
        if (!v) {
          if (f.required) err(f.name, t("Fayl yuklang"));
          data[f.name] = null;
        } else if (!/^\/files\/[\w-]+$/.test(v)) err(f.name, t("Fayl manzili notoʻgʻri"));
        else data[f.name] = v;
        break;
      }
      case "repeater": {
        const rows = Array.isArray(raw) ? raw.slice(0, 100) : [];
        const out: Values[] = [];
        rows.forEach((row, i) => {
          const r = normalize(f.fields, (row ?? {}) as Values, t, `${prefix}${f.name}.${i}.`);
          Object.assign(errors, r.errors);
          out.push(r.data);
        });
        data[f.name] = out;
        break;
      }
    }
  }
  return { data, errors };
}

/** Converts stored document data back into form input values. */
export function toFormValues(fields: FieldDef[], doc: Values | null | undefined): Values {
  const out: Values = {};
  for (const f of fields) {
    if (f.type === "heading") continue;
    const v = doc?.[f.name];
    switch (f.type) {
      case "llist":
      case "lparagraphs": {
        const obj = (v ?? {}) as Record<string, string[]>;
        const join = f.type === "llist" ? "\n" : "\n\n";
        out[f.name] = Object.fromEntries(LOCALES.map((l) => [l, (obj[l] ?? []).join(join)]));
        break;
      }
      case "ltext":
      case "ltextarea":
        out[f.name] = { uz: "", ru: "", en: "", ...((v as object) ?? {}) };
        break;
      case "richtext": {
        // Older content may hold plain paragraphs; open it as a document.
        const obj = (v ?? {}) as Record<string, unknown>;
        out[f.name] = Object.fromEntries(
          LOCALES.map((l) => [l, Array.isArray(obj[l]) ? paragraphsToDoc(obj[l] as string[]) : (obj[l] ?? null)]),
        );
        break;
      }
      case "repeater":
        out[f.name] = Array.isArray(v) ? v.map((row) => toFormValues(f.fields, row as Values)) : [];
        break;
      case "switch":
        out[f.name] = !!v;
        break;
      case "checkboxes":
        out[f.name] = Array.isArray(v) ? v : [];
        break;
      case "number":
        out[f.name] = v == null ? "" : String(v);
        break;
      default:
        out[f.name] = v ?? (f.type === "image" ? null : "");
    }
  }
  return out;
}

const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "ts", ч: "ch", ш: "sh", щ: "sh",
  ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h",
};

/** URL-friendly slug from Uzbek / Russian / English text. */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[ʻʼ'‘’`]/g, "")
    .replace(/[а-яёўқғҳ]/g, (c) => TRANSLIT[c] ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
