/**
 * Federation leadership — five reserved official positions.
 *
 *   president · vicePresident1 · vicePresident2 · headCoach · headOfJudges
 *
 * Each position is its own object with its own text in Uzbek, Russian and
 * English; nothing is shared between profiles. Everything in [brackets] is
 * an EDITABLE PLACEHOLDER — no real names, biographies or achievements have
 * been invented.
 *
 * To publish a real profile:
 *   1. Replace the bracketed values (all three languages).
 *   2. Add a portrait, e.g. /public/media/leadership/president.jpg:
 *        portrait: { src: "/media/leadership/president.jpg",
 *                    alt: { uz: "…", ru: "…", en: "…" },
 *                    focus: "50% 22%" }   // adjust framing per person
 *   3. Set any field you do not want to publish to null (or [] for lists) —
 *      it disappears from the site.
 *   4. Set `placeholder: false` and consider changing `slug` to the person's
 *      name (e.g. "ism-familiya"); update links if you do.
 *
 * Position titles follow the terminology provided by the Federation; align
 * them with the Charter's wording once it is available.
 */
import type { Leader } from "./types";

/* ----------------------------------------------------------- 1. President */

export const president: Leader = {
  slug: "president",
  role: "president",
  order: 1,
  name: {
    uz: "[Prezident F.I.Sh.]",
    ru: "[ФИО Президента]",
    en: "[President Name]",
  },
  title: {
    uz: "Federatsiya Prezidenti",
    ru: "Президент Федерации",
    en: "Federation President",
  },
  subtitle: null,
  portrait: null,
  shortBio: {
    uz: "[Tahrirlanadigan matn. Prezidentning kasbiy yoʻli va sportdagi tajribasi. Federatsiyadagi roli va asosiy vakolatlari. Oʻzbekistonda tabiiy bodibildingni rivojlantirishdagi ustuvor yoʻnalishlari. Matn Federatsiya tomonidan taqdim etiladi.]",
    ru: "[Редактируемый текст. Профессиональный путь и спортивный опыт Президента. Роль в Федерации и основные полномочия. Приоритеты в развитии натурального бодибилдинга в Узбекистане. Текст будет предоставлен Федерацией.]",
    en: "[Editable text. The President's professional background and sporting experience. Role within the Federation and main responsibilities. Priorities for developing natural bodybuilding in Uzbekistan. Text to be provided by the Federation.]",
  },
  fullBio: {
    uz: [
      "[Toʻliq tarjimai hol, 1-xatboshi: taʼlim va kasbiy yoʻl.]",
      "[2-xatboshi: sportdagi tajriba va tabiiy bodibilding bilan bogʻliq faoliyat.]",
      "[3-xatboshi: Federatsiya Prezidenti sifatidagi faoliyat va ustuvor vazifalar.]",
    ],
    ru: [
      "[Полная биография, абзац 1: образование и профессиональный путь.]",
      "[Абзац 2: спортивный опыт и деятельность в натуральном бодибилдинге.]",
      "[Абзац 3: работа на посту Президента Федерации и приоритетные задачи.]",
    ],
    en: [
      "[Full biography, paragraph 1: education and professional career.]",
      "[Paragraph 2: sporting experience and work in natural bodybuilding.]",
      "[Paragraph 3: work as Federation President and key priorities.]",
    ],
  },
  specialization: {
    uz: "[Federatsiyaga umumiy rahbarlik]",
    ru: "[Общее руководство Федерацией]",
    en: "[Overall leadership of the Federation]",
  },
  yearsOfExperience: "[XX]",
  professionalExperience: {
    uz: ["[Lavozim, tashkilot, yillar]", "[Lavozim, tashkilot, yillar]"],
    ru: ["[Должность, организация, годы]", "[Должность, организация, годы]"],
    en: ["[Position, organisation, years]", "[Position, organisation, years]"],
  },
  sportsExperience: {
    uz: ["[Sportdagi tajriba]"],
    ru: ["[Спортивный опыт]"],
    en: ["[Sporting experience]"],
  },
  coachingExperience: null,
  nationalTeamResponsibility: null,
  judgingExperience: null,
  responsibilities: {
    uz: ["[Federatsiyadagi vakolat]", "[Federatsiyadagi vakolat]"],
    ru: ["[Полномочие в Федерации]", "[Полномочие в Федерации]"],
    en: ["[Federation responsibility]", "[Federation responsibility]"],
  },
  achievements: {
    uz: ["[Asosiy yutuq]", "[Asosiy yutuq]"],
    ru: ["[Ключевое достижение]", "[Ключевое достижение]"],
    en: ["[Key achievement]", "[Key achievement]"],
  },
  qualifications: {
    uz: ["[Maʼlumoti / malakasi]"],
    ru: ["[Образование / квалификация]"],
    en: ["[Education / qualification]"],
  },
  gallery: [],
  links: [],
  placeholder: true,
};

/* ------------------------------------------------------ 2. Vice President */

export const vicePresident1: Leader = {
  slug: "vice-president-1",
  role: "vice-president",
  order: 2,
  name: {
    uz: "[Vitse-prezident F.I.Sh.]",
    ru: "[ФИО Вице-президента]",
    en: "[Vice President Name]",
  },
  title: {
    uz: "Vitse-prezident",
    ru: "Вице-президент",
    en: "Vice President",
  },
  subtitle: null,
  portrait: null,
  shortBio: {
    uz: "[Tahrirlanadigan matn. Birinchi vitse-prezidentning kasbiy tajribasi va sportdagi yoʻli. Federatsiyadagi masʼuliyat sohasi.]",
    ru: "[Редактируемый текст. Профессиональный опыт и спортивный путь первого вице-президента. Зона ответственности в Федерации.]",
    en: "[Editable text. The first Vice President's professional experience and sporting background. Area of responsibility within the Federation.]",
  },
  fullBio: {
    uz: [
      "[Toʻliq tarjimai hol: taʼlim, kasbiy yoʻl va sportdagi tajriba.]",
      "[Vitse-prezident sifatidagi faoliyat va masʼuliyat sohasi.]",
    ],
    ru: [
      "[Полная биография: образование, профессиональный путь и спортивный опыт.]",
      "[Работа на посту вице-президента и зона ответственности.]",
    ],
    en: [
      "[Full biography: education, professional career and sporting experience.]",
      "[Work as Vice President and area of responsibility.]",
    ],
  },
  specialization: {
    uz: "[Masʼuliyat sohasi — 1-vitse-prezident]",
    ru: "[Зона ответственности — вице-президент 1]",
    en: "[Area of responsibility — Vice President 1]",
  },
  yearsOfExperience: null,
  professionalExperience: {
    uz: ["[Lavozim, tashkilot, yillar]"],
    ru: ["[Должность, организация, годы]"],
    en: ["[Position, organisation, years]"],
  },
  sportsExperience: {
    uz: ["[Sportdagi tajriba]"],
    ru: ["[Спортивный опыт]"],
    en: ["[Sporting experience]"],
  },
  coachingExperience: null,
  nationalTeamResponsibility: null,
  judgingExperience: null,
  responsibilities: {
    uz: ["[Federatsiyadagi vakolat]"],
    ru: ["[Полномочие в Федерации]"],
    en: ["[Federation responsibility]"],
  },
  achievements: {
    uz: ["[Yutuq]"],
    ru: ["[Достижение]"],
    en: ["[Achievement]"],
  },
  qualifications: null,
  gallery: [],
  links: [],
  placeholder: true,
};

/* ------------------------------------------------------ 3. Vice President */

export const vicePresident2: Leader = {
  slug: "vice-president-2",
  role: "vice-president",
  order: 3,
  name: {
    uz: "[Vitse-prezident F.I.Sh.]",
    ru: "[ФИО Вице-президента]",
    en: "[Vice President Name]",
  },
  title: {
    uz: "Vitse-prezident",
    ru: "Вице-президент",
    en: "Vice President",
  },
  subtitle: null,
  portrait: null,
  shortBio: {
    uz: "[Tahrirlanadigan matn. Ikkinchi vitse-prezidentning tajribasi va sport bilan bogʻliq faoliyati. Federatsiyada yetakchilik qiladigan yoʻnalishi.]",
    ru: "[Редактируемый текст. Опыт второго вице-президента и его деятельность в спорте. Направление, которое он курирует в Федерации.]",
    en: "[Editable text. The second Vice President's experience and work in sport. The area of the Federation's work they oversee.]",
  },
  fullBio: {
    uz: [
      "[Toʻliq tarjimai hol: kasbiy va sport faoliyati.]",
      "[Federatsiyada nazorat qiladigan yoʻnalishi va vazifalari.]",
    ],
    ru: [
      "[Полная биография: профессиональная и спортивная деятельность.]",
      "[Курируемое направление и задачи в Федерации.]",
    ],
    en: [
      "[Full biography: professional and sporting activity.]",
      "[The area overseen within the Federation and related duties.]",
    ],
  },
  specialization: {
    uz: "[Masʼuliyat sohasi — 2-vitse-prezident]",
    ru: "[Зона ответственности — вице-президент 2]",
    en: "[Area of responsibility — Vice President 2]",
  },
  yearsOfExperience: null,
  professionalExperience: {
    uz: ["[Lavozim, tashkilot, yillar]"],
    ru: ["[Должность, организация, годы]"],
    en: ["[Position, organisation, years]"],
  },
  sportsExperience: {
    uz: ["[Sport faoliyati]"],
    ru: ["[Спортивная деятельность]"],
    en: ["[Sporting activity]"],
  },
  coachingExperience: null,
  nationalTeamResponsibility: null,
  judgingExperience: null,
  responsibilities: {
    uz: ["[Nazorat qilinadigan yoʻnalish]"],
    ru: ["[Курируемое направление]"],
    en: ["[Area overseen]"],
  },
  achievements: {
    uz: ["[Yutuq]"],
    ru: ["[Достижение]"],
    en: ["[Achievement]"],
  },
  qualifications: null,
  gallery: [],
  links: [],
  placeholder: true,
};

/* ---------------------------------------------------------- 4. Head Coach */

export const headCoach: Leader = {
  slug: "head-coach",
  role: "head-coach",
  order: 4,
  name: {
    uz: "[Bosh trener F.I.Sh.]",
    ru: "[ФИО Главного тренера]",
    en: "[Head Coach Name]",
  },
  title: {
    uz: "Bosh trener",
    ru: "Главный тренер",
    en: "Head Coach",
  },
  subtitle: null,
  portrait: null,
  shortBio: {
    uz: "[Tahrirlanadigan matn. Bosh trenerning murabbiylik yoʻli va sportchilarni tayyorlash tajribasi. Terma jamoa tayyorgarligi boʻyicha masʼuliyati.]",
    ru: "[Редактируемый текст. Тренерский путь Главного тренера и опыт подготовки спортсменов. Ответственность за подготовку сборной.]",
    en: "[Editable text. The Head Coach's coaching career and experience preparing athletes. Responsibility for national team preparation.]",
  },
  fullBio: {
    uz: [
      "[Toʻliq tarjimai hol: shaxsiy sport yoʻli va murabbiylik faoliyatining boshlanishi.]",
      "[Sportchilarni tayyorlash tajribasi va murabbiylik yondashuvi.]",
    ],
    ru: [
      "[Полная биография: собственный спортивный путь и начало тренерской работы.]",
      "[Опыт подготовки спортсменов и тренерский подход.]",
    ],
    en: [
      "[Full biography: personal sporting career and the start of coaching.]",
      "[Experience preparing athletes and coaching approach.]",
    ],
  },
  specialization: {
    uz: "[Terma jamoa tayyorgarligi]",
    ru: "[Подготовка сборной]",
    en: "[National team preparation]",
  },
  yearsOfExperience: null,
  professionalExperience: null,
  sportsExperience: {
    uz: ["[Shaxsiy sport tajribasi]"],
    ru: ["[Личный спортивный опыт]"],
    en: ["[Personal sporting experience]"],
  },
  coachingExperience: {
    uz: ["[Murabbiylik tajribasi — yillar, klublar, jamoalar]"],
    ru: ["[Тренерский опыт — годы, клубы, команды]"],
    en: ["[Coaching experience — years, clubs, teams]"],
  },
  nationalTeamResponsibility: {
    uz: ["[Terma jamoa boʻyicha masʼuliyat]"],
    ru: ["[Ответственность за сборную]"],
    en: ["[National team responsibility]"],
  },
  judgingExperience: null,
  responsibilities: null,
  achievements: {
    uz: ["[Murabbiylik yutugʻi]"],
    ru: ["[Тренерское достижение]"],
    en: ["[Coaching achievement]"],
  },
  qualifications: {
    uz: ["[Murabbiylik malakasi]"],
    ru: ["[Тренерская квалификация]"],
    en: ["[Coaching qualification]"],
  },
  gallery: [],
  links: [],
  placeholder: true,
};

/* ------------------------------------------------------ 5. Head of Judges */

export const headOfJudges: Leader = {
  slug: "head-of-judges",
  role: "head-of-judges",
  order: 5,
  name: {
    uz: "[Bosh hakam F.I.Sh.]",
    ru: "[ФИО Председателя судейской коллегии]",
    en: "[Head of Judges Name]",
  },
  title: {
    uz: "Bosh hakam",
    ru: "Председатель судейской коллегии",
    en: "Head of Judges",
  },
  subtitle: {
    uz: "Hakamlar hayʼati raisi",
    ru: "Главный судья",
    en: "Chairman of the Judges Panel",
  },
  portrait: null,
  shortBio: {
    uz: "[Tahrirlanadigan matn. Bosh hakamning hakamlik faoliyati, malakasi va musobaqalardagi tajribasi. Hakamlar hayʼati ishiga masʼuliyati.]",
    ru: "[Редактируемый текст. Судейская деятельность, квалификация и соревновательный опыт Председателя судейской коллегии. Ответственность за работу судейской коллегии.]",
    en: "[Editable text. The Head of Judges' judging career, qualifications and experience at competitions. Responsibility for the work of the judges panel.]",
  },
  fullBio: {
    uz: [
      "[Toʻliq tarjimai hol: hakamlik faoliyatining boshlanishi va malaka oshirish.]",
      "[Musobaqalardagi hakamlik tajribasi va hakamlar hayʼatini boshqarish.]",
    ],
    ru: [
      "[Полная биография: начало судейской деятельности и повышение квалификации.]",
      "[Опыт судейства на соревнованиях и руководство судейской коллегией.]",
    ],
    en: [
      "[Full biography: the start of a judging career and professional development.]",
      "[Judging experience at competitions and leadership of the judges panel.]",
    ],
  },
  specialization: {
    uz: "[Hakamlar hayʼati va hakamlik standartlari]",
    ru: "[Судейская коллегия и стандарты судейства]",
    en: "[Judges panel and judging standards]",
  },
  yearsOfExperience: null,
  professionalExperience: null,
  sportsExperience: null,
  coachingExperience: null,
  nationalTeamResponsibility: null,
  judgingExperience: {
    uz: ["[Hakamlik tajribasi — musobaqalar, yillar]"],
    ru: ["[Судейский опыт — соревнования, годы]"],
    en: ["[Judging experience — competitions, years]"],
  },
  responsibilities: {
    uz: ["[Federatsiyadagi vakolat]"],
    ru: ["[Полномочие в Федерации]"],
    en: ["[Federation responsibility]"],
  },
  achievements: null,
  qualifications: {
    uz: ["[Hakamlik toifasi / litsenziyasi]"],
    ru: ["[Судейская категория / лицензия]"],
    en: ["[Judging category / licence]"],
  },
  gallery: [],
  links: [],
  placeholder: true,
};

/** All five positions in display order. */
export const leaders: Leader[] = [president, vicePresident1, vicePresident2, headCoach, headOfJudges];
