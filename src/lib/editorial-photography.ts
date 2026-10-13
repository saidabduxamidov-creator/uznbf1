import type { Locale } from "@/i18n/config";

/**
 * Licensed, illustrative editorial photography for the original seeded covers.
 *
 * Only exact seeded paths are replaced. An image uploaded in Admin has its own
 * URL and therefore takes precedence without any manual migration.
 *
 * These photographs do NOT depict the named INBA/PNBA/WNBF events or UZNBF
 * members. The UI identifies them as illustrative; do not present them as
 * event reportage or imply the photographer/subject endorses UZNBF.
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
    "Bodybuilding athletes posing onstage at a competition; illustrative photograph",
    "Bodibilding musobaqasi sahnasida pozaga tushgan sportchilar; illyustrativ surat",
    "Атлеты позируют на сцене соревнований по бодибилдингу; иллюстративное фото",
  ),
  "/media/competitions/inba-pnba-world-cup-2026.webp": photo(
    20400627,
    "Bodybuilders performing on a competition stage; illustrative photograph",
    "Musobaqa sahnasida chiqish qilayotgan bodibildingchilar; illyustrativ surat",
    "Бодибилдеры выступают на соревновательной сцене; иллюстративное фото",
  ),
  "/media/competitions/inba-pnba-european-championships-2026.webp": photo(
    20419336,
    "A bodybuilder posing during a stage competition; illustrative photograph",
    "Musobaqada pozaga tushayotgan bodibildingchi; illyustrativ surat",
    "Бодибилдер позирует на соревнованиях; иллюстративное фото",
  ),
  "/media/competitions/inba-pnba-natural-universe-2026.webp": photo(
    11267102,
    "An athlete displaying his physique onstage; illustrative photograph",
    "Sahnada jismoniy tayyorgarligini namoyish etayotgan sportchi; illyustrativ surat",
    "Атлет демонстрирует физическую форму на сцене; иллюстративное фото",
  ),
  "/media/competitions/inba-pnba-world-championships-2026.webp": photo(
    11267101,
    "A bodybuilder presenting his physique under stage lighting; illustrative photograph",
    "Sahna yoritgichlari ostida chiqish qilayotgan bodibildingchi; illyustrativ surat",
    "Бодибилдер выступает при сценическом освещении; иллюстративное фото",
  ),
  "/media/competitions/inba-pnba-asia-pacific-2026.webp": photo(
    20400629,
    "Close-up portrait of a physique athlete; illustrative photograph",
    "Bodibilding sportchisining yaqin masofadan olingan portreti; illyustrativ surat",
    "Портрет атлета-бодибилдера крупным планом; иллюстративное фото",
  ),

  // News: photography follows the article subject, never falsely documents it.
  "/media/news/uznbf-website-launch.webp": photo(
    13451633,
    "Bodybuilding athletes and a coach together in a gym; illustrative photograph",
    "Sportchilar va murabbiy sport zalida birga; illyustrativ surat",
    "Спортсмены и тренер вместе в зале; иллюстративное фото",
  ),
  "/media/news/what-is-natural-bodybuilding.webp": photo(
    20574058,
    "Natural physique-style athlete in a studio portrait; illustrative photograph",
    "Bodibilding sportchisining studiya portreti; illyustrativ surat",
    "Студийный портрет атлета-бодибилдера; иллюстративное фото",
  ),
  "/media/news/how-natural-athletes-are-tested.webp": photo(
    8442543,
    "Laboratory specialist examining test samples; illustrative photograph",
    "Laboratoriya mutaxassisi tahlil namunalarini tekshirmoqda; illyustrativ surat",
    "Специалист лаборатории исследует образцы; иллюстративное фото",
  ),
  "/media/news/preparing-for-your-first-competition.webp": photo(
    5327476,
    "Athlete working with dumbbells during a strength training session; illustrative photograph",
    "Sportchi kuch mashg‘ulotida gantel ko‘tarmoqda; illyustrativ surat",
    "Атлет тренируется с гантелями; иллюстративное фото",
  ),
  "/media/news/wnbf-world-championships-calgary-2026.webp": photo(
    20400627,
    "Bodybuilders posing during a stage contest; illustrative photograph, not the Calgary event",
    "Sahna musobaqasida bodibildingchilar; Kalgari musobaqasidan emas, illyustrativ surat",
    "Бодибилдеры на сцене; иллюстративное фото, не с турнира в Калгари",
  ),
  "/media/news/wnbf-new-countries-2026.webp": photo(
    24809797,
    "Two female strength athletes posing in a gym; illustrative photograph",
    "Ikki ayol sportchi sport zalida; illyustrativ surat",
    "Две спортсменки в тренажёрном зале; иллюстративное фото",
  ),
  "/media/news/natural-pro-shows-2026.webp": photo(
    20400630,
    "Athletes at a bodybuilding stage competition; illustrative photograph",
    "Bodibilding musobaqasidagi sportchilar; illyustrativ surat",
    "Спортсмены на сцене соревнований по бодибилдингу; иллюстративное фото",
  ),
  "/media/news/study-seven-month-contest-prep.webp": photo(
    4218662,
    "Athlete training intensely in the gym; illustrative photograph",
    "Sportchi zalda intensiv mashq qilmoqda; illyustrativ surat",
    "Атлет интенсивно тренируется в зале; иллюстративное фото",
  ),
};

export const illustrativePhotoLabel: Record<Locale, string> = {
  en: "Illustrative photo",
  uz: "Illyustrativ surat",
  ru: "Иллюстративное фото",
};
