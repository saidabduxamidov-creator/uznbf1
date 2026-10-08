/**
 * Major international events of the partner federation INBA / PNBA
 * (naturalbodybuilding.com), added once (Oct 2026). Admin → Musobaqalar
 * manages them afterwards.
 */
import type { Competition, Localized } from "./types";
import type { RichDoc } from "@/lib/rich-text";

type DefaultCompetition = Omit<Competition, "placeholder">;

const L = (en: string, uz: string, ru: string): Localized => ({ en, uz, ru });
const INBA = "https://www.naturalbodybuilding.com/events-schedule/";

/** Body: paragraphs, then the official link. */
function body(paras: Record<keyof Localized, string[]>): Localized<RichDoc> {
  const link = { en: "Official information: ", uz: "Rasmiy maʼlumot: ", ru: "Официальная информация: " };
  const doc = (k: keyof Localized): RichDoc => ({
    type: "doc",
    content: [
      ...paras[k].map((p) => ({ type: "paragraph", content: [{ type: "text", text: p }] })),
      {
        type: "paragraph",
        content: [
          { type: "text", text: link[k] },
          { type: "text", text: "naturalbodybuilding.com", marks: [{ type: "link" as const, attrs: { href: INBA } }] },
        ],
      },
    ],
  });
  return { en: doc("en"), uz: doc("uz"), ru: doc("ru") };
}

const base = { level: "international" as const, regionSlug: null, registrationDeadline: null, registrationUrl: null, categories: null };

/** Designed covers (public/media/competitions, 1920×1200). */
const cover = (slug: string, name: string) => ({
  src: `/media/competitions/${slug}.webp`,
  alt: L(`${name} — cover`, `${name} — muqova`, `${name} — обложка`),
  width: 1920,
  height: 1200,
});

export const globalCompetitions: DefaultCompetition[] = [
  {
    ...base,
    slug: "inba-pnba-natural-olympia-2026",
    status: "announced",
    featured: true,
    name: L("INBA PNBA Natural Olympia 2026", "INBA PNBA Natural Olympia 2026", "INBA PNBA Natural Olympia 2026"),
    image: cover("inba-pnba-natural-olympia-2026", "INBA PNBA Natural Olympia 2026"),
    startDate: "2026-11-12",
    endDate: null,
    city: L("Las Vegas, USA", "Las-Vegas, AQSh", "Лас-Вегас, США"),
    venue: L("Golden Nugget Las Vegas", "Golden Nugget Las Vegas", "Golden Nugget Las Vegas"),
    summary: L(
      "The flagship championship of natural bodybuilding: the INBA / PNBA Natural Olympia brings the world’s best drug-tested athletes to Las Vegas.",
      "Tabiiy bodibildingning bosh chempionati: INBA / PNBA Natural Olympia dunyoning eng kuchli dopingsiz sportchilarini Las-Vegasda jamlaydi.",
      "Главный чемпионат натурального бодибилдинга: INBA / PNBA Natural Olympia собирает в Лас-Вегасе сильнейших спортсменов мира без допинга.",
    ),
    body: body({
      en: [
        "The Natural Olympia is the main annual championship of the INBA / PNBA. Athletes earn their place through qualifying events such as the Natural Universe.",
        "The detailed four-day schedule for 2026 will be announced by the organisers.",
      ],
      uz: [
        "Natural Olympia — INBA / PNBAning har yilgi bosh chempionati. Sportchilar unga Natural Universe kabi saralash musobaqalari orqali yoʻllanma oladi.",
        "2026-yil uchun toʻrt kunlik batafsil dastur tashkilotchilar tomonidan eʼlon qilinadi.",
      ],
      ru: [
        "Natural Olympia — главный ежегодный чемпионат INBA / PNBA. Спортсмены получают право выступить через отборочные турниры, такие как Natural Universe.",
        "Подробное четырёхдневное расписание на 2026 год организаторы объявят дополнительно.",
      ],
    }),
  },
  {
    ...base,
    slug: "inba-pnba-world-cup-2026",
    status: "announced",
    featured: false,
    name: L("INBA PNBA Pro/Am World Cup 2026", "INBA PNBA Pro/Am World Cup 2026", "INBA PNBA Pro/Am World Cup 2026"),
    image: cover("inba-pnba-world-cup-2026", "INBA PNBA Pro/Am World Cup 2026"),
    startDate: "2026-11-07",
    endDate: null,
    city: L("El Segundo, California, USA", "El-Segundo, Kaliforniya, AQSh", "Эль-Сегундо, Калифорния, США"),
    venue: null,
    summary: L(
      "The INBA / PNBA Pro/Am World Cup for amateur and professional natural athletes.",
      "Havaskor va professional tabiiy sportchilar uchun INBA / PNBA Pro/Am World Cup.",
      "INBA / PNBA Pro/Am World Cup для любителей и профессионалов натурального бодибилдинга.",
    ),
    body: body({
      en: ["A Pro/Am event of the INBA / PNBA, with divisions for both amateur and professional athletes."],
      uz: ["INBA / PNBAning Pro/Am musobaqasi — havaskor va professional sportchilar uchun alohida divizionlar bilan."],
      ru: ["Турнир INBA / PNBA формата Pro/Am — с дивизионами для любителей и профессионалов."],
    }),
  },
  {
    ...base,
    slug: "inba-pnba-european-championships-2026",
    status: "announced",
    featured: false,
    name: L("INBA PNBA Pro/Am European Championships 2026", "INBA PNBA Pro/Am Yevropa chempionati 2026", "INBA PNBA Pro/Am Чемпионат Европы 2026"),
    image: cover("inba-pnba-european-championships-2026", "INBA PNBA Pro/Am European Championships 2026"),
    startDate: "2026-10-23",
    endDate: null,
    city: L("Bucharest, Romania", "Buxarest, Ruminiya", "Бухарест, Румыния"),
    venue: null,
    summary: L(
      "The INBA / PNBA European Championships for amateur and professional natural athletes, held in Bucharest.",
      "Havaskor va professional tabiiy sportchilar uchun INBA / PNBA Yevropa chempionati Buxarestda oʻtkaziladi.",
      "Чемпионат Европы INBA / PNBA для любителей и профессионалов натурального бодибилдинга пройдёт в Бухаресте.",
    ),
    body: body({
      en: ["The European Championships of the INBA / PNBA in Pro/Am format, with divisions for amateur and professional athletes."],
      uz: ["INBA / PNBAning Pro/Am formatidagi Yevropa chempionati — havaskor va professional sportchilar uchun divizionlar bilan."],
      ru: ["Чемпионат Европы INBA / PNBA в формате Pro/Am — с дивизионами для любителей и профессионалов."],
    }),
  },
  {
    ...base,
    slug: "inba-pnba-natural-universe-2026",
    status: "completed",
    featured: false,
    name: L("INBA PNBA Pro/Am Natural Universe 2026", "INBA PNBA Pro/Am Natural Universe 2026", "INBA PNBA Pro/Am Natural Universe 2026"),
    image: cover("inba-pnba-natural-universe-2026", "INBA PNBA Pro/Am Natural Universe 2026"),
    startDate: "2026-09-05",
    endDate: "2026-09-06",
    city: L("Singapore", "Singapur", "Сингапур"),
    venue: L("Singapore Airlines Theatre", "Singapore Airlines Theatre", "Singapore Airlines Theatre"),
    categories: { en: ["Novice", "Amateur", "Pro"], uz: ["Novice (yangi boshlovchilar)", "Havaskorlar", "Professionallar"], ru: ["Novice (новички)", "Любители", "Профессионалы"] },
    summary: L(
      "One of the INBA / PNBA’s major global championships, held in Asia for the first time — and an official Natural Olympia qualifier.",
      "INBA / PNBAning yirik global chempionatlaridan biri ilk bor Osiyoda oʻtkazildi. Musobaqa Natural Olympia’ga rasmiy saralash bosqichi hisoblanadi.",
      "Один из крупнейших мировых чемпионатов INBA / PNBA впервые прошёл в Азии. Турнир — официальный отбор на Natural Olympia.",
    ),
    body: body({
      en: [
        "The 2026 Natural Universe was held in Singapore — the first time the championship came to Asia. It was an official qualifier for the Natural Olympia.",
        "The event featured Novice, Amateur and Pro divisions, with more than 15 pro cards on offer.",
      ],
      uz: [
        "2026-yilgi Natural Universe Singapurda boʻlib oʻtdi — chempionat ilk bor Osiyoda oʻtkazildi. U Natural Olympia’ga rasmiy saralash musobaqasi boʻldi.",
        "Musobaqada Novice, havaskorlar va professionallar divizionlari boʻlib, 15 dan ortiq professional karta oʻynaldi.",
      ],
      ru: [
        "Natural Universe 2026 прошёл в Сингапуре — впервые чемпионат состоялся в Азии. Он был официальным отбором на Natural Olympia.",
        "В программе были дивизионы Novice, любителей и профессионалов, разыгрывалось более 15 профессиональных карт.",
      ],
    }),
  },
  {
    ...base,
    slug: "inba-pnba-world-championships-2026",
    status: "completed",
    featured: false,
    name: L("INBA PNBA Pro/Am World Championships 2026", "INBA PNBA Pro/Am jahon chempionati 2026", "INBA PNBA Pro/Am Чемпионат мира 2026"),
    image: cover("inba-pnba-world-championships-2026", "INBA PNBA Pro/Am World Championships 2026"),
    startDate: "2026-06-19",
    endDate: "2026-06-20",
    city: L("Budapest, Hungary", "Budapesht, Vengriya", "Будапешт, Венгрия"),
    venue: null,
    summary: L(
      "The INBA / PNBA World Championships in Pro/Am format, held in Budapest.",
      "INBA / PNBAning Pro/Am formatidagi jahon chempionati Budapeshtda boʻlib oʻtdi.",
      "Чемпионат мира INBA / PNBA в формате Pro/Am прошёл в Будапеште.",
    ),
    body: body({
      en: ["The World Championships of the INBA / PNBA, with divisions for amateur and professional athletes."],
      uz: ["INBA / PNBA jahon chempionati — havaskor va professional sportchilar uchun divizionlar bilan."],
      ru: ["Чемпионат мира INBA / PNBA — с дивизионами для любителей и профессионалов."],
    }),
  },
  {
    ...base,
    slug: "inba-pnba-asia-pacific-2026",
    status: "completed",
    featured: false,
    name: L("INBA PNBA Pro/Am Asia Pacific Championships 2026", "INBA PNBA Pro/Am Osiyo-Tinch okeani chempionati 2026", "INBA PNBA Pro/Am Чемпионат Азиатско-Тихоокеанского региона 2026"),
    image: cover("inba-pnba-asia-pacific-2026", "INBA PNBA Pro/Am Asia Pacific Championships 2026"),
    startDate: "2026-05-16",
    endDate: "2026-05-17",
    city: L("Shanghai, China", "Shanxay, Xitoy", "Шанхай, Китай"),
    venue: null,
    summary: L(
      "The INBA / PNBA Asia Pacific Championships, held in Shanghai.",
      "INBA / PNBA Osiyo-Tinch okeani chempionati Shanxayda boʻlib oʻtdi.",
      "Чемпионат Азиатско-Тихоокеанского региона INBA / PNBA прошёл в Шанхае.",
    ),
    body: body({
      en: ["The regional championship of the INBA / PNBA for Asia and the Pacific, in Pro/Am format."],
      uz: ["INBA / PNBAning Osiyo va Tinch okeani mintaqasi uchun Pro/Am formatidagi chempionati."],
      ru: ["Региональный чемпионат INBA / PNBA для Азии и Тихоокеанского региона в формате Pro/Am."],
    }),
  },
];
