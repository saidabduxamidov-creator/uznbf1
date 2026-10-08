/**
 * Public-record profiles for Federation officials (Oct 2026). The Admin panel
 * decides who holds which position; when a position's name matches one of
 * these people, the seed fills only the fields that are still empty, so
 * nothing entered in the admin is overwritten.
 *
 * Sources: Wikipedia (Khamid Nizamov, Mikhail Volinkin), uz24.uz, IMDb; for
 * Sardor Boisov: Forbes Councils, isft.uz, IBTimes (kept brief: business, not sport).
 */
import type { Leader, Localized } from "./types";

const L = (en: string, uz: string, ru: string): Localized => ({ en, uz, ru });
const list = (en: string[], uz: string[], ru: string[]): Localized<string[]> => ({ en, uz, ru });

export type LeaderProfile = Partial<
  Pick<
    Leader,
    | "shortBio"
    | "fullBio"
    | "specialization"
    | "yearsOfExperience"
    | "professionalExperience"
    | "sportsExperience"
    | "nationalTeamResponsibility"
    | "achievements"
    | "qualifications"
  >
>;

export const leaderProfiles: Array<{ key: string; match: RegExp; profile: LeaderProfile }> = [
  {
    key: "nizamov",
    match: /niz[ao]mov|низамов/i,
    profile: {
      shortBio: L(
        "Khamid Nizamov is a professional bodybuilder, Master of Sports of Uzbekistan in bodybuilding and a film actor. A two-time winner of the Uzbekistan Open Championship and a Central Asian champion, he has headed the Bukhara Region Bodybuilding Federation since its founding in 2016.",
        "Hamid Nizomov — professional bodibilder, Oʻzbekiston bodibilding boʻyicha sport ustasi va kino aktyori. Ikki karra Oʻzbekiston ochiq chempionati gʻolibi va Markaziy Osiyo chempioni, 2016-yilda tashkil etilganidan beri Buxoro viloyati bodibilding federatsiyasiga rahbarlik qiladi.",
        "Хамид Низамов — профессиональный бодибилдер, мастер спорта Узбекистана по бодибилдингу и киноактёр. Двукратный победитель открытого чемпионата Узбекистана и чемпион Центральной Азии, с момента основания в 2016 году возглавляет Федерацию бодибилдинга Бухарской области.",
      ),
      fullBio: list(
        [
          "Khamid Nizamov was born on 15 August 1987 in Gijduvan, Bukhara Region. He began his bodybuilding career in 2010 and made his debut at the Uzbekistan Open Championship in December 2011, which he won. In 2013 he graduated from the Tashkent State University of Economics.",
          "He placed fifth at the 2012 IFBB Asian Championship, represented Uzbekistan at the 2014 WBPF World Championship in men’s athletic physique, won the Uzbekistan Open Championship for a second time in 2014, and has also won the Central Asian Championship and the Championship of Kazakhstan.",
          "In 2016 the Bukhara Region Bodybuilding Federation was founded under his leadership, and he has served as its president since. He is also known as a film actor, with roles in “Snayper” (2019), “Ishq oʻyinlari” (2020) and the series “Yur muhabbat” (2022–2023).",
        ],
        [
          "Hamid Nizomov 1987-yil 15-avgustda Buxoro viloyatining Gʻijduvon tumanida tugʻilgan. Bodibilding bilan 2010-yildan shugʻullanadi va 2011-yil dekabrida Oʻzbekiston ochiq chempionatida ilk bor chiqib, gʻolib boʻlgan. 2013-yilda Toshkent davlat iqtisodiyot universitetini tamomlagan.",
          "2012-yilda IFBB Osiyo chempionatida beshinchi oʻrinni egallagan, 2014-yilda WBPF jahon chempionatida erkaklar atletik fizik toifasida Oʻzbekiston sharafini himoya qilgan, shu yili Oʻzbekiston ochiq chempionatida ikkinchi marta gʻolib boʻlgan. Shuningdek, Markaziy Osiyo va Qozogʻiston chempionatlarida gʻolib chiqqan.",
          "2016-yilda uning rahbarligida Buxoro viloyati bodibilding federatsiyasi tashkil etilgan va u shu paytdan beri federatsiya prezidenti. U kino aktyori sifatida ham tanilgan: «Snayper» (2019), «Ishq oʻyinlari» (2020) filmlari va «Yur muhabbat» (2022–2023) serialida rol ijro etgan.",
        ],
        [
          "Хамид Низамов родился 15 августа 1987 года в Гиждуване Бухарской области. Занимается бодибилдингом с 2010 года; в декабре 2011 года дебютировал на открытом чемпионате Узбекистана и выиграл его. В 2013 году окончил Ташкентский государственный экономический университет.",
          "Занял пятое место на чемпионате Азии IFBB 2012 года, выступал за Узбекистан на чемпионате мира WBPF 2014 года в категории «атлетик-физик», в 2014 году во второй раз выиграл открытый чемпионат Узбекистана. Также побеждал на чемпионатах Центральной Азии и Казахстана.",
          "В 2016 году под его руководством была создана Федерация бодибилдинга Бухарской области, которую он возглавляет до сих пор. Известен и как киноактёр: роли в фильмах «Snayper» (2019), «Ishq oʻyinlari» (2020) и сериале «Yur muhabbat» (2022–2023).",
        ],
      ),
      yearsOfExperience: "15+",
      professionalExperience: list(
        ["President of the Bukhara Region Bodybuilding Federation (since 2016)", "Film actor: “Snayper” (2019), “Ishq oʻyinlari” (2020), “Yur muhabbat” (2022–2023)"],
        ["Buxoro viloyati bodibilding federatsiyasi prezidenti (2016-yildan)", "Kino aktyori: «Snayper» (2019), «Ishq oʻyinlari» (2020), «Yur muhabbat» (2022–2023)"],
        ["Президент Федерации бодибилдинга Бухарской области (с 2016 года)", "Киноактёр: «Snayper» (2019), «Ishq oʻyinlari» (2020), «Yur muhabbat» (2022–2023)"],
      ),
      sportsExperience: list(
        [
          "2011 — Uzbekistan Open Championship, 1st place",
          "2012 — IFBB Asian Championship, 5th place",
          "2014 — WBPF World Championship, men’s athletic physique, 14th place",
          "2014 — Uzbekistan Open Championship, 1st place",
          "Central Asian Championship — 1st place",
          "Championship of Kazakhstan — 1st place",
        ],
        [
          "2011 — Oʻzbekiston ochiq chempionati, 1-oʻrin",
          "2012 — IFBB Osiyo chempionati, 5-oʻrin",
          "2014 — WBPF jahon chempionati, erkaklar atletik fizik, 14-oʻrin",
          "2014 — Oʻzbekiston ochiq chempionati, 1-oʻrin",
          "Markaziy Osiyo chempionati — 1-oʻrin",
          "Qozogʻiston chempionati — 1-oʻrin",
        ],
        [
          "2011 — Открытый чемпионат Узбекистана, 1 место",
          "2012 — Чемпионат Азии IFBB, 5 место",
          "2014 — Чемпионат мира WBPF, атлетик-физик, 14 место",
          "2014 — Открытый чемпионат Узбекистана, 1 место",
          "Чемпионат Центральной Азии — 1 место",
          "Чемпионат Казахстана — 1 место",
        ],
      ),
      achievements: list(
        ["Master of Sports of Uzbekistan in bodybuilding", "Two-time winner of the Uzbekistan Open Championship", "Champion of Central Asia", "Founder and president of the Bukhara Region Bodybuilding Federation"],
        ["Oʻzbekiston bodibilding boʻyicha sport ustasi", "Ikki karra Oʻzbekiston ochiq chempionati gʻolibi", "Markaziy Osiyo chempioni", "Buxoro viloyati bodibilding federatsiyasi asoschisi va prezidenti"],
        ["Мастер спорта Узбекистана по бодибилдингу", "Двукратный победитель открытого чемпионата Узбекистана", "Чемпион Центральной Азии", "Основатель и президент Федерации бодибилдинга Бухарской области"],
      ),
      qualifications: list(
        ["Master of Sports of Uzbekistan (bodybuilding)", "Tashkent State University of Economics, 2013"],
        ["Oʻzbekiston sport ustasi (bodibilding)", "Toshkent davlat iqtisodiyot universiteti, 2013"],
        ["Мастер спорта Узбекистана (бодибилдинг)", "Ташкентский государственный экономический университет, 2013"],
      ),
    },
  },
  {
    key: "volinkin",
    match: /volinkin|волинкин/i,
    profile: {
      shortBio: L(
        "Mikhail Volinkin is an IFBB Pro bodybuilder from Tashkent and the Federation’s Head Coach. A two-time champion of Uzbekistan, Asian champion and overall winner of the 2018 Arnold Amateur, he brings international competition experience to the national team.",
        "Mixail Volinkin — toshkentlik IFBB Pro bodibilder va Federatsiyaning bosh treneri. Ikki karra Oʻzbekiston chempioni, Osiyo chempioni va 2018-yilgi Arnold Amateur mutlaq gʻolibi sifatida terma jamoaga xalqaro musobaqalar tajribasini olib keladi.",
        "Михаил Волинкин — профессиональный бодибилдер IFBB Pro из Ташкента и главный тренер Федерации. Двукратный чемпион Узбекистана, чемпион Азии и абсолютный победитель Arnold Amateur 2018 года, он передаёт сборной опыт международных соревнований.",
      ),
      fullBio: list(
        [
          "Mikhail Volinkin was born on 1 February 1994 in Novgorod, Russia, and moved to Tashkent with his family at the age of four.",
          "He became national champion of Uzbekistan in 2012 and 2013, won his first international title at the 2013 Asian Championships in Almaty and took first place among juniors (+70 kg) at the 6th WBPF World Championship in Mumbai.",
          "In 2018 he won the overall men’s bodybuilding title at the Arnold Amateur and went on to compete as an IFBB professional, making his pro debut at the 2019 Arnold Classic. As the Federation’s Head Coach he leads the preparation of the national team.",
        ],
        [
          "Mixail Volinkin 1994-yil 1-fevralda Rossiyaning Novgorod shahrida tugʻilgan va toʻrt yoshida oilasi bilan Toshkentga koʻchib kelgan.",
          "U 2012 va 2013-yillarda Oʻzbekiston chempioni boʻldi, ilk xalqaro unvonini 2013-yilda Olmaotadagi Osiyo chempionatida qoʻlga kiritdi va Mumbaydagi 6-WBPF jahon chempionatida yoshlar oʻrtasida (+70 kg) birinchi oʻrinni egalladi.",
          "2018-yilda Arnold Amateur musobaqasida erkaklar bodibildingi boʻyicha mutlaq gʻolib boʻldi va IFBB professionali sifatida chiqishni boshladi: professional debyuti 2019-yilgi Arnold Classic’da boʻlib oʻtdi. Federatsiyaning bosh treneri sifatida terma jamoa tayyorgarligiga rahbarlik qiladi.",
        ],
        [
          "Михаил Волинкин родился 1 февраля 1994 года в Новгороде (Россия) и в четыре года вместе с семьёй переехал в Ташкент.",
          "Он стал чемпионом Узбекистана в 2012 и 2013 годах, завоевал первый международный титул на чемпионате Азии 2013 года в Алма-Ате и занял первое место среди юниоров (+70 кг) на 6-м чемпионате мира WBPF в Мумбаи.",
          "В 2018 году выиграл абсолютное первенство в мужском бодибилдинге на Arnold Amateur и стал выступать как профессионал IFBB, дебютировав на Arnold Classic 2019 года. Как главный тренер Федерации руководит подготовкой сборной.",
        ],
      ),
      specialization: L("National team preparation", "Terma jamoa tayyorgarligi", "Подготовка сборной"),
      yearsOfExperience: "10+",
      sportsExperience: list(
        [
          "2012 — Uzbekistan Championship, 1st place",
          "2013 — Uzbekistan Championship, 1st place",
          "2013 — Asian Championship, Almaty, 1st place",
          "6th WBPF World Championship, Mumbai — juniors +70 kg, 1st place",
          "2018 — Arnold Amateur (NPC), overall winner",
          "2019 — Arnold Classic, IFBB Pro debut",
        ],
        [
          "2012 — Oʻzbekiston chempionati, 1-oʻrin",
          "2013 — Oʻzbekiston chempionati, 1-oʻrin",
          "2013 — Osiyo chempionati, Olmaota, 1-oʻrin",
          "6-WBPF jahon chempionati, Mumbay — yoshlar +70 kg, 1-oʻrin",
          "2018 — Arnold Amateur (NPC), mutlaq gʻolib",
          "2019 — Arnold Classic, IFBB Pro debyuti",
        ],
        [
          "2012 — Чемпионат Узбекистана, 1 место",
          "2013 — Чемпионат Узбекистана, 1 место",
          "2013 — Чемпионат Азии, Алма-Ата, 1 место",
          "6-й чемпионат мира WBPF, Мумбаи — юниоры +70 кг, 1 место",
          "2018 — Arnold Amateur (NPC), абсолютный победитель",
          "2019 — Arnold Classic, дебют в IFBB Pro",
        ],
      ),
      achievements: list(
        ["IFBB Pro", "Overall winner of the 2018 Arnold Amateur", "Asian champion (2013)", "Two-time champion of Uzbekistan (2012, 2013)"],
        ["IFBB Pro", "2018-yilgi Arnold Amateur mutlaq gʻolibi", "Osiyo chempioni (2013)", "Ikki karra Oʻzbekiston chempioni (2012, 2013)"],
        ["IFBB Pro", "Абсолютный победитель Arnold Amateur 2018", "Чемпион Азии (2013)", "Двукратный чемпион Узбекистана (2012, 2013)"],
      ),
      nationalTeamResponsibility: list(
        ["Preparing national team athletes for international competitions", "Sharing competition experience with athletes and coaches across the regions"],
        ["Terma jamoa sportchilarini xalqaro musobaqalarga tayyorlash", "Musobaqa tajribasini hududlardagi sportchi va murabbiylar bilan boʻlishish"],
        ["Подготовка спортсменов сборной к международным соревнованиям", "Передача соревновательного опыта спортсменам и тренерам в регионах"],
      ),
    },
  },
  {
    key: "boisov",
    match: /boisov|boysov|боисов|бойсов/i,
    profile: {
      shortBio: L(
        "Sardor Boisov is an entrepreneur and education manager: co-founder and CEO of the technology company Dodson AI and a member of the Forbes Business Council. He brings management and international partnership experience to the Federation.",
        "Sardor Boisov — tadbirkor va taʼlim sohasi rahbari: Dodson AI texnologiya kompaniyasining hammuassisi va bosh direktori, Forbes Business Council aʼzosi. Federatsiyaga boshqaruv va xalqaro hamkorlik tajribasini olib keladi.",
        "Сардор Боисов — предприниматель и руководитель в сфере образования: сооснователь и генеральный директор технологической компании Dodson AI, член Forbes Business Council. Привносит в работу Федерации опыт управления и международного партнёрства.",
      ),
      fullBio: list(
        [
          "Sardor Boisov is a graduate of Westminster International University in Tashkent. He is the co-founder and CEO of Dodson AI, a digital transformation and software development company, and a member of the Forbes Business Council.",
          "At the ISFT Institute in Tashkent he has served as Deputy Rector for International Relations and Public Communications and led the launch of the institute’s learning management system, built together with Dodson AI.",
        ],
        [
          "Sardor Boisov Toshkentdagi Westminster xalqaro universiteti bitiruvchisi. U raqamli transformatsiya va dasturiy taʼminot ishlab chiqish bilan shugʻullanuvchi Dodson AI kompaniyasining hammuassisi va bosh direktori, Forbes Business Council aʼzosi.",
          "Toshkentdagi ISFT institutida xalqaro aloqalar va jamoatchilik bilan ishlash boʻyicha prorektor lavozimida ishlagan va institutning Dodson AI bilan birga yaratilgan elektron taʼlim platformasini ishga tushirishga rahbarlik qilgan.",
        ],
        [
          "Сардор Боисов — выпускник Международного Вестминстерского университета в Ташкенте. Сооснователь и генеральный директор Dodson AI — компании в сфере цифровой трансформации и разработки программного обеспечения, член Forbes Business Council.",
          "В институте ISFT в Ташкенте занимал должность проректора по международным связям и связям с общественностью и руководил запуском платформы дистанционного обучения института, созданной совместно с Dodson AI.",
        ],
      ),
      professionalExperience: list(
        ["Co-founder and CEO, Dodson AI", "Deputy Rector for International Relations and Public Communications, ISFT Institute", "Member of the Forbes Business Council"],
        ["Dodson AI hammuassisi va bosh direktori", "ISFT instituti — xalqaro aloqalar va jamoatchilik bilan ishlash boʻyicha prorektor", "Forbes Business Council aʼzosi"],
        ["Сооснователь и генеральный директор Dodson AI", "Проректор по международным связям и связям с общественностью, институт ISFT", "Член Forbes Business Council"],
      ),
      qualifications: list(
        ["Westminster International University in Tashkent"],
        ["Toshkentdagi Westminster xalqaro universiteti"],
        ["Международный Вестминстерский университет в Ташкенте"],
      ),
    },
  },
];
