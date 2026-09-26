/**
 * Partners added on first start (Admin → Hamkorlar manages them afterwards).
 * Logos live in /public/brand/partners; width and height are the file's pixel
 * size and are used to balance logos of different shapes visually.
 */
import type { Partner } from "./types";

type DefaultPartner = Omit<Partner, "placeholder">;

export const defaultPartners: DefaultPartner[] = [
  {
    slug: "tift",
    name: "TIFT Universiteti",
    category: { uz: "Taʼlim hamkori", ru: "Образовательный партнёр", en: "Education partner" },
    logo: {
      src: "/brand/partners/tift.png",
      alt: { uz: "TIFT Universiteti logotipi", ru: "Логотип университета TIFT", en: "TIFT University logo" },
      width: 1000,
      height: 409,
    },
    url: "https://tift.uz",
  },
  {
    slug: "isft",
    name: "ISFT Instituti",
    category: { uz: "Taʼlim hamkori", ru: "Образовательный партнёр", en: "Education partner" },
    logo: {
      src: "/brand/partners/isft.png",
      alt: { uz: "ISFT Instituti logotipi", ru: "Логотип института ISFT", en: "ISFT Institute logo" },
      width: 803,
      height: 600,
    },
    url: "https://isft.uz",
  },
  {
    slug: "fitcity",
    name: "FitCity",
    category: { uz: "Fitnes hamkori", ru: "Фитнес-партнёр", en: "Fitness partner" },
    logo: {
      src: "/brand/partners/fitcity.svg",
      alt: { uz: "FitCity fitnes klubi logotipi", ru: "Логотип фитнес-клуба FitCity", en: "FitCity fitness club logo" },
      width: 3056,
      height: 416,
    },
    url: "https://fitcity.uz",
  },
];
