/**
 * Competitions & federation events.
 *
 * No official competition has been supplied yet. The single record below is
 * a TEMPLATE (placeholder: true) that demonstrates the event page layout —
 * it is never presented as a real event, is excluded from the sitemap and
 * never appears in the homepage "Next competition" panel.
 *
 * To publish a real event: copy the template, give it a unique slug, fill
 * in the fields, set `placeholder: false` and (optionally) `featured: true`.
 */
import type { Competition, CompetitionLevel, Localized } from "./types";

export const competitionLevels: Array<{ level: CompetitionLevel; index: string }> = [
  { level: "national", index: "01" },
  { level: "regional", index: "02" },
  { level: "international", index: "03" },
  { level: "federation", index: "04" },
];

const tbd: Localized = { uz: "[Aniqlanadi]", ru: "[Уточняется]", en: "[To be confirmed]" };

export const competitions: Competition[] = [
  {
    slug: "event-template",
    level: "national",
    status: "announced",
    name: {
      uz: "[Musobaqa nomi]",
      ru: "[Название соревнования]",
      en: "[Competition name]",
    },
    startDate: null,
    endDate: null,
    registrationDeadline: null,
    city: tbd,
    venue: tbd,
    regionSlug: null,
    categories: {
      uz: ["[Toifa]", "[Toifa]", "[Toifa]"],
      ru: ["[Категория]", "[Категория]", "[Категория]"],
      en: ["[Category]", "[Category]", "[Category]"],
    },
    summary: {
      uz: "[Musobaqaning qisqacha tavsifi: maqsadi, ishtirokchilar va asosiy maʼlumotlar.]",
      ru: "[Краткое описание соревнования: цель, участники и ключевая информация.]",
      en: "[A short description of the competition: purpose, participants and key information.]",
    },
    body: {
      uz: [
        "[Musobaqa haqida batafsil maʼlumot, dastur va ishtirok shartlari shu yerda eʼlon qilinadi.]",
        "[Roʻyxatdan oʻtish tartibi va zarur hujjatlar musobaqa nizomida koʻrsatiladi.]",
      ],
      ru: [
        "[Подробная информация о соревновании, программа и условия участия будут опубликованы здесь.]",
        "[Порядок регистрации и необходимые документы указываются в положении о соревновании.]",
      ],
      en: [
        "[Detailed information, programme and conditions of participation will be published here.]",
        "[Registration procedure and required documents are set out in the competition regulations.]",
      ],
    },
    image: null,
    registrationUrl: null,
    featured: false,
    placeholder: true,
  },
];
