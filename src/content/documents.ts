/**
 * Default official documents (database seed). Managed in Admin → Hujjatlar.
 *
 * The Charter (Nizom) is the Federation's founding document. Upload the
 * approved file to /public/documents/ and set `file`, `format` and `date`.
 * Document descriptions must not paraphrase or reinterpret legal content.
 */
import type { FederationDocument } from "./types";

export const defaultDocuments: FederationDocument[] = [
  {
    slug: "charter",
    kind: "charter",
    title: {
      uz: "Federatsiya Nizomi",
      ru: "Устав Федерации",
      en: "Charter of the Federation",
    },
    description: {
      uz: "Federatsiyaning asosiy taʼsis hujjati: maqsad va vazifalar, aʼzolik, boshqaruv organlari va hududiy boʻlinmalar.",
      ru: "Основной учредительный документ Федерации: цели и задачи, членство, органы управления и региональные подразделения.",
      en: "The Federation's founding document: objectives, membership, governing bodies and regional departments.",
    },
    languages: ["uz"],
    file: null,
    format: null,
    date: null,
    official: true,
  },
  {
    slug: "competition-rules",
    kind: "competition-rules",
    title: {
      uz: "Musobaqa qoidalari",
      ru: "Правила соревнований",
      en: "Competition Rules",
    },
    description: {
      uz: "Musobaqalarni oʻtkazish tartibi, toifalar va hakamlik qoidalari.",
      ru: "Порядок проведения соревнований, категории и правила судейства.",
      en: "Procedures for competitions, categories and judging rules.",
    },
    languages: [],
    file: null,
    format: null,
    date: null,
    official: true,
  },
  {
    slug: "regulations",
    kind: "regulations",
    title: {
      uz: "Nizomlar va reglamentlar",
      ru: "Положения и регламенты",
      en: "Regulations",
    },
    description: {
      uz: "Federatsiya faoliyatini tartibga soluvchi ichki hujjatlar.",
      ru: "Внутренние документы, регулирующие деятельность Федерации.",
      en: "Internal documents governing the Federation's activities.",
    },
    languages: [],
    file: null,
    format: null,
    date: null,
    official: true,
  },
  {
    slug: "membership-documents",
    kind: "membership",
    title: {
      uz: "Aʼzolik hujjatlari",
      ru: "Документы о членстве",
      en: "Membership Documents",
    },
    description: {
      uz: "Aʼzolikka qabul qilish tartibi va ariza shakllari.",
      ru: "Порядок приёма в члены и формы заявлений.",
      en: "Admission procedure and application forms.",
    },
    languages: [],
    file: null,
    format: null,
    date: null,
    official: true,
  },
  {
    slug: "reports",
    kind: "reports",
    title: {
      uz: "Hisobotlar",
      ru: "Отчёты",
      en: "Reports",
    },
    description: {
      uz: "Federatsiya faoliyati toʻgʻrisidagi hisobotlar.",
      ru: "Отчёты о деятельности Федерации.",
      en: "Reports on the Federation's activities.",
    },
    languages: [],
    file: null,
    format: null,
    date: null,
    official: true,
  },
];
