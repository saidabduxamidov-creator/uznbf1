import "server-only";
import type { Locale } from "./config";
import en from "./messages/en.json";
import ru from "./messages/ru.json";
import uz from "./messages/uz.json";

/** The Uzbek dictionary is the reference shape; RU and EN must match it. */
export type Dictionary = typeof uz;

const dictionaries: Record<Locale, Dictionary> = { uz, ru, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
