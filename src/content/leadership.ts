/**
 * Federation leadership.
 *
 * All five positions are reserved with clearly marked placeholders.
 * To publish a real profile: replace the bracketed text, add a portrait
 * (e.g. /public/media/leadership/president.jpg) and set `placeholder: false`.
 *
 * Titles should match the Charter's wording for each governing position.
 */
import type { Leader, Localized } from "./types";

const bracket = (uz: string, ru: string, en: string): Localized => ({
  uz: `[${uz}]`,
  ru: `[${ru}]`,
  en: `[${en}]`,
});

const bioPlaceholder = (sentences: string): Localized =>
  bracket(
    `Qisqa tarjimai hol — ${sentences} gap. Federatsiya tomonidan taqdim etiladi.`,
    `Краткая биография — ${sentences} предложения. Будет предоставлена Федерацией.`,
    `Short biography — ${sentences} sentences. To be provided by the Federation.`,
  );

const fullBioPlaceholder: Localized<string[]> = {
  uz: [
    "[Toʻliq tarjimai hol: sport yoʻli, taʼlim, kasbiy tajriba va Federatsiyadagi faoliyat.]",
    "[Ushbu matn rasmiy maʼlumotlar asosida Federatsiya tomonidan kiritiladi.]",
  ],
  ru: [
    "[Полная биография: спортивный путь, образование, профессиональный опыт и работа в Федерации.]",
    "[Текст будет добавлен Федерацией на основании официальных данных.]",
  ],
  en: [
    "[Full biography: sporting career, education, professional experience and work within the Federation.]",
    "[This text will be added by the Federation based on official information.]",
  ],
};

const listPlaceholder: Localized<string[]> = {
  uz: ["[Maʼlumot kiritiladi]"],
  ru: ["[Информация будет добавлена]"],
  en: ["[To be added]"],
};

export const leaders: Leader[] = [
  {
    slug: "president",
    role: "president",
    order: 1,
    name: bracket("Prezident F.I.Sh.", "ФИО Президента", "President Name"),
    title: {
      uz: "Federatsiya Prezidenti",
      ru: "Президент Федерации",
      en: "President of the Federation",
    },
    portrait: null,
    shortBio: bioPlaceholder("3–5"),
    fullBio: fullBioPlaceholder,
    sportsExperience: listPlaceholder,
    responsibilities: listPlaceholder,
    achievements: listPlaceholder,
    links: [],
    placeholder: true,
  },
  {
    slug: "vice-president-1",
    role: "vice-president",
    order: 2,
    name: bracket("Vitse-prezident F.I.Sh.", "ФИО Вице-президента", "Vice President Name"),
    title: { uz: "Vitse-prezident", ru: "Вице-президент", en: "Vice President" },
    portrait: null,
    shortBio: bioPlaceholder("2–4"),
    fullBio: fullBioPlaceholder,
    sportsExperience: listPlaceholder,
    responsibilities: listPlaceholder,
    achievements: listPlaceholder,
    links: [],
    placeholder: true,
  },
  {
    slug: "vice-president-2",
    role: "vice-president",
    order: 3,
    name: bracket("Vitse-prezident F.I.Sh.", "ФИО Вице-президента", "Vice President Name"),
    title: { uz: "Vitse-prezident", ru: "Вице-президент", en: "Vice President" },
    portrait: null,
    shortBio: bioPlaceholder("2–4"),
    fullBio: fullBioPlaceholder,
    sportsExperience: listPlaceholder,
    responsibilities: listPlaceholder,
    achievements: listPlaceholder,
    links: [],
    placeholder: true,
  },
  {
    slug: "head-coach",
    role: "head-coach",
    order: 4,
    name: bracket("Bosh murabbiy F.I.Sh.", "ФИО Главного тренера", "Head Coach Name"),
    title: { uz: "Bosh murabbiy", ru: "Главный тренер", en: "Head Coach" },
    portrait: null,
    shortBio: bioPlaceholder("2–4"),
    fullBio: fullBioPlaceholder,
    sportsExperience: listPlaceholder,
    responsibilities: listPlaceholder,
    achievements: listPlaceholder,
    links: [],
    placeholder: true,
  },
  {
    slug: "head-of-judges",
    role: "head-of-judges",
    order: 5,
    name: bracket("Bosh hakam F.I.Sh.", "ФИО Главного судьи", "Head of Judges Name"),
    title: { uz: "Bosh hakam", ru: "Главный судья", en: "Head of Judges" },
    portrait: null,
    shortBio: bioPlaceholder("2–4"),
    fullBio: fullBioPlaceholder,
    sportsExperience: listPlaceholder,
    responsibilities: listPlaceholder,
    achievements: listPlaceholder,
    links: [],
    placeholder: true,
  },
];
