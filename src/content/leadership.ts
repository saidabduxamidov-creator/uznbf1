/**
 * Default leadership positions (database seed).
 *
 * The five official positions are created once in the database and are then
 * edited in the Admin panel (Admin → Rahbariyat). Names, portraits and
 * biographies are entered there; a position stays in "coming soon" state on
 * the public site until it is published.
 */
import type { Leader, LeadershipRole, Localized } from "./types";

function position(
  slug: string,
  role: LeadershipRole,
  order: number,
  title: Localized,
  subtitle: Localized | null = null,
): Leader {
  return {
    slug,
    role,
    order,
    name: null,
    title,
    subtitle,
    portrait: null,
    shortBio: null,
    fullBio: null,
    specialization: null,
    yearsOfExperience: null,
    professionalExperience: null,
    sportsExperience: null,
    coachingExperience: null,
    nationalTeamResponsibility: null,
    judgingExperience: null,
    responsibilities: null,
    achievements: null,
    qualifications: null,
    gallery: [],
    links: [],
    placeholder: true,
  };
}

export const president = position("president", "president", 1, {
  uz: "Federatsiya Prezidenti",
  ru: "Президент Федерации",
  en: "Federation President",
});

export const vicePresident1 = position("vice-president-1", "vice-president", 2, {
  uz: "Vitse-prezident",
  ru: "Вице-президент",
  en: "Vice President",
});

export const vicePresident2 = position("vice-president-2", "vice-president", 3, {
  uz: "Vitse-prezident",
  ru: "Вице-президент",
  en: "Vice President",
});

export const headCoach = position("head-coach", "head-coach", 4, {
  uz: "Bosh trener",
  ru: "Главный тренер",
  en: "Head Coach",
});

export const headOfJudges = position(
  "head-of-judges",
  "head-of-judges",
  5,
  { uz: "Bosh hakam", ru: "Председатель судейской коллегии", en: "Head of Judges" },
  { uz: "Hakamlar hayʼati raisi", ru: "Главный судья", en: "Chairman of the Judges Panel" },
);

export const defaultLeaders: Leader[] = [president, vicePresident1, vicePresident2, headCoach, headOfJudges];
