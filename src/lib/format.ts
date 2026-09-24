import { intlLocale, type Locale } from "@/i18n/config";

export function formatDate(iso: string | null, locale: Locale, opts?: Intl.DateTimeFormatOptions) {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    ...opts,
  }).format(d);
}

export function formatDateRange(start: string | null, end: string | null, locale: Locale) {
  if (!start) return null;
  if (!end || end === start) return formatDate(start, locale);
  return `${formatDate(start, locale)} — ${formatDate(end, locale)}`;
}
