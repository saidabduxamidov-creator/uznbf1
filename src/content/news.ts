/**
 * News & updates.
 *
 * Only TEMPLATE articles (placeholder: true) exist so far — they reserve the
 * editorial layout. Publish real articles by adding records with
 * `placeholder: false` and a date. Newest first is handled by the repository.
 */
import type { NewsArticle, NewsCategory } from "./types";

const template = (n: number, category: NewsCategory): NewsArticle => ({
  slug: `news-template-${n}`,
  category,
  date: null,
  title: {
    uz: "[Yangilik sarlavhasi]",
    ru: "[Заголовок новости]",
    en: "[News headline]",
  },
  excerpt: {
    uz: "[Yangilikning qisqacha mazmuni — bir yoki ikki gap.]",
    ru: "[Краткое содержание новости — одно или два предложения.]",
    en: "[A short summary of the article — one or two sentences.]",
  },
  body: {
    uz: [
      "[Maqola matni. Federatsiya faoliyati, musobaqalar, sportchilar yoki taʼlim tadbirlari haqida rasmiy maʼlumot.]",
      "[Matnni tahrirlash uchun src/content/news.ts faylidan yoki ulanadigan CMS orqali foydalaning.]",
    ],
    ru: [
      "[Текст статьи. Официальная информация о деятельности Федерации, соревнованиях, спортсменах или образовательных мероприятиях.]",
      "[Текст редактируется в файле src/content/news.ts или через подключаемую CMS.]",
    ],
    en: [
      "[Article body. Official information about Federation activities, competitions, athletes or educational events.]",
      "[Edit this text in src/content/news.ts or through the connected CMS.]",
    ],
  },
  image: null,
  placeholder: true,
});

export const news: NewsArticle[] = [
  template(1, "federation"),
  template(2, "competitions"),
  template(3, "education"),
];
