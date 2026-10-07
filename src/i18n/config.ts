/** English is the primary language; the order is also the language switcher's order. */
export const locales = ["en", "uz", "ru"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeCookie = "UZNBF_LOCALE";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Value for <html lang>. Uzbek content is written in Latin script. */
export const htmlLang: Record<Locale, string> = {
  uz: "uz-Latn",
  ru: "ru",
  en: "en",
};

/** hreflang codes used in <link rel="alternate"> and the sitemap. */
export const hrefLang: Record<Locale, string> = {
  uz: "uz",
  ru: "ru",
  en: "en",
};

export const ogLocale: Record<Locale, string> = {
  uz: "uz_UZ",
  ru: "ru_RU",
  en: "en_US",
};

/** Intl locale used for dates and numbers. */
export const intlLocale: Record<Locale, string> = {
  uz: "uz-Latn-UZ",
  ru: "ru-RU",
  en: "en-GB",
};

export const localeLabel: Record<Locale, { short: string; native: string }> = {
  uz: { short: "UZ", native: "Oʻzbekcha" },
  ru: { short: "RU", native: "Русский" },
  en: { short: "EN", native: "English" },
};
