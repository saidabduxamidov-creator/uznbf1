import type { Locale } from "@/i18n/config";

/**
 * Licensed, illustrative editorial photography for the original seeded covers.
 *
 * Copied once into the matching news and competition records (db/seed.ts), so
 * the Admin panel shows and controls exactly the photo the site shows; a
 * record whose image was already replaced in the Admin is left alone.
 *
 * These photographs do NOT depict the named INBA/PNBA/WNBF events or UZNBF
 * members; replace them with official event photos (Admin upload) when
 * available. Each photo is used once, so no two cards repeat an image.
 *
 * Sources and photographer credits are recorded in EDITORIAL_PHOTOS.md.
 * Photos: Pexels License, https://www.pexels.com/license/
 */
export type EditorialPhoto = {
  src: string;
  alt: Record<Locale, string>;
  focus?: string;
};

const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

const photo = (id: number, en: string, uz: string, ru: string, focus = "50% 40%"): EditorialPhoto => ({
  src: pexels(id),
  alt: { en, uz, ru },
  focus,
});

/** Keyed by the original local illustration, not by slug or admin entity type. */
export const editorialPhotos: Record<string, EditorialPhoto> = {
  // Competitions: actual photographed contests rather than abstract posters.
  "/media/competitions/inba-pnba-natural-olympia-2026.webp": photo(
    20400630,
    "Bodybuilding athletes posing onstage at a competition",
    "Bodibilding musobaqasi sahnasida pozaga tushgan sportchilar",
    "Атлеты позируют на сцене соревнований по бодибилдингу",
    // Keep the athletes' heads in frame in wide crops.
    "50% 12%",
  ),
  "/media/competitions/inba-pnba-world-cup-2026.webp": photo(
    17852467,
    "Bodybuilders performing on a competition stage",
    "Musobaqa sahnasida chiqish qilayotgan bodibildingchilar",
    "Бодибилдеры выступают на соревновательной сцене",
  ),
  "/media/competitions/inba-pnba-european-championships-2026.webp": photo(
    11267101,
    "A bodybuilder posing during a stage competition",
    "Musobaqada pozaga tushayotgan bodibildingchi",
    "Бодибилдер позирует на соревнованиях",
  ),
  "/media/competitions/inba-pnba-natural-universe-2026.webp": photo(
    11267102,
    "An athlete displaying his physique onstage",
    "Sahnada jismoniy tayyorgarligini namoyish etayotgan sportchi",
    "Атлет демонстрирует физическую форму на сцене",
  ),
  "/media/competitions/inba-pnba-world-championships-2026.webp": photo(
    7005757,
    "A bodybuilder holding a winner’s trophy",
    "Gʻoliblik kubogini ushlab turgan bodibildingchi",
    "Бодибилдер с кубком победителя",
  ),
  "/media/competitions/inba-pnba-asia-pacific-2026.webp": photo(
    5327535,
    "A physique athlete flexing his muscles",
    "Mushaklarini namoyish etayotgan sportchi",
    "Атлет демонстрирует мускулатуру",
  ),

  // News: photography follows the article subject, never falsely documents it.
  "/media/news/inba-season-finale-2026.webp": photo(
    29825221,
    "A natural bodybuilder training with weights",
    "Natural bodibilder ogʻirlik bilan mashq qilmoqda",
    "Натуральный бодибилдер тренируется с отягощениями",
  ),
  "/media/news/what-is-natural-bodybuilding.webp": photo(
    3014237,
    "Natural physique-style athlete in a studio portrait",
    "Bodibilding sportchisining studiya portreti",
    "Студийный портрет атлета-бодибилдера",
  ),
  "/media/news/how-natural-athletes-are-tested.webp": photo(
    3735728,
    "Laboratory specialist examining test samples",
    "Laboratoriya mutaxassisi tahlil namunalarini tekshirmoqda",
    "Специалист лаборатории исследует образцы",
  ),
  "/media/news/preparing-for-your-first-competition.webp": photo(
    5327476,
    "Athlete working with dumbbells during a strength training session",
    "Sportchi kuch mashgʻulotida gantel koʻtarmoqda",
    "Атлет тренируется с гантелями",
  ),
  "/media/news/wnbf-world-championships-calgary-2026.webp": photo(
    5327541,
    "A bodybuilder flexing his muscles",
    "Mushaklarini koʻrsatayotgan bodibildingchi",
    "Бодибилдер демонстрирует мускулатуру",
  ),
  "/media/news/wnbf-new-countries-2026.webp": photo(
    4398350,
    "Athlete training in a gym",
    "Sportchi zalda mashgʻulot qilmoqda",
    "Спортсмен на тренировке в зале",
  ),
  "/media/news/natural-pro-shows-2026.webp": photo(
    8875307,
    "A muscular athlete flexing his biceps",
    "Bitsepsini koʻrsatayotgan sportchi",
    "Атлет демонстрирует бицепс",
  ),
  "/media/news/study-seven-month-contest-prep.webp": photo(
    32695888,
    "Athlete training intensely in the gym",
    "Sportchi zalda intensiv mashq qilmoqda",
    "Атлет интенсивно тренируется в зале",
  ),
};
