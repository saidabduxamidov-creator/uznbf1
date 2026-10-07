/**
 * Partners added on first start (Admin → Hamkorlar manages them afterwards).
 * Logos live in /public/brand/partners; width and height are the file's pixel
 * size and are used to balance logos of different shapes visually.
 */
import type { Localized, Partner } from "./types";

type DefaultPartner = Omit<Partner, "placeholder">;

export const fitcityDescription: Localized = {
  en: "FitCity is a network of modern fitness clubs with branches across several districts of Tashkent. As UZNBF’s fitness partner, FitCity shares our commitment to clean, drug-free training and helps make natural bodybuilding and a healthy lifestyle accessible to more people in Uzbekistan.",
  uz: "FitCity — Toshkentning bir qancha tumanlarida filiallari boʻlgan zamonaviy fitnes klublar tarmogʻi. UZNBFning fitnes hamkori sifatida FitCity toza, dopingsiz mashgʻulotlar tamoyilini qoʻllab-quvvatlaydi va tabiiy bodibilding hamda sogʻlom turmush tarzini Oʻzbekistonda yanada koʻproq insonlar uchun ochiq qilishga hissa qoʻshadi.",
  ru: "FitCity — сеть современных фитнес-клубов с филиалами в нескольких районах Ташкента. Как фитнес-партнёр UZNBF, FitCity разделяет наш подход к чистым тренировкам без допинга и помогает сделать натуральный бодибилдинг и здоровый образ жизни доступнее для большего числа людей в Узбекистане.",
};

export const defaultPartners: DefaultPartner[] = [
  {
    slug: "fitcity",
    name: "FitCity",
    category: { uz: "Fitnes hamkori", ru: "Фитнес-партнёр", en: "Fitness partner" },
    description: fitcityDescription,
    logo: {
      src: "/brand/partners/fitcity.svg",
      alt: { uz: "FitCity fitnes klubi logotipi", ru: "Логотип фитнес-клуба FitCity", en: "FitCity fitness club logo" },
      width: 3056,
      height: 416,
    },
    url: "https://fitcity.uz",
  },
];
