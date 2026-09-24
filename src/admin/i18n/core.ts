/**
 * Admin panel translations (Uzbek / Russian).
 *
 * Gettext-style: the Uzbek text in the code is both the source string and the
 * lookup key, so the code stays readable and a missing translation falls back
 * to Uzbek instead of showing a key. `npm run i18n:check` lists missing ones.
 *
 * Placeholders use braces, e.g. t('Kamida {n}', { n: 3 }).
 */
import { ru } from "./ru";

export const ADMIN_LANGS = ["uz", "ru"] as const;
export type AdminLang = (typeof ADMIN_LANGS)[number];
export const ADMIN_LANG_COOKIE = "uznbf_admin_lang";
export const ADMIN_LANG_NAMES: Record<AdminLang, string> = { uz: "Oʻzbekcha", ru: "Русский" };

export type Vars = Record<string, string | number>;
export type T = (text: string, vars?: Vars) => string;

export const isAdminLang = (v: unknown): v is AdminLang => v === "uz" || v === "ru";

const dictionaries: Record<AdminLang, Record<string, string> | null> = { uz: null, ru };

export function createT(lang: AdminLang): T {
  const dict = dictionaries[lang];
  return (text, vars) => {
    let out = dict?.[text] || text;
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
    return out;
  };
}

/** Identity translator (Uzbek), used where no request language is available. */
export const tUz: T = createT("uz");

/** Intl locale for dates in the admin panel. */
export const adminIntl: Record<AdminLang, string> = { uz: "uz-Latn-UZ", ru: "ru-RU" };
