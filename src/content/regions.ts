/**
 * Administrative regions of the Republic of Uzbekistan.
 *
 * The Charter allows the Federation to establish regional departments
 * (branches). `branch` stays null until a branch is officially established
 * and its details are approved for publication.
 */
import type { Region } from "./types";

const r = (
  slug: string,
  name: [string, string, string],
  center: [string, string, string],
): Region => ({
  slug,
  name: { uz: name[0], ru: name[1], en: name[2] },
  center: { uz: center[0], ru: center[1], en: center[2] },
  branch: null,
});

export const defaultRegions: Region[] = [
  r("karakalpakstan", ["Qoraqalpogʻiston Respublikasi", "Республика Каракалпакстан", "Republic of Karakalpakstan"], ["Nukus", "Нукус", "Nukus"]),
  r("andijan", ["Andijon viloyati", "Андижанская область", "Andijan Region"], ["Andijon", "Андижан", "Andijan"]),
  r("bukhara", ["Buxoro viloyati", "Бухарская область", "Bukhara Region"], ["Buxoro", "Бухара", "Bukhara"]),
  r("jizzakh", ["Jizzax viloyati", "Джизакская область", "Jizzakh Region"], ["Jizzax", "Джизак", "Jizzakh"]),
  r("kashkadarya", ["Qashqadaryo viloyati", "Кашкадарьинская область", "Kashkadarya Region"], ["Qarshi", "Карши", "Karshi"]),
  r("navoi", ["Navoiy viloyati", "Навоийская область", "Navoi Region"], ["Navoiy", "Навои", "Navoi"]),
  r("namangan", ["Namangan viloyati", "Наманганская область", "Namangan Region"], ["Namangan", "Наманган", "Namangan"]),
  r("samarkand", ["Samarqand viloyati", "Самаркандская область", "Samarkand Region"], ["Samarqand", "Самарканд", "Samarkand"]),
  r("surkhandarya", ["Surxondaryo viloyati", "Сурхандарьинская область", "Surkhandarya Region"], ["Termiz", "Термез", "Termez"]),
  r("syrdarya", ["Sirdaryo viloyati", "Сырдарьинская область", "Syrdarya Region"], ["Guliston", "Гулистан", "Gulistan"]),
  r("tashkent-region", ["Toshkent viloyati", "Ташкентская область", "Tashkent Region"], ["Nurafshon", "Нурафшан", "Nurafshan"]),
  r("fergana", ["Fargʻona viloyati", "Ферганская область", "Fergana Region"], ["Fargʻona", "Фергана", "Fergana"]),
  r("khorezm", ["Xorazm viloyati", "Хорезмская область", "Khorezm Region"], ["Urganch", "Ургенч", "Urgench"]),
  r("tashkent", ["Toshkent shahri", "Город Ташкент", "Tashkent City"], ["Toshkent", "Ташкент", "Tashkent"]),
];
