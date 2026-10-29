/**
 * Admin definitions for list-based content (competitions, athletes, news,
 * videos, documents, partners) plus the fixed-slot editors (leadership, regions,
 * settings). Field definitions are plain data and safe to pass to the client.
 */
import { defaultRegions } from "@/content/regions";
import type { FieldDef } from "./fields";

const regionOptions = defaultRegions.map((r) => ({ value: r.slug, label: r.name.uz }));

export const entityKeys = ["competitions", "athletes", "news", "videos", "documents", "partners"] as const;
export type EntityKey = (typeof entityKeys)[number];

export interface EntityConfig {
  key: EntityKey;
  title: string;
  singular: string;
  description: string;
  /** Field used to build the slug and the list title. */
  titleField: string;
  fields: FieldDef[];
}

const publishing: FieldDef[] = [
  { type: "heading", name: "_pub", label: "Eʼlon qilish" },
  { type: "switch", name: "published", label: "Saytda koʻrsatilsin", help: "Oʻchiq boʻlsa, yozuv faqat admin panelda koʻrinadi (qoralama)." },
];

const slugField: FieldDef = {
  type: "text",
  name: "slug",
  label: "Havola nomi (slug)",
  help: "Masalan: toshkent-chempionati-2026. Boʻsh qoldirilsa sarlavhadan avtomatik yaratiladi.",
  width: "half",
};

export const entities: Record<EntityKey, EntityConfig> = {
  competitions: {
    key: "competitions",
    title: "Musobaqalar",
    singular: "Musobaqa",
    description: "Musobaqalar va Federatsiya tadbirlari taqvimi.",
    titleField: "name",
    fields: [
      { type: "heading", name: "_main", label: "Asosiy maʼlumotlar" },
      { type: "ltext", name: "name", label: "Musobaqa nomi", required: true },
      slugField,
      { type: "select", name: "level", label: "Darajasi", required: true, width: "half", help: "«Xalqaro» — saytda «Xalqaro musobaqalar» boʻlimida, qolganlari — «Mahalliy musobaqalar» boʻlimida koʻrinadi.", options: [
        { value: "national", label: "Respublika" },
        { value: "regional", label: "Hududiy" },
        { value: "international", label: "Xalqaro" },
        { value: "federation", label: "Oʻquv-mashgʻulot / Federatsiya tadbiri" },
      ] },
      { type: "select", name: "status", label: "Holati", required: true, width: "half", help: "Sana oʻtgach, saytda avtomatik «Yakunlangan» deb koʻrsatiladi.", options: [
        { value: "announced", label: "Eʼlon qilingan" },
        { value: "upcoming", label: "Yaqinlashmoqda" },
        { value: "registration-open", label: "Roʻyxatdan oʻtish ochiq" },
        { value: "registration-closed", label: "Roʻyxatdan oʻtish yopilgan" },
        { value: "completed", label: "Yakunlangan" },
      ] },
      { type: "switch", name: "featured", label: "Bosh sahifada «Navbatdagi musobaqa» sifatida koʻrsatish", width: "half" },
      { type: "heading", name: "_when", label: "Sana va joy" },
      { type: "date", name: "startDate", label: "Boshlanish sanasi", width: "third" },
      { type: "date", name: "endDate", label: "Tugash sanasi", width: "third" },
      { type: "date", name: "registrationDeadline", label: "Roʻyxatdan oʻtish muddati", width: "third" },
      { type: "ltext", name: "city", label: "Shahar", width: "half" },
      { type: "select", name: "regionSlug", label: "Hudud", width: "half", allowEmpty: true, options: regionOptions },
      { type: "ltext", name: "venue", label: "Oʻtkaziladigan joy (manzil)" },
      { type: "heading", name: "_about", label: "Tavsif" },
      { type: "llist", name: "categories", label: "Toifalar", help: "Har bir toifani yangi qatorga yozing." },
      { type: "ltextarea", name: "summary", label: "Qisqacha tavsif", rows: 3 },
      { type: "richtext", name: "body", label: "Batafsil matn" },
      { type: "image", name: "image", label: "Asosiy rasm", aspect: "16/10" },
      { type: "url", name: "registrationUrl", label: "Roʻyxatdan oʻtish havolasi", help: "Masalan, Google Forms havolasi. Holat «Roʻyxatdan oʻtish ochiq» boʻlsa tugma chiqadi." },
      ...publishing,
    ],
  },

  athletes: {
    key: "athletes",
    title: "Sportchilar",
    singular: "Sportchi",
    description: "Terma jamoa va Federatsiya sportchilari profillari.",
    titleField: "name",
    fields: [
      { type: "heading", name: "_main", label: "Asosiy maʼlumotlar" },
      { type: "ltext", name: "name", label: "Familiya, ism", required: true },
      slugField,
      { type: "ltext", name: "category", label: "Toifa", width: "half" },
      { type: "select", name: "regionSlug", label: "Hudud", width: "half", allowEmpty: true, options: regionOptions },
      { type: "ltext", name: "coach", label: "Murabbiy", width: "half" },
      { type: "number", name: "sortOrder", label: "Tartib raqami", help: "Kichik raqam roʻyxatda oldinroq chiqadi.", width: "half", min: 0, max: 9999 },
      { type: "switch", name: "headCoach", label: "Terma jamoa bosh treneri ham", help: "Yoqilsa, kartada «Sportchi va bosh trener» belgisi chiqadi va profil Rahbariyatdagi Bosh trener sahifasiga bogʻlanadi." },
      { type: "image", name: "portrait", label: "Portret (vertikal, 3:4)", aspect: "3/4" },
      { type: "lparagraphs", name: "bio", label: "Sportchi haqida", rows: 6 },
      { type: "repeater", name: "results", label: "Musobaqa natijalari", addLabel: "Natija qoʻshish", fields: [
        { type: "ltext", name: "competition", label: "Musobaqa", required: true },
        { type: "number", name: "year", label: "Yil", required: true, width: "third", min: 1990, max: 2100 },
        { type: "ltext", name: "placing", label: "Oʻrin", required: true, width: "third" },
        { type: "ltext", name: "category", label: "Toifa", width: "third" },
      ] },
      ...publishing,
    ],
  },

  news: {
    key: "news",
    title: "Yangiliklar",
    singular: "Yangilik",
    description: "Federatsiya yangiliklari va eʼlonlari.",
    titleField: "title",
    fields: [
      { type: "heading", name: "_main", label: "Maqola" },
      { type: "ltext", name: "title", label: "Sarlavha", required: true },
      slugField,
      { type: "date", name: "date", label: "Sana", required: true, width: "third" },
      { type: "select", name: "category", label: "Boʻlim", required: true, width: "third", options: [
        { value: "federation", label: "Federatsiya" },
        { value: "competitions", label: "Musobaqalar" },
        { value: "athletes", label: "Sportchilar" },
        { value: "regions", label: "Hududlar" },
      ] },
      { type: "ltextarea", name: "excerpt", label: "Qisqacha mazmun (1–2 gap)", required: true, rows: 3 },
      { type: "richtext", name: "body", label: "Maqola matni", required: true, help: "Sarlavha, roʻyxat, havola va rasm qoʻshish uchun asboblar panelidan foydalaning." },
      { type: "image", name: "image", label: "Asosiy rasm", aspect: "16/9" },
      ...publishing,
    ],
  },

  videos: {
    key: "videos",
    title: "Videolar",
    singular: "Video",
    description: "Musobaqalar, memorandumlar, podkastlar va boshqa videolar. Video YouTube, Instagram yoki Telegramga joylanadi, bu yerga esa uning havolasi kiritiladi.",
    titleField: "title",
    fields: [
      { type: "heading", name: "_main", label: "Video" },
      { type: "ltext", name: "title", label: "Sarlavha", required: true },
      slugField,
      { type: "select", name: "category", label: "Boʻlim", required: true, width: "third", options: [
        { value: "competitions", label: "Musobaqalarimiz" },
        { value: "memorandums", label: "Memorandum va kelishuvlar" },
        { value: "podcasts", label: "Podkastlar" },
        { value: "interviews", label: "Intervyular" },
        { value: "other", label: "Boshqa videolar" },
      ] },
      { type: "date", name: "date", label: "Sana", width: "third" },
      { type: "text", name: "duration", label: "Davomiyligi", width: "third", placeholder: "Masalan: 1:24" },
      { type: "url", name: "url", label: "Video havolasi", required: true, allowSitePath: true, help: "YouTube (oddiy video yoki Shorts), Instagram Reels / post, Telegram kanal posti yoki Facebook video havolasini kiriting. Masalan: https://www.youtube.com/watch?v=… yoki https://www.instagram.com/reel/…" },
      { type: "select", name: "format", label: "Video formati", width: "half", allowEmpty: true, help: "Boʻsh qoldirilsa havoladan aniqlanadi: Shorts, Reels va Telegram — vertikal, oddiy YouTube video — gorizontal.", options: [
        { value: "vertical", label: "Vertikal (9:16 — Reels, Shorts)" },
        { value: "horizontal", label: "Gorizontal (16:9 — podkast, uzun video)" },
      ] },
      { type: "heading", name: "_cover", label: "Muqova" },
      { type: "image", name: "cover", label: "Muqova rasmi (vertikal, 9:16)", aspect: "9/16", help: "YouTube uchun ixtiyoriy — rasm yuklanmasa videoning oʻz rasmi olinadi. Instagram va Telegram videolari uchun muqova yuklash tavsiya etiladi." },
      { type: "ltext", name: "coverText", label: "Muqovadagi yirik yozuv (ixtiyoriy)", help: "1–3 soʻz, masalan: MEMORANDUM. Muqova rasmida yozuv boʻlmasa foydali." },
      { type: "ltextarea", name: "description", label: "Qisqacha tavsif", rows: 3, help: "Video ochilganda yonida koʻrinadi." },
      ...publishing,
    ],
  },

  documents: {
    key: "documents",
    title: "Hujjatlar",
    singular: "Hujjat",
    description: "Nizom, qoidalar, reglamentlar va hisobotlar.",
    titleField: "title",
    fields: [
      { type: "heading", name: "_main", label: "Hujjat" },
      { type: "ltext", name: "title", label: "Nomi", required: true },
      slugField,
      { type: "select", name: "kind", label: "Turi", required: true, width: "half", options: [
        { value: "charter", label: "Nizom" },
        { value: "competition-rules", label: "Musobaqa qoidalari" },
        { value: "regulations", label: "Nizomlar va reglamentlar" },
        { value: "membership", label: "Aʼzolik hujjatlari" },
        { value: "reports", label: "Hisobotlar" },
        { value: "other", label: "Boshqa" },
      ] },
      { type: "ltextarea", name: "description", label: "Qisqacha tavsif", rows: 3 },
      { type: "pdf", name: "file", label: "PDF fayl" },
      { type: "checkboxes", name: "languages", label: "Fayl tillari", options: [
        { value: "uz", label: "Oʻzbekcha" },
        { value: "ru", label: "Ruscha" },
        { value: "en", label: "Inglizcha" },
      ] },
      { type: "date", name: "date", label: "Qabul qilingan / eʼlon qilingan sana", width: "half" },
      { type: "number", name: "sortOrder", label: "Tartib raqami", width: "half", min: 0, max: 9999 },
      { type: "switch", name: "official", label: "Rasmiy hujjat belgisi" },
      ...publishing,
    ],
  },

  partners: {
    key: "partners",
    title: "Hamkorlar",
    singular: "Hamkor",
    description: "Tasdiqlangan hamkor tashkilotlar logotiplari.",
    titleField: "name",
    fields: [
      { type: "text", name: "name", label: "Tashkilot nomi", required: true },
      { type: "ltext", name: "category", label: "Hamkorlik yoʻnalishi", help: "Logotip ostida koʻrinadi. Masalan: Taʼlim hamkori, Fitnes hamkori." },
      { type: "ltextarea", name: "description", label: "Hamkor haqida", rows: 4, help: "2–3 gap: tashkilot kim va hamkorlik nimadan iborat. Hamkorlar boʻlimida koʻrinadi." },
      { type: "image", name: "logo", label: "Logotip (shaffof fonli PNG maʼqul)", aspect: "3/2", fit: "contain" },
      { type: "url", name: "url", label: "Veb-sayt havolasi", width: "half" },
      { type: "number", name: "sortOrder", label: "Tartib raqami", width: "half", min: 0, max: 9999 },
      ...publishing,
    ],
  },
};

/* ------------------------------------------------------------ Leadership */

export const leaderFields: FieldDef[] = [
  { type: "heading", name: "_main", label: "Asosiy maʼlumotlar" },
  { type: "switch", name: "published", label: "Saytda eʼlon qilish", help: "Oʻchiq boʻlsa, saytda bu lavozim «Tez orada eʼlon qilinadi» deb koʻrinadi." },
  { type: "ltext", name: "name", label: "Familiya, ism, otasining ismi", help: "Eʼlon qilish uchun majburiy." },
  { type: "ltext", name: "title", label: "Lavozim nomi", required: true },
  { type: "ltext", name: "subtitle", label: "Qoʻshimcha lavozim nomi", help: "Masalan: Hakamlar hayʼati raisi." },
  { type: "image", name: "portrait", label: "Portret (vertikal 4:5)", aspect: "4/5", help: "Yuklagandan soʻng kadrni «Fokus» orqali sozlashingiz mumkin." },
  { type: "heading", name: "_bio", label: "Tarjimai hol" },
  { type: "ltextarea", name: "shortBio", label: "Qisqa tarjimai hol", rows: 4, help: "Prezident: 3–5 gap. Boshqalar: 2–3 gap. Bosh sahifada koʻrinadi." },
  { type: "lparagraphs", name: "fullBio", label: "Toʻliq tarjimai hol", rows: 10, help: "Xatboshilarni boʻsh qator bilan ajrating." },
  { type: "ltext", name: "specialization", label: "Masʼuliyat sohasi", help: "Kartada qisqa qator sifatida koʻrinadi." },
  { type: "text", name: "yearsOfExperience", label: "Tajriba (yil)", width: "half", placeholder: "Masalan: 15+" },
  { type: "heading", name: "_details", label: "Batafsil (faqat toʻldirilganlari koʻrsatiladi)" },
  { type: "llist", name: "professionalExperience", label: "Kasbiy tajriba", help: "Har bir bandni yangi qatorga yozing." },
  { type: "llist", name: "sportsExperience", label: "Sport tajribasi" },
  { type: "llist", name: "coachingExperience", label: "Murabbiylik tajribasi (Bosh trener)" },
  { type: "llist", name: "nationalTeamResponsibility", label: "Terma jamoa boʻyicha masʼuliyat (Bosh trener)" },
  { type: "llist", name: "judgingExperience", label: "Hakamlik tajribasi (Bosh hakam)" },
  { type: "llist", name: "responsibilities", label: "Federatsiyadagi vakolatlari" },
  { type: "llist", name: "achievements", label: "Yutuqlari" },
  { type: "llist", name: "qualifications", label: "Malakasi / maʼlumoti" },
  { type: "repeater", name: "gallery", label: "Fotogalereya", addLabel: "Rasm qoʻshish", fields: [{ type: "image", name: "image", label: "Rasm", aspect: "4/3" }] },
  { type: "repeater", name: "links", label: "Rasmiy havolalar (faqat roziligi bilan)", addLabel: "Havola qoʻshish", fields: [
    { type: "text", name: "label", label: "Nomi", required: true, width: "half" },
    { type: "url", name: "url", label: "Havola", required: true, width: "half" },
  ] },
];

/* --------------------------------------------------------------- Regions */

export const regionFields: FieldDef[] = [
  { type: "switch", name: "established", label: "Hududiy boʻlinma tashkil etilgan", help: "Yoqilganda quyidagi maʼlumotlar saytda koʻrinadi." },
  { type: "ltext", name: "representative", label: "Hududiy vakil (F.I.Sh.)" },
  { type: "number", name: "clubs", label: "Klublar soni", width: "third", min: 0, max: 100000 },
  { type: "number", name: "athletes", label: "Sportchilar soni", width: "third", min: 0, max: 100000 },
  { type: "number", name: "events", label: "Tadbirlar soni", width: "third", min: 0, max: 100000 },
  { type: "tel", name: "phone", label: "Telefon", width: "half" },
  { type: "email", name: "email", label: "Email", width: "half" },
  { type: "ltext", name: "address", label: "Manzil" },
];

/* -------------------------------------------------------------- Settings */

export const organizationFields: FieldDef[] = [
  { type: "heading", name: "_names", label: "Rasmiy nomlar (Nizomga muvofiq)" },
  { type: "ltext", name: "officialName", label: "Tashkilotning rasmiy nomi", required: true },
  { type: "ltext", name: "legalForm", label: "Tashkiliy-huquqiy shakli", help: "Toʻldirilmasa saytda koʻrsatilmaydi." },
  { type: "ltextarea", name: "address", label: "Rasmiy manzil", rows: 2, help: "Toʻldirilmasa saytda koʻrsatilmaydi." },
  { type: "heading", name: "_contact", label: "Aloqa" },
  { type: "email", name: "email", label: "Rasmiy email", width: "half" },
  { type: "tel", name: "phone", label: "Rasmiy telefon", width: "half", placeholder: "+998 __ ___ __ __" },
  { type: "heading", name: "_social", label: "Ijtimoiy tarmoqlar (faqat rasmiy sahifalar)" },
  { type: "url", name: "telegram", label: "Telegram", width: "half", placeholder: "https://t.me/…" },
  { type: "url", name: "instagram", label: "Instagram", width: "half", placeholder: "https://instagram.com/…" },
  { type: "url", name: "facebook", label: "Facebook", width: "half" },
  { type: "url", name: "youtube", label: "YouTube", width: "half" },
];

export const mediaFields: FieldDef[] = [
  { type: "image", name: "hero", label: "Bosh sahifa — asosiy (hero) rasm", aspect: "16/9", help: "Keng, qorongʻi fonli, erkak va ayol sportchilar. Kamida 2400 px kenglikda." },
];
