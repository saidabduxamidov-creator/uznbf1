/**
 * Short public-record profiles for Federation officials (Oct 2026). The Admin
 * panel decides who holds which position; when a position's name matches one
 * of these people, the seed fills only fields that are still empty (or still
 * hold the first, longer version of this text), so admin edits are kept.
 *
 * Sources: Wikipedia (Khamid Nizamov, Mikhail Volinkin), uz24.uz; Forbes
 * Councils, isft.uz, IBTimes (Sardor Boisov).
 */
import type { Leader, Localized } from "./types";

const L = (en: string, uz: string, ru: string): Localized => ({ en, uz, ru });
const list = (en: string[], uz: string[], ru: string[]): Localized<string[]> => ({ en, uz, ru });

export type LeaderProfile = Partial<
  Pick<Leader, "shortBio" | "fullBio" | "specialization" | "yearsOfExperience" | "achievements">
>;

export const leaderProfiles: Array<{
  key: string;
  match: RegExp;
  profile: LeaderProfile;
  /** Digests of the first (longer) seeded values, replaced while unedited. */
  previous: Record<string, string>;
}> = [
  {
    key: "nizamov",
    match: /niz[ao]mov|низамов/i,
    profile: {
      shortBio: L(
        "Professional bodybuilder, Master of Sports of Uzbekistan and president of the Bukhara Region Bodybuilding Federation since 2016.",
        "Professional bodibilder, Oʻzbekiston sport ustasi, 2016-yildan Buxoro viloyati bodibilding federatsiyasi prezidenti.",
        "Профессиональный бодибилдер, мастер спорта Узбекистана, с 2016 года — президент Федерации бодибилдинга Бухарской области.",
      ),
      fullBio: list(
        ["Born in 1987 in Gijduvan, Bukhara Region. Two-time winner of the Uzbekistan Open Championship, champion of Central Asia and a participant of the 2014 WBPF World Championship. Also known as a film actor."],
        ["1987-yilda Buxoro viloyati Gʻijduvon tumanida tugʻilgan. Ikki karra Oʻzbekiston ochiq chempionati gʻolibi, Markaziy Osiyo chempioni, 2014-yilgi WBPF jahon chempionati ishtirokchisi. Kino aktyori sifatida ham tanilgan."],
        ["Родился в 1987 году в Гиждуване Бухарской области. Двукратный победитель открытого чемпионата Узбекистана, чемпион Центральной Азии, участник чемпионата мира WBPF 2014 года. Известен также как киноактёр."],
      ),
      yearsOfExperience: "15+",
      achievements: list(
        ["Master of Sports of Uzbekistan", "Uzbekistan Open Championship — 1st place (2011, 2014)", "Champion of Central Asia"],
        ["Oʻzbekiston sport ustasi", "Oʻzbekiston ochiq chempionati — 1-oʻrin (2011, 2014)", "Markaziy Osiyo chempioni"],
        ["Мастер спорта Узбекистана", "Открытый чемпионат Узбекистана — 1 место (2011, 2014)", "Чемпион Центральной Азии"],
      ),
    },
    previous: {
      shortBio: "601dc595fd24a819",
      fullBio: "5468f7bb16a18d57",
      yearsOfExperience: "bcbd63dbc490c850",
      professionalExperience: "f69dda7cd45f41f7",
      sportsExperience: "928a29a8f3805354",
      achievements: "7575161c537167b9",
      qualifications: "79ae9caba855ddf0",
    },
  },
  {
    key: "volinkin",
    match: /volinkin|волинкин/i,
    profile: {
      shortBio: L(
        "IFBB Pro bodybuilder and Head Coach of the national team. Asian champion and overall winner of the 2018 Arnold Amateur.",
        "IFBB Pro bodibilder, terma jamoa bosh treneri. Osiyo chempioni, 2018-yilgi Arnold Amateur mutlaq gʻolibi.",
        "Профессиональный бодибилдер IFBB Pro, главный тренер сборной. Чемпион Азии, абсолютный победитель Arnold Amateur 2018.",
      ),
      fullBio: list(
        ["Born in 1994 and raised in Tashkent. Champion of Uzbekistan (2012, 2013) and Asia (2013), overall winner of the 2018 Arnold Amateur; competes as an IFBB professional since 2019."],
        ["1994-yilda tugʻilgan, Toshkentda voyaga yetgan. Oʻzbekiston (2012, 2013) va Osiyo (2013) chempioni, 2018-yilgi Arnold Amateur mutlaq gʻolibi; 2019-yildan IFBB professionali sifatida chiqadi."],
        ["Родился в 1994 году, вырос в Ташкенте. Чемпион Узбекистана (2012, 2013) и Азии (2013), абсолютный победитель Arnold Amateur 2018; с 2019 года выступает как профессионал IFBB."],
      ),
      specialization: L("National team preparation", "Terma jamoa tayyorgarligi", "Подготовка сборной"),
      yearsOfExperience: "10+",
      achievements: list(
        ["IFBB Pro", "Arnold Amateur 2018 — overall winner", "Asian champion (2013)"],
        ["IFBB Pro", "Arnold Amateur 2018 — mutlaq gʻolib", "Osiyo chempioni (2013)"],
        ["IFBB Pro", "Arnold Amateur 2018 — абсолютный победитель", "Чемпион Азии (2013)"],
      ),
    },
    previous: {
      shortBio: "ba401c827163ba0e",
      fullBio: "4a8ef6cac96bdef0",
      specialization: "9110db8e92f52d61",
      yearsOfExperience: "2b6ac95f4fb32689",
      sportsExperience: "3bb9418f57d3c2da",
      achievements: "4520c1577a79f713",
      nationalTeamResponsibility: "ec606a8b89d29894",
    },
  },
  {
    key: "boisov",
    match: /boisov|boysov|боисов|бойсов/i,
    profile: {
      shortBio: L(
        "Entrepreneur, co-founder and CEO of Dodson AI, member of the Forbes Business Council.",
        "Tadbirkor, Dodson AI hammuassisi va bosh direktori, Forbes Business Council aʼzosi.",
        "Предприниматель, сооснователь и генеральный директор Dodson AI, член Forbes Business Council.",
      ),
      fullBio: list(
        ["Graduate of Westminster International University in Tashkent. Has served as Deputy Rector for International Relations at the ISFT Institute."],
        ["Toshkentdagi Westminster xalqaro universiteti bitiruvchisi. ISFT institutida xalqaro aloqalar boʻyicha prorektor lavozimida ishlagan."],
        ["Выпускник Международного Вестминстерского университета в Ташкенте. Работал проректором по международным связям института ISFT."],
      ),
    },
    previous: {
      shortBio: "19cec76090990931",
      fullBio: "b04dde12ded0e14a",
      professionalExperience: "824e80bf670ac36f",
      qualifications: "aff46ef97efbb509",
    },
  },
];
