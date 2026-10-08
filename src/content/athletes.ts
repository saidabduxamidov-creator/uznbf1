/**
 * Athlete profiles added once (Oct 2026); Admin → Sportchilar manages them
 * afterwards (portraits are uploaded there). Facts are taken from the
 * athletes' public records (Wikipedia, NPC News Online) and, for Abdulla
 * Jabborov, from his own public profiles; his results are added in the admin.
 */
import type { Athlete, CompetitionResult, Localized } from "./types";

type DefaultAthlete = Omit<Athlete, "placeholder"> & { sortOrder: number };

const L = (en: string, uz: string, ru: string): Localized => ({ en, uz, ru });
const res = (year: number, competition: Localized, placing: Localized, category: Localized): CompetitionResult => ({
  year,
  competition,
  placing,
  category,
});

const FIRST = L("1st", "1-oʻrin", "1 место");
const SECOND = L("2nd", "2-oʻrin", "2 место");
const BODYBUILDING = L("Bodybuilding", "Bodibilding", "Бодибилдинг");
const WBPF_WORLDS = L("WBPF World Championship", "WBPF jahon chempionati", "Чемпионат мира WBPF");

export const defaultAthletes: DefaultAthlete[] = [
  {
    slug: "pavel-umurzakov",
    sortOrder: 2,
    name: L("Pavel Umurzakov", "Pavel Umurzakov", "Павел Умурзаков"),
    category: BODYBUILDING,
    regionSlug: "tashkent",
    coach: null,
    portrait: null,
    bio: {
      en: [
        "Pavel Umurzakov is the first world champion in bodybuilding in Uzbekistan’s history. He was born on 8 November 1976 in Jalal-Abad and moved to Tashkent with his family in 1989.",
        "He is a four-time WBPF World Champion (2016, 2018, 2019 and 2021), a two-time Asian champion (2015 and 2018), absolute champion of Uzbekistan (2014 and 2016) and absolute champion of Central Asia (2017).",
      ],
      uz: [
        "Pavel Umurzakov — Oʻzbekiston tarixidagi bodibilding boʻyicha birinchi jahon chempioni. U 1976-yil 8-noyabrda Jalolobodda tugʻilgan va 1989-yilda oilasi bilan Toshkentga koʻchib kelgan.",
        "U toʻrt karra WBPF jahon chempioni (2016, 2018, 2019 va 2021), ikki karra Osiyo chempioni (2015 va 2018), Oʻzbekiston mutlaq chempioni (2014 va 2016) va Markaziy Osiyo mutlaq chempioni (2017).",
      ],
      ru: [
        "Павел Умурзаков — первый в истории Узбекистана чемпион мира по бодибилдингу. Он родился 8 ноября 1976 года в Джалал-Абаде и в 1989 году вместе с семьёй переехал в Ташкент.",
        "Четырёхкратный чемпион мира WBPF (2016, 2018, 2019 и 2021), двукратный чемпион Азии (2015 и 2018), абсолютный чемпион Узбекистана (2014 и 2016) и абсолютный чемпион Центральной Азии (2017).",
      ],
    },
    results: [
      res(2021, WBPF_WORLDS, FIRST, BODYBUILDING),
      res(2019, WBPF_WORLDS, FIRST, BODYBUILDING),
      res(2018, WBPF_WORLDS, FIRST, BODYBUILDING),
      res(2018, L("Asian Championship (ABBF-WBPF)", "Osiyo chempionati (ABBF-WBPF)", "Чемпионат Азии (ABBF-WBPF)"), FIRST, BODYBUILDING),
      res(2017, L("Central Asian Championship", "Markaziy Osiyo chempionati", "Чемпионат Центральной Азии"), L("Overall champion", "Mutlaq chempion", "Абсолютный чемпион"), BODYBUILDING),
      res(2016, WBPF_WORLDS, FIRST, BODYBUILDING),
      res(2016, L("Uzbekistan Championship", "Oʻzbekiston chempionati", "Чемпионат Узбекистана"), L("Overall champion", "Mutlaq chempion", "Абсолютный чемпион"), BODYBUILDING),
      res(2015, L("Asian Championship (ABBF-WBPF)", "Osiyo chempionati (ABBF-WBPF)", "Чемпионат Азии (ABBF-WBPF)"), FIRST, BODYBUILDING),
      res(2014, L("Uzbekistan Championship", "Oʻzbekiston chempionati", "Чемпионат Узбекистана"), L("Overall champion", "Mutlaq chempion", "Абсолютный чемпион"), BODYBUILDING),
    ],
  },
  {
    slug: "mikhail-volinkin",
    sortOrder: 0,
    headCoach: true,
    name: L("Mikhail Volinkin", "Mixail Volinkin", "Михаил Волинкин"),
    category: L("Bodybuilding · IFBB Pro", "Bodibilding · IFBB Pro", "Бодибилдинг · IFBB Pro"),
    regionSlug: "tashkent",
    coach: null,
    portrait: null,
    bio: {
      en: [
        "Mikhail Volinkin was born on 1 February 1994 in Novgorod, Russia, and moved to Tashkent with his family at the age of four.",
        "He became national champion of Uzbekistan in 2012 and 2013, won his first international title at the 2013 Asian Championships in Almaty and took first place among juniors (+70 kg) at the 6th WBPF World Championship in Mumbai.",
        "In 2018 he won the overall men’s bodybuilding title at the Arnold Amateur and went on to compete as an IFBB professional, making his pro debut at the 2019 Arnold Classic.",
      ],
      uz: [
        "Mixail Volinkin 1994-yil 1-fevralda Rossiyaning Novgorod shahrida tugʻilgan va toʻrt yoshida oilasi bilan Toshkentga koʻchib kelgan.",
        "U 2012 va 2013-yillarda Oʻzbekiston chempioni boʻldi, ilk xalqaro unvonini 2013-yilda Olmaotadagi Osiyo chempionatida qoʻlga kiritdi va Mumbaydagi 6-WBPF jahon chempionatida yoshlar oʻrtasida (+70 kg) birinchi oʻrinni egalladi.",
        "2018-yilda u Arnold Amateur musobaqasida erkaklar bodibildingi boʻyicha mutlaq gʻolib boʻldi va IFBB professionali sifatida chiqishni boshladi: professional debyuti 2019-yilgi Arnold Classic’da boʻlib oʻtdi.",
      ],
      ru: [
        "Михаил Волинкин родился 1 февраля 1994 года в Новгороде (Россия) и в четыре года вместе с семьёй переехал в Ташкент.",
        "Он стал чемпионом Узбекистана в 2012 и 2013 годах, завоевал первый международный титул на чемпионате Азии 2013 года в Алма-Ате и занял первое место среди юниоров (+70 кг) на 6-м чемпионате мира WBPF в Мумбаи.",
        "В 2018 году он выиграл абсолютное первенство в мужском бодибилдинге на Arnold Amateur и стал выступать как профессионал IFBB, дебютировав на Arnold Classic 2019 года.",
      ],
    },
    results: [
      res(2018, L("Arnold Amateur (NPC)", "Arnold Amateur (NPC)", "Arnold Amateur (NPC)"), L("Overall winner", "Mutlaq gʻolib", "Абсолютный победитель"), BODYBUILDING),
      res(2013, L("Asian Championship, Almaty", "Osiyo chempionati, Olmaota", "Чемпионат Азии, Алма-Ата"), FIRST, BODYBUILDING),
      res(2013, L("Uzbekistan Championship", "Oʻzbekiston chempionati", "Чемпионат Узбекистана"), FIRST, BODYBUILDING),
      res(2012, L("Uzbekistan Championship", "Oʻzbekiston chempionati", "Чемпионат Узбекистана"), FIRST, BODYBUILDING),
    ],
  },
  {
    slug: "farkhod-bakhriev",
    sortOrder: 3,
    name: L("Farkhod Bakhriev", "Farhod Bahriyev", "Фарход Бахриев"),
    category: L("Bodybuilding · up to 85 kg", "Bodibilding · 85 kg gacha", "Бодибилдинг · до 85 кг"),
    regionSlug: "bukhara",
    coach: null,
    portrait: null,
    bio: {
      en: [
        "Farkhod Bakhriev was born on 10 April 1987 in Bukhara and has been training in bodybuilding since 2006.",
        "In 2021 he became world champion, winning gold at the WBPF World Championship in men’s bodybuilding up to 85 kg.",
      ],
      uz: [
        "Farhod Bahriyev 1987-yil 10-aprelda Buxoroda tugʻilgan va 2006-yildan beri bodibilding bilan shugʻullanadi.",
        "2021-yilda u WBPF jahon chempionatida erkaklar bodibildingi 85 kg gacha toifasida oltin medalni qoʻlga kiritib, jahon chempioni boʻldi.",
      ],
      ru: [
        "Фарход Бахриев родился 10 апреля 1987 года в Бухаре и занимается бодибилдингом с 2006 года.",
        "В 2021 году он стал чемпионом мира, завоевав золото чемпионата мира WBPF в мужском бодибилдинге в категории до 85 кг.",
      ],
    },
    results: [res(2021, WBPF_WORLDS, FIRST, L("Bodybuilding, up to 85 kg", "Bodibilding, 85 kg gacha", "Бодибилдинг, до 85 кг"))],
  },
  {
    slug: "guljahon-turdikulova",
    sortOrder: 4,
    name: L("Guljahon Turdikulova", "Guljahon Turdiqulova", "Гулжахон Турдикулова"),
    category: L("Bikini", "Bikini", "Бикини"),
    regionSlug: null,
    coach: null,
    portrait: null,
    bio: {
      en: [
        "Guljahon Turdikulova (born 11 November 1993) is a bodybuilding athlete and fitness model and a five-time champion of Uzbekistan.",
        "She won the Asian Bodybuilding and Physique Championships in 2017 and 2018, and in 2022 placed second in the Bikini Model category at the NPC Arnold Classic in Columbus, USA.",
      ],
      uz: [
        "Guljahon Turdiqulova (1993-yil 11-noyabrda tugʻilgan) — bodibilding sportchisi va fitnes model, besh karra Oʻzbekiston chempioni.",
        "U 2017 va 2018-yillarda Osiyo bodibilding va fizik chempionatida gʻolib boʻlgan, 2022-yilda esa AQShning Kolumbus shahridagi NPC Arnold Classic musobaqasida Bikini Model toifasida ikkinchi oʻrinni egallagan.",
      ],
      ru: [
        "Гулжахон Турдикулова (родилась 11 ноября 1993 года) — спортсменка-бодибилдер и фитнес-модель, пятикратная чемпионка Узбекистана.",
        "Она побеждала на чемпионате Азии по бодибилдингу и физику в 2017 и 2018 годах, а в 2022 году заняла второе место в категории Bikini Model на NPC Arnold Classic в Колумбусе (США).",
      ],
    },
    results: [
      res(2022, L("Arnold Classic (NPC), Columbus", "Arnold Classic (NPC), Kolumbus", "Arnold Classic (NPC), Колумбус"), SECOND, L("Bikini Model", "Bikini Model", "Bikini Model")),
      res(2018, L("Asian Bodybuilding and Physique Championship", "Osiyo bodibilding va fizik chempionati", "Чемпионат Азии по бодибилдингу и физику"), FIRST, L("", "", "")),
      res(2017, L("Asian Bodybuilding and Physique Championship", "Osiyo bodibilding va fizik chempionati", "Чемпионат Азии по бодибилдингу и физику"), FIRST, L("", "", "")),
    ],
  },
  {
    slug: "abdulla-jabborov",
    sortOrder: 1,
    name: L("Abdulla Jabborov", "Abdulla Jabborov", "Абдулла Джабборов"),
    category: L("Natural bodybuilding · WNBF", "Natural bodibilding · WNBF", "Натуральный бодибилдинг · WNBF"),
    regionSlug: null,
    coach: null,
    portrait: null,
    bio: {
      en: [
        "Abdulla Jabborov is a natural bodybuilder from Uzbekistan who competes in the drug-tested World Natural Bodybuilding Federation (WNBF).",
        "A prize-winner of international competitions, he works as a professional fitness trainer and coach, helping clients reach their physique goals through natural training and an evidence-based approach.",
        "He works as a master trainer and shares his training and nutrition experience with a wide audience on Instagram and YouTube, promoting natural bodybuilding in Uzbekistan.",
      ],
      uz: [
        "Abdulla Jabborov — oʻzbekistonlik natural bodibilder, doping-nazoratli World Natural Bodybuilding Federation (WNBF) sportchisi.",
        "U xalqaro musobaqalar sovrindori, professional fitnes trener va murabbiy: mijozlariga tabiiy mashgʻulotlar va ilmiy asoslangan yondashuv orqali jismoniy maqsadlariga erishishda yordam beradi.",
        "Master-trener sifatida ishlaydi, Instagram va YouTube’da mashgʻulot va ovqatlanish boʻyicha tajribasini keng auditoriya bilan baham koʻradi va Oʻzbekistonda natural bodibildingni targʻib qiladi.",
      ],
      ru: [
        "Абдулла Джабборов — натуральный бодибилдер из Узбекистана, спортсмен World Natural Bodybuilding Federation (WNBF) — федерации с обязательным допинг-контролем.",
        "Призёр международных соревнований, профессиональный фитнес-тренер и наставник: помогает клиентам достигать целей в построении тела с помощью натуральных тренировок и научно обоснованного подхода.",
        "Работает мастер-тренером, в Instagram и на YouTube делится опытом тренировок и питания с широкой аудиторией и популяризирует натуральный бодибилдинг в Узбекистане.",
      ],
    },
    results: [],
  },
];
