/**
 * Content repository.
 *
 * Pages and components read content ONLY through these async functions.
 * Today they read local data files; to connect a CMS (Supabase, Sanity,
 * Strapi …) re-implement these functions against the CMS API — the rest of
 * the site does not need to change.
 */
import "server-only";
import type { Locale } from "@/i18n/config";
import { athletes } from "@/content/athletes";
import { competitions } from "@/content/competitions";
import { documents } from "@/content/documents";
import { leaders } from "@/content/leadership";
import { news } from "@/content/news";
import { partners } from "@/content/partners";
import { regions } from "@/content/regions";
import type { Leader, Localized } from "@/content/types";

/** Resolve a localized field for the given locale. */
export function l<T>(value: Localized<T>, locale: Locale): T;
export function l<T>(value: Localized<T> | null | undefined, locale: Locale): T | null;
export function l<T>(value: Localized<T> | null | undefined, locale: Locale): T | null {
  return value ? value[locale] : null;
}

/* Leadership */
export async function getLeaders() {
  return [...leaders].sort((a, b) => a.order - b.order);
}
export async function getLeaderByRole(role: Leader["role"]) {
  return leaders.find((p) => p.role === role) ?? null;
}
export async function getLeader(slug: string) {
  return leaders.find((p) => p.slug === slug) ?? null;
}

/* Competitions */
export async function getCompetitions() {
  return [...competitions].sort((a, b) => (a.startDate ?? "9999").localeCompare(b.startDate ?? "9999"));
}
export async function getCompetition(slug: string) {
  return competitions.find((c) => c.slug === slug) ?? null;
}
/** The next real (non-template) featured or upcoming competition, if any. */
export async function getNextCompetition() {
  const today = new Date().toISOString().slice(0, 10);
  const real = competitions.filter((c) => !c.placeholder && c.status !== "completed");
  return (
    real.find((c) => c.featured) ??
    real
      .filter((c) => c.startDate && c.startDate >= today)
      .sort((a, b) => a.startDate!.localeCompare(b.startDate!))[0] ??
    null
  );
}

/* Athletes */
export async function getAthletes() {
  return athletes;
}
export async function getAthlete(slug: string) {
  return athletes.find((a) => a.slug === slug) ?? null;
}

/* Regions */
export async function getRegions() {
  return regions;
}
export async function getRegion(slug: string) {
  return regions.find((r) => r.slug === slug) ?? null;
}

/* News */
export async function getNews() {
  return [...news].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}
export async function getArticle(slug: string) {
  return news.find((n) => n.slug === slug) ?? null;
}

/* Documents & partners */
export async function getDocuments() {
  return documents;
}
export async function getPartners() {
  return partners;
}
