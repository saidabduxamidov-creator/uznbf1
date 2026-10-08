import type { BadgeTone } from "./components/ui";
import { defaultRegions } from "@/content/regions";
import type { AdminLang } from "./i18n/core";

export const appStatus: Record<string, { label: string; tone: BadgeTone }> = {
  new: { label: "Yangi", tone: "blue" },
  reviewing: { label: "Koʻrib chiqilmoqda", tone: "amber" },
  approved: { label: "Tasdiqlangan", tone: "green" },
  rejected: { label: "Rad etilgan", tone: "red" },
};
export const memberStatus: Record<string, { label: string; tone: BadgeTone }> = {
  active: { label: "Faol", tone: "green" },
  suspended: { label: "Toʻxtatilgan", tone: "amber" },
  left: { label: "Chiqqan", tone: "gray" },
};
export const msgStatus: Record<string, { label: string; tone: BadgeTone }> = {
  new: { label: "Yangi", tone: "blue" },
  read: { label: "Oʻqilgan", tone: "gray" },
  archived: { label: "Arxiv", tone: "gray" },
};
export const typeLabel: Record<string, string> = { individual: "Jismoniy", collective: "Jamoaviy" };
export const roleLabel: Record<string, string> = {
  athlete: "Sportchi",
  coach: "Murabbiy",
  judge: "Hakam",
  enthusiast: "Ishqiboz",
  other: "Boshqa",
};
export const orgTypeLabel: Record<string, string> = { club: "Sport klubi / zal", school: "Sport maktabi / taʼlim muassasasi", other: "Boshqa tashkilot" };
export const topicLabel: Record<string, string> = {
  membership: "Aʼzolik",
  competitions: "Musobaqalar",
  partnership: "Hamkorlik",
  press: "Matbuot",
  other: "Boshqa",
};
export const regionName = (slug: string | null, lang: AdminLang = "uz") => defaultRegions.find((r) => r.slug === slug)?.name[lang] ?? slug ?? "—";
export const entityLabel: Record<string, string> = {
  competitions: "Musobaqa",
  athletes: "Sportchi",
  news: "Yangilik",
  videos: "Video",
  documents: "Hujjat",
  partners: "Hamkor",
  leadership: "Rahbariyat",
  regions: "Hudud",
  settings: "Sozlamalar",
  applications: "Ariza",
  members: "Aʼzo",
  messages: "Xabar",
  users: "Foydalanuvchi",
  media: "Fayl",
};
export const actionLabel: Record<string, string> = {
  create: "yaratdi",
  update: "tahrirladi",
  delete: "oʻchirdi",
  status: "holatini oʻzgartirdi",
  login: "kirdi",
  upload: "yukladi",
  publish: "eʼlon holatini oʻzgartirdi",
  trash: "savatga oʻtkazdi",
  restore: "savatdan qaytardi",
};
