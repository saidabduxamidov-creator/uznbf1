import { defaultRegions } from "@/content/regions";
import type { FieldDef } from "./fields";

export const memberRoleOptions = [
  { value: "athlete", label: "Sportchi" },
  { value: "coach", label: "Murabbiy" },
  { value: "judge", label: "Hakam" },
  { value: "enthusiast", label: "Ishqiboz / tarafdor" },
  { value: "other", label: "Boshqa" },
];

export const memberStatusOptions = [
  { value: "active", label: "Faol" },
  { value: "suspended", label: "Toʻxtatilgan" },
  { value: "left", label: "Chiqqan" },
];

export const memberTypeOptions = [
  { value: "individual", label: "Jismoniy" },
  { value: "collective", label: "Jamoaviy (tashkilot)" },
];

export const regionOptions = defaultRegions.map((r) => ({ value: r.slug, label: r.name.uz }));

export const memberFields: FieldDef[] = [
  { type: "select", name: "type", label: "Aʼzolik turi", required: true, width: "third", options: memberTypeOptions },
  { type: "select", name: "status", label: "Holati", required: true, width: "third", options: memberStatusOptions },
  { type: "date", name: "joinedAt", label: "Aʼzo boʻlgan sana", required: true, width: "third" },
  { type: "text", name: "name", label: "F.I.Sh. yoki tashkilot nomi", required: true },
  { type: "text", name: "contactPerson", label: "Masʼul shaxs (tashkilot uchun)", width: "half" },
  { type: "date", name: "birthDate", label: "Tugʻilgan sana", width: "half" },
  { type: "tel", name: "phone", label: "Telefon", width: "half" },
  { type: "email", name: "email", label: "Email", width: "half" },
  { type: "select", name: "region", label: "Hudud", required: true, width: "half", options: regionOptions },
  { type: "select", name: "role", label: "Sportdagi roli", width: "half", allowEmpty: true, options: memberRoleOptions },
  { type: "text", name: "club", label: "Klub / tashkilot" },
  { type: "textarea", name: "notes", label: "Ichki izoh (faqat adminlar koʻradi)", rows: 3 },
];

export const memberNumber = (n: number) => `UZNBF-${String(n).padStart(6, "0")}`;
