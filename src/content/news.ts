/**
 * Articles added once on first start (Admin → Yangiliklar manages them
 * afterwards; a settings marker keeps deleted ones from coming back).
 * Bodies are written in a compact form and converted to the rich-text format
 * the Admin editor uses.
 */
import type { RichDoc, RichNode } from "@/lib/rich-text";
import type { Localized, MediaAsset, NewsArticle } from "./types";

type Inline = string | { text: string; href: string };
type Block = string | { h: string } | { ul: string[] } | { p: Inline[] };

const text = (t: Inline): RichNode =>
  typeof t === "string" ? { type: "text", text: t } : { type: "text", text: t.text, marks: [{ type: "link", attrs: { href: t.href } }] };

function doc(blocks: Block[]): RichDoc {
  return {
    type: "doc",
    content: blocks.map((b): RichNode => {
      if (typeof b === "string") return { type: "paragraph", content: [text(b)] };
      if ("h" in b) return { type: "heading", attrs: { level: 2 }, content: [text(b.h)] };
      if ("ul" in b)
        return { type: "bulletList", content: b.ul.map((li) => ({ type: "listItem", content: [{ type: "paragraph", content: [text(li)] }] })) };
      return { type: "paragraph", content: b.p.map(text) };
    }),
  };
}

const body = (b: Record<keyof Localized, Block[]>) => ({ en: doc(b.en), uz: doc(b.uz), ru: doc(b.ru) });

const WADA_LIST = "https://www.wada-ama.org/en/prohibited-list";

/**
 * Cover images (public/media/news, 1920×1080) designed for the articles in the
 * site's style; key content sits in the middle so the wide crops keep it.
 */
const coverAlt: Record<string, Localized> = {
  "inba-season-finale-2026": {
    en: "A natural bodybuilder training with weights",
    uz: "Natural bodibilder ogʻirlik bilan mashq qilmoqda",
    ru: "Натуральный бодибилдер тренируется с отягощениями",
  },
  "uznbf-website-launch": {
    en: "The UZNBF homepage at uznbf.com in a browser window",
    uz: "Brauzer oynasida uznbf.com — UZNBF bosh sahifasi",
    ru: "Главная страница UZNBF на uznbf.com в окне браузера",
  },
  "what-is-natural-bodybuilding": {
    en: "UZNBF emblem with the words “Natural bodybuilding”",
    uz: "UZNBF gerbi va «Natural bodybuilding» yozuvi",
    ru: "Эмблема UZNBF и надпись «Natural bodybuilding»",
  },
  "how-natural-athletes-are-tested": {
    en: "Test tube and the words WADA, urine test, polygraph, prohibited list",
    uz: "Probirka va WADA, siydik tahlili, poligraf, taqiqlangan roʻyxat yozuvlari",
    ru: "Пробирка и надписи WADA, анализ мочи, полиграф, запрещённый список",
  },
  "preparing-for-your-first-competition": {
    en: "Key numbers: 16–24 weeks of prep, 0.5–1% body weight per week, 2.3–3.1 g protein per kg of lean mass",
    uz: "Asosiy raqamlar: 16–24 hafta tayyorgarlik, haftasiga tana vaznining 0,5–1%, yogʻsiz massa kg iga 2,3–3,1 g oqsil",
    ru: "Ключевые цифры: 16–24 недели подготовки, 0,5–1% массы тела в неделю, 2,3–3,1 г белка на кг безжировой массы",
  },
  "wnbf-world-championships-calgary-2026": {
    en: "WNBF Worlds 37 — Calgary, Canada, 20–21 November 2026: 400+ athletes from 65+ countries",
    uz: "WNBF Worlds 37 — Kalgari, Kanada, 2026-yil 20–21-noyabr: 65 dan ortiq mamlakatdan 400+ sportchi",
    ru: "WNBF Worlds 37 — Калгари, Канада, 20–21 ноября 2026 года: более 400 спортсменов из 65+ стран",
  },
  "wnbf-new-countries-2026": {
    en: "World map with Tunisia, Morocco, Paraguay and Myanmar highlighted",
    uz: "Tunis, Marokash, Paragvay va Myanma belgilangan dunyo xaritasi",
    ru: "Карта мира с отмеченными Тунисом, Марокко, Парагваем и Мьянмой",
  },
  "natural-pro-shows-2026": {
    en: "Natural Pro, 2026 season: drug-free periods from 3 years to 12 hours",
    uz: "Natural Pro, 2026-yil mavsumi: dopingsiz davr 3 yildan 12 soatgacha",
    ru: "Natural Pro, сезон 2026: период без допинга от 3 лет до 12 часов",
  },
  "study-seven-month-contest-prep": {
    en: "Chart: fat mass 17.9 → 13.1 → 4.2 kg and lean mass 69.9 → 68.2 → 66.7 kg over 31 weeks of preparation",
    uz: "Diagramma: 31 haftalik tayyorgarlikda yogʻ massasi 17,9 → 13,1 → 4,2 kg, yogʻsiz massa 69,9 → 68,2 → 66,7 kg",
    ru: "Диаграмма: за 31 неделю подготовки жировая масса 17,9 → 13,1 → 4,2 кг, безжировая 69,9 → 68,2 → 66,7 кг",
  },
};

export const newsCover = (slug: string): MediaAsset | null =>
  coverAlt[slug] ? { src: `/media/news/${slug}.webp`, alt: coverAlt[slug], width: 1920, height: 1080 } : null;

/** Slugs that have a designed cover (used to add covers to existing articles once). */
export const newsCoverSlugs = Object.keys(coverAlt);

type DefaultArticle = Omit<NewsArticle, "placeholder">;

export const defaultNews: DefaultArticle[] = [
  {
    slug: "uznbf-website-launch",
    category: "federation",
    date: "2026-10-07",
    image: newsCover("uznbf-website-launch"),
    title: {
      en: "UZNBF launches its official website — membership applications are open",
      uz: "UZNBF rasmiy veb-saytini ishga tushirdi — aʼzolikka arizalar qabul qilinmoqda",
      ru: "UZNBF запустила официальный сайт — открыт приём заявок на членство",
    },
    excerpt: {
      en: "Athletes, coaches, judges and clubs can now learn about the federation and apply for membership online at uznbf.com.",
      uz: "Sportchilar, murabbiylar, hakamlar va klublar endi federatsiya bilan tanishishi va uznbf.com orqali onlayn aʼzolikka ariza topshirishi mumkin.",
      ru: "Спортсмены, тренеры, судьи и клубы теперь могут узнать о федерации и подать заявку на членство онлайн на uznbf.com.",
    },
    body: body({
      en: [
        "The Uzbekistan Natural Bodybuilding Federation (UZNBF), founded in 2025, now has its official website: uznbf.com. Everything about the federation is gathered in one place — in English, Uzbek and Russian.",
        { h: "What you will find on the site" },
        {
          ul: [
            "Information about the federation, its principles and its leadership",
            "Upcoming competitions and the competition structure, from regional events to the international stage",
            "Athlete profiles and the federation’s work across the regions of Uzbekistan",
            "Official documents and news",
          ],
        },
        { h: "Apply online" },
        "Athletes, coaches, judges and clubs can submit a membership application directly on the website. The federation reviews every application and gets in touch with the applicant.",
        "Follow this page for federation news, competition announcements and updates from the regions.",
      ],
      uz: [
        "2025-yilda tashkil etilgan Oʻzbekiston tabiiy bodibilding federatsiyasi (UZNBF) endi oʻzining rasmiy veb-saytiga ega: uznbf.com. Saytda federatsiyaga oid barcha maʼlumotlar bir joyda — ingliz, oʻzbek va rus tillarida jamlangan.",
        { h: "Saytda nimalar bor" },
        {
          ul: [
            "Federatsiya, uning tamoyillari va rahbariyati haqida maʼlumot",
            "Navbatdagi musobaqalar hamda hududiy bosqichdan xalqaro sahnagacha boʻlgan musobaqalar tizimi",
            "Sportchilar profillari va federatsiyaning Oʻzbekiston hududlaridagi faoliyati",
            "Rasmiy hujjatlar va yangiliklar",
          ],
        },
        { h: "Onlayn ariza" },
        "Sportchilar, murabbiylar, hakamlar va klublar aʼzolikka arizani bevosita sayt orqali topshirishlari mumkin. Federatsiya har bir arizani koʻrib chiqadi va ariza beruvchi bilan bogʻlanadi.",
        "Federatsiya yangiliklari, musobaqalar eʼlonlari va hududlardagi voqealarni shu sahifada kuzatib boring.",
      ],
      ru: [
        "Федерация натурального бодибилдинга Узбекистана (UZNBF), основанная в 2025 году, запустила официальный сайт — uznbf.com. Вся информация о федерации теперь собрана в одном месте на английском, узбекском и русском языках.",
        { h: "Что есть на сайте" },
        {
          ul: [
            "Информация о федерации, её принципах и руководстве",
            "Ближайшие соревнования и система соревнований — от региональных стартов до международной арены",
            "Профили спортсменов и работа федерации в регионах Узбекистана",
            "Официальные документы и новости",
          ],
        },
        { h: "Заявка онлайн" },
        "Спортсмены, тренеры, судьи и клубы могут подать заявку на членство прямо на сайте. Федерация рассматривает каждую заявку и связывается с заявителем.",
        "Следите на этой странице за новостями федерации, анонсами соревнований и событиями в регионах.",
      ],
    }),
  },
  {
    slug: "what-is-natural-bodybuilding",
    category: "federation",
    date: "2026-10-06",
    image: newsCover("what-is-natural-bodybuilding"),
    title: {
      en: "What is natural bodybuilding?",
      uz: "Tabiiy bodibilding nima?",
      ru: "Что такое натуральный бодибилдинг?",
    },
    excerpt: {
      en: "Natural bodybuilding is bodybuilding without performance-enhancing drugs. Here is what that means — and why it matters.",
      uz: "Tabiiy bodibilding — samaradorlikni oshiruvchi preparatlarsiz bodibilding. Bu nimani anglatadi va nega muhim?",
      ru: "Натуральный бодибилдинг — это бодибилдинг без допинга. Рассказываем, что это значит и почему это важно.",
    },
    body: body({
      en: [
        "Natural bodybuilding is a form of bodybuilding in which athletes build and present their physique without anabolic steroids, hormones or other performance-enhancing drugs. Everything you see on stage is the result of years of training, nutrition, recovery and discipline.",
        { h: "Clean sport, fair competition" },
        "In natural bodybuilding every competitor plays by the same rules. Natural federations around the world check that athletes are drug-free through anti-doping testing, so results reflect hard work, not chemistry.",
        { h: "Health first" },
        "Performance-enhancing drugs carry serious health risks. Natural bodybuilding shows that an impressive, athletic physique can be built in a way that supports long-term health — a positive example for young people and for anyone who trains.",
        { h: "Who it is for" },
        "Natural bodybuilding is open to men and women of all ages and levels — from first-time competitors to experienced athletes. Many federations run separate categories by experience, age and body type, so everyone competes on a level field.",
        "UZNBF was founded to develop natural bodybuilding in Uzbekistan on exactly these principles: clean sport, fair judging and a healthy lifestyle.",
      ],
      uz: [
        "Tabiiy bodibilding — sportchilar oʻz qomatini anabolik steroidlar, gormonlar va boshqa samaradorlikni oshiruvchi preparatlarsiz shakllantiradigan va namoyish etadigan bodibilding turi. Sahnada koʻrgan har bir natija — yillar davomidagi mashgʻulot, toʻgʻri ovqatlanish, tiklanish va intizom mahsuli.",
        { h: "Toza sport, halol raqobat" },
        "Tabiiy bodibildingda barcha ishtirokchilar bir xil qoidalar asosida bellashadi. Dunyodagi tabiiy federatsiyalar sportchilarning dopingsiz ekanini antidoping nazorati orqali tekshiradi — shu sababli natijalar kimyoga emas, mehnatga asoslanadi.",
        { h: "Avvalo salomatlik" },
        "Samaradorlikni oshiruvchi preparatlar salomatlik uchun jiddiy xavf tugʻdiradi. Tabiiy bodibilding chiroyli va sportcha qomatni uzoq muddatli salomatlikka zarar yetkazmasdan shakllantirish mumkinligini koʻrsatadi. Bu yoshlar va sport bilan shugʻullanuvchi har bir inson uchun ijobiy namuna.",
        { h: "Kim uchun" },
        "Tabiiy bodibilding turli yoshdagi va turli darajadagi erkaklar va ayollar uchun ochiq — ilk bor sahnaga chiqayotganlardan tortib tajribali sportchilargacha. Koʻplab federatsiyalarda tajriba, yosh va qomat turiga koʻra alohida toifalar mavjud, shuning uchun har kim teng sharoitda bellashadi.",
        "UZNBF aynan shu tamoyillar — toza sport, adolatli hakamlik va sogʻlom turmush tarzi asosida Oʻzbekistonda tabiiy bodibildingni rivojlantirish uchun tashkil etilgan.",
      ],
      ru: [
        "Натуральный бодибилдинг — это направление бодибилдинга, в котором спортсмены строят и демонстрируют своё тело без анаболических стероидов, гормонов и других допинговых препаратов. Всё, что вы видите на сцене, — результат многолетних тренировок, правильного питания, восстановления и дисциплины.",
        { h: "Чистый спорт, честная борьба" },
        "В натуральном бодибилдинге все участники соревнуются по одним правилам. Натуральные федерации по всему миру проверяют спортсменов с помощью допинг-контроля, поэтому результат отражает труд, а не химию.",
        { h: "Здоровье прежде всего" },
        "Допинговые препараты несут серьёзные риски для здоровья. Натуральный бодибилдинг доказывает, что впечатляющую атлетичную форму можно построить без вреда для здоровья в долгосрочной перспективе. Это положительный пример для молодёжи и для всех, кто тренируется.",
        { h: "Для кого" },
        "Натуральный бодибилдинг открыт для мужчин и женщин разного возраста и уровня — от новичков до опытных спортсменов. Во многих федерациях есть отдельные категории по опыту, возрасту и типу телосложения, поэтому каждый соревнуется в равных условиях.",
        "UZNBF создана, чтобы развивать натуральный бодибилдинг в Узбекистане именно на этих принципах: чистый спорт, справедливое судейство и здоровый образ жизни.",
      ],
    }),
  },
  {
    slug: "how-natural-athletes-are-tested",
    category: "competitions",
    date: "2026-10-04",
    image: newsCover("how-natural-athletes-are-tested"),
    title: {
      en: "How natural athletes are tested",
      uz: "Tabiiy sportchilar qanday tekshiriladi",
      ru: "Как проверяют натуральных спортсменов",
    },
    excerpt: {
      en: "Drug testing is what makes natural bodybuilding natural. A short guide to how it usually works.",
      uz: "Antidoping nazorati tabiiy bodibildingni haqiqatan ham tabiiy qiladi. U odatda qanday oʻtkazilishi haqida qisqacha.",
      ru: "Именно допинг-контроль делает натуральный бодибилдинг натуральным. Коротко о том, как он обычно проходит.",
    },
    body: body({
      en: [
        "A natural competition is only as credible as its testing. That is why natural bodybuilding federations check athletes for prohibited substances before and during competitions.",
        { h: "What is prohibited" },
        {
          p: [
            "Many natural federations base their rules on the ",
            { text: "World Anti-Doping Agency (WADA) Prohibited List", href: WADA_LIST },
            ". It includes anabolic steroids, growth hormone, many hormone modulators, diuretics and a range of stimulants.",
          ],
        },
        { h: "How testing works" },
        {
          ul: [
            "Urine tests — the most common method; samples are analysed in a laboratory",
            "Polygraph examinations — used by some natural federations as an additional check",
            "Look-back periods — many federations require athletes to have been drug-free for a set number of years, or for life, before they can compete",
          ],
        },
        { h: "Check your supplements" },
        "Some supplements sold online contain substances that are not listed on the label. Athletes are responsible for everything they take, so the safest choice is products from trusted manufacturers, with ingredients checked against the Prohibited List.",
        "Athletes who plan to compete should read each event’s regulations carefully, including its anti-doping rules.",
      ],
      uz: [
        "Tabiiy musobaqaning ishonchliligi uning nazoratiga bogʻliq. Shu bois tabiiy bodibilding federatsiyalari sportchilarni musobaqadan oldin va musobaqa paytida taqiqlangan moddalarga tekshiradi.",
        { h: "Nimalar taqiqlangan" },
        {
          p: [
            "Koʻplab tabiiy federatsiyalar oʻz qoidalarida ",
            { text: "Butunjahon antidoping agentligining (WADA) Taqiqlangan roʻyxatiga", href: WADA_LIST },
            " asoslanadi. Unga anabolik steroidlar, oʻsish gormoni, koʻplab gormon modulyatorlari, diuretiklar va bir qator stimulyatorlar kiradi.",
          ],
        },
        { h: "Nazorat qanday oʻtkaziladi" },
        {
          ul: [
            "Siydik tahlili — eng keng tarqalgan usul; namunalar laboratoriyada tekshiriladi",
            "Poligraf (yolgʻon detektori) — ayrim tabiiy federatsiyalarda qoʻshimcha tekshiruv sifatida qoʻllanadi",
            "«Toza» davr talabi — koʻplab federatsiyalar sportchidan musobaqaga chiqishdan oldin maʼlum yillar davomida yoki butun umri davomida dopingsiz boʻlganini talab qiladi",
          ],
        },
        { h: "Sport qoʻshimchalarini tekshiring" },
        "Internetda sotiladigan ayrim qoʻshimchalar tarkibida yorliqda koʻrsatilmagan moddalar boʻlishi mumkin. Sportchi qabul qilgan har bir mahsulot uchun oʻzi javobgar, shuning uchun ishonchli ishlab chiqaruvchilarning mahsulotlarini tanlash va tarkibini Taqiqlangan roʻyxat bilan solishtirish eng xavfsiz yoʻl.",
        "Musobaqada qatnashmoqchi boʻlgan sportchilar har bir musobaqa nizomini, jumladan, antidoping qoidalarini diqqat bilan oʻqib chiqishlari kerak.",
      ],
      ru: [
        "Доверие к натуральным соревнованиям держится на контроле. Поэтому федерации натурального бодибилдинга проверяют спортсменов на запрещённые вещества до и во время соревнований.",
        { h: "Что запрещено" },
        {
          p: [
            "Многие натуральные федерации опираются на ",
            { text: "Запрещённый список Всемирного антидопингового агентства (WADA)", href: WADA_LIST },
            ". В него входят анаболические стероиды, гормон роста, многие гормональные модуляторы, диуретики и ряд стимуляторов.",
          ],
        },
        { h: "Как проходит контроль" },
        {
          ul: [
            "Анализ мочи — самый распространённый метод; пробы исследуются в лаборатории",
            "Полиграф — некоторые натуральные федерации используют его как дополнительную проверку",
            "Период «чистоты» — многие федерации требуют, чтобы спортсмен не применял допинг определённое число лет или на протяжении всей жизни",
          ],
        },
        { h: "Проверяйте добавки" },
        "Некоторые добавки, которые продаются в интернете, содержат вещества, не указанные на этикетке. Спортсмен несёт ответственность за всё, что принимает, поэтому безопаснее выбирать продукцию проверенных производителей и сверять состав с Запрещённым списком.",
        "Спортсменам, которые планируют выступать, стоит внимательно изучить положение о каждом соревновании, включая его антидопинговые правила.",
      ],
    }),
  },
  {
    slug: "preparing-for-your-first-competition",
    category: "athletes",
    date: "2026-10-02",
    image: newsCover("preparing-for-your-first-competition"),
    title: {
      en: "Preparing for your first natural bodybuilding competition",
      uz: "Ilk tabiiy bodibilding musobaqasiga tayyorgarlik",
      ru: "Подготовка к первому соревнованию по натуральному бодибилдингу",
    },
    excerpt: {
      en: "Thinking about stepping on stage? Practical advice on timing, nutrition, posing and peak week.",
      uz: "Sahnaga chiqishni rejalashtiryapsizmi? Muddat, ovqatlanish, poza va soʻnggi hafta boʻyicha amaliy maslahatlar.",
      ru: "Собираетесь выйти на сцену? Практические советы о сроках, питании, позировании и последней неделе.",
    },
    body: body({
      en: [
        "Your first competition is a big step. Good preparation makes the experience safer, less stressful and much more enjoyable. Here are the basics.",
        { h: "Give yourself time" },
        "Most natural athletes need several months of dieting to reach stage condition — often 16 to 24 weeks or longer. Losing weight slowly, at roughly 0.5–1% of body weight per week, helps preserve muscle.",
        { h: "Prioritise protein and training" },
        "During a diet, a high protein intake helps protect muscle mass; research on natural bodybuilders suggests roughly 2.3–3.1 g of protein per kg of lean body mass. Keep training heavy and consistent — the goal is to lose fat while keeping the muscle you have built.",
        { h: "Practise posing early" },
        "Posing is a skill. Start practising the mandatory poses weeks before the show, ideally with a coach, and rehearse your routine until it feels natural. Good posing can make a real difference to the result.",
        { h: "Keep peak week simple" },
        "Extreme water and salt manipulation in the final days is risky and often backfires. Small, well-tested adjustments are safer. Natural athletes usually look their best when they arrive at the show well rested and fully prepared.",
        { h: "Know the rules" },
        "Read the competition regulations in advance: categories, registration deadlines, attire requirements and anti-doping rules. If anything is unclear, contact the organisers before the event.",
      ],
      uz: [
        "Ilk musobaqa — katta qadam. Yaxshi tayyorgarlik bu tajribani xavfsizroq, kamroq stressli va ancha yoqimli qiladi. Quyida asosiy tavsiyalar.",
        { h: "Oʻzingizga vaqt bering" },
        "Koʻpchilik tabiiy sportchilarga sahna formasiga yetish uchun bir necha oylik parhez kerak boʻladi — koʻpincha 16–24 hafta yoki undan ham koʻproq. Vaznni sekin, haftasiga tana vaznining taxminan 0,5–1 foizi miqdorida yoʻqotish mushaklarni saqlab qolishga yordam beradi.",
        { h: "Oqsil va mashgʻulotga eʼtibor" },
        "Parhez davrida oqsilni yetarli isteʼmol qilish mushak massasini himoya qiladi: tabiiy bodibildingchilar boʻyicha tadqiqotlar yogʻsiz tana massasining har bir kilogrammiga taxminan 2,3–3,1 g oqsilni tavsiya qiladi. Mashgʻulotlarni ogʻir va muntazam davom ettiring — maqsad yogʻni yoʻqotib, yigʻilgan mushaklarni saqlab qolish.",
        { h: "Pozalarni erta mashq qiling" },
        "Poza berish — alohida mahorat. Majburiy pozalarni musobaqadan bir necha hafta oldin, iloji boʻlsa murabbiy bilan mashq qilishni boshlang va dasturingiz tabiiy chiqquncha takrorlang. Yaxshi poza natijaga sezilarli taʼsir qilishi mumkin.",
        { h: "Soʻnggi haftani murakkablashtirmang" },
        "Soʻnggi kunlarda suv va tuzni keskin oʻzgartirish xavfli va koʻpincha teskari natija beradi. Kichik, oldindan sinalgan oʻzgarishlar xavfsizroq. Tabiiy sportchilar odatda musobaqaga yaxshi dam olgan va toʻliq tayyor holda kelganida eng yaxshi koʻrinadi.",
        { h: "Qoidalarni biling" },
        "Musobaqa nizomini oldindan oʻqib chiqing: toifalar, roʻyxatdan oʻtish muddatlari, kiyim talablari va antidoping qoidalari. Biror narsa tushunarsiz boʻlsa, musobaqadan oldin tashkilotchilarga murojaat qiling.",
      ],
      ru: [
        "Первое соревнование — большой шаг. Хорошая подготовка делает этот опыт безопаснее, спокойнее и гораздо приятнее. Вот главное.",
        { h: "Дайте себе время" },
        "Большинству натуральных спортсменов, чтобы выйти на сценическую форму, нужно несколько месяцев диеты — часто 16–24 недели и больше. Медленное снижение веса, примерно на 0,5–1% массы тела в неделю, помогает сохранить мышцы.",
        { h: "Белок и тренировки — в приоритете" },
        "Во время диеты высокое потребление белка помогает защитить мышечную массу: исследования на натуральных бодибилдерах указывают примерно на 2,3–3,1 г белка на кг безжировой массы тела. Продолжайте тяжёлые и регулярные тренировки — задача в том, чтобы терять жир, сохраняя набранные мышцы.",
        { h: "Начните позировать заранее" },
        "Позирование — это навык. Начните отрабатывать обязательные позы за несколько недель до старта, лучше с тренером, и репетируйте программу, пока она не станет естественной. Хорошее позирование может заметно повлиять на результат.",
        { h: "Не усложняйте последнюю неделю" },
        "Резкие манипуляции с водой и солью в последние дни рискованны и часто дают обратный эффект. Небольшие, заранее проверенные изменения безопаснее. Натуральные спортсмены обычно выглядят лучше всего, когда приходят на соревнования отдохнувшими и полностью готовыми.",
        { h: "Знайте правила" },
        "Заранее изучите положение о соревновании: категории, сроки регистрации, требования к форме и антидопинговые правила. Если что-то непонятно, свяжитесь с организаторами до старта.",
      ],
    }),
  },
];

const source = (label: Record<keyof Localized, string>, name: string, href: string) => ({
  en: { p: [`${label.en}: `, { text: name, href }] },
  uz: { p: [`${label.uz}: `, { text: name, href }] },
  ru: { p: [`${label.ru}: `, { text: name, href }] },
});
const SOURCE = { en: "Source", uz: "Manba", ru: "Источник" };
const SOURCES = { en: "Sources", uz: "Manbalar", ru: "Источники" };

/**
 * Second batch (Oct 2026): news from the international natural bodybuilding
 * world, rewritten from the linked sources.
 */
export const newsFromAbroad: DefaultArticle[] = (() => {
  const calgary = source(SOURCE, "Visit Calgary — WNBF Worlds 37", "https://www.visitcalgary.com/events/wnbf-worlds-37");
  const wnbfNews = source(SOURCE, "World Natural Bodybuilding Federation (WNBF)", "https://worldnaturalbb.com/news/");
  const npcRules = "https://npcnewsonline.com/npc-ifbb-pro-natural-contest-rules/";
  const study = source(SOURCE, "Applied Sciences 2025, 15(1), 79 — doi.org/10.3390/app15010079", "https://doi.org/10.3390/app15010079");

  return [
    {
      slug: "wnbf-world-championships-calgary-2026",
      category: "competitions",
      date: "2026-10-07",
      image: newsCover("wnbf-world-championships-calgary-2026"),
      title: {
        en: "Natural bodybuilding’s World Championships head to Canada for the first time",
        uz: "Tabiiy bodibilding boʻyicha jahon chempionati ilk bor Kanadada oʻtadi",
        ru: "Чемпионат мира по натуральному бодибилдингу впервые пройдёт в Канаде",
      },
      excerpt: {
        en: "On 20–21 November 2026 Calgary hosts the WNBF Amateur and Pro World Championships — the first time in 37 years they leave the United States.",
        uz: "2026-yil 20–21-noyabr kunlari Kalgari WNBF havaskorlar va professionallar jahon chempionatini qabul qiladi — 37 yil ichida ilk bor musobaqa AQShdan tashqarida oʻtkaziladi.",
        ru: "20–21 ноября 2026 года Калгари примет чемпионаты мира WNBF среди любителей и профессионалов — впервые за 37 лет турнир пройдёт за пределами США.",
      },
      body: body({
        en: [
          "The World Natural Bodybuilding Federation (WNBF) — one of the oldest drug-tested bodybuilding organisations — is taking its flagship event abroad. The WNBF Amateur and Pro World Championships, “Worlds 37”, will be held on 20–21 November 2026 at the Bella Concert Hall in Calgary, Canada.",
          { h: "A first in the event’s history" },
          "For 37 years the championships have been held in the United States. Calgary is the first city outside the USA chosen to host them.",
          {
            ul: [
              "More than 400 natural bodybuilding and physique athletes are expected",
              "Competitors will represent more than 65 countries",
              "Organisers expect over 1,000 spectators",
            ],
          },
          { h: "Why it matters" },
          "A World Championship that brings together athletes from dozens of countries shows how far drug-tested bodybuilding has grown. For federations like ours, it is a clear sign that the international stage for clean athletes keeps getting bigger.",
          calgary.en,
        ],
        uz: [
          "Eng qadimiy dopingsiz bodibilding tashkilotlaridan biri — Butunjahon tabiiy bodibilding federatsiyasi (WNBF) oʻzining asosiy musobaqasini xorijga olib chiqmoqda. WNBF havaskorlar va professionallar jahon chempionati — «Worlds 37» 2026-yil 20–21-noyabr kunlari Kanadaning Kalgari shahridagi Bella Concert Hall’da boʻlib oʻtadi.",
          { h: "Musobaqa tarixida birinchi marta" },
          "37 yil davomida chempionat Qoʻshma Shtatlarda oʻtkazib kelingan. Kalgari uni qabul qiladigan AQShdan tashqaridagi birinchi shahar boʻldi.",
          {
            ul: [
              "400 dan ortiq tabiiy bodibilding va fizik sportchilari kutilmoqda",
              "Ishtirokchilar 65 dan ortiq mamlakatni vakil qiladi",
              "Tashkilotchilar 1 000 dan ortiq tomoshabin kelishini kutmoqda",
            ],
          },
          { h: "Bu nega muhim" },
          "Oʻnlab mamlakatlar sportchilarini birlashtirgan jahon chempionati dopingsiz bodibilding qanchalik rivojlanganini koʻrsatadi. Biz kabi federatsiyalar uchun bu toza sportchilar uchun xalqaro sahna tobora kengayib borayotganining aniq belgisi.",
          calgary.uz,
        ],
        ru: [
          "Всемирная федерация натурального бодибилдинга (WNBF) — одна из старейших организаций бодибилдинга с допинг-контролем — проводит главный турнир за рубежом. Чемпионаты мира WNBF среди любителей и профессионалов, «Worlds 37», пройдут 20–21 ноября 2026 года в Bella Concert Hall в Калгари (Канада).",
          { h: "Впервые в истории турнира" },
          "37 лет чемпионат проходил в США. Калгари стал первым городом за пределами США, выбранным для его проведения.",
          {
            ul: [
              "Ожидается более 400 спортсменов натурального бодибилдинга и физика",
              "Участники будут представлять более 65 стран",
              "Организаторы ждут более 1 000 зрителей",
            ],
          },
          { h: "Почему это важно" },
          "Чемпионат мира, собирающий спортсменов из десятков стран, показывает, насколько вырос бодибилдинг с допинг-контролем. Для таких федераций, как наша, это явный знак: международная сцена для чистых спортсменов продолжает расширяться.",
          calgary.ru,
        ],
      }),
    },
    {
      slug: "wnbf-new-countries-2026",
      category: "federation",
      date: "2026-10-06",
      image: newsCover("wnbf-new-countries-2026"),
      title: {
        en: "Four new countries join the World Natural Bodybuilding Federation in 2026",
        uz: "2026-yilda Butunjahon tabiiy bodibilding federatsiyasiga toʻrtta yangi davlat qoʻshildi",
        ru: "В 2026 году во Всемирную федерацию натурального бодибилдинга вошли четыре новые страны",
      },
      excerpt: {
        en: "Tunisia, Paraguay, Morocco and Myanmar now have national WNBF affiliates — natural bodybuilding keeps spreading across Africa, South America and Asia.",
        uz: "Tunis, Paragvay, Marokash va Myanmada WNBFning milliy boʻlinmalari ochildi — tabiiy bodibilding Afrika, Janubiy Amerika va Osiyoda tobora keng tarqalmoqda.",
        ru: "В Тунисе, Парагвае, Марокко и Мьянме появились национальные отделения WNBF — натуральный бодибилдинг продолжает распространяться в Африке, Южной Америке и Азии.",
      },
      body: body({
        en: [
          "The World Natural Bodybuilding Federation (WNBF) has welcomed four new national affiliates this year, extending drug-tested competition to new regions.",
          {
            ul: [
              "Tunisia (February) — one of the first North African countries to join the WNBF",
              "Paraguay (February) — the federation’s newest South American affiliate",
              "Morocco (May)",
              "Myanmar (May)",
            ],
          },
          { h: "A growing global movement" },
          "Each new affiliate means athletes in that country can compete in tested events at home and qualify for the international stage. The spread to North Africa, South America and Southeast Asia in a single year shows how quickly interest in clean, natural bodybuilding is growing worldwide.",
          "UZNBF follows these developments closely as it builds natural bodybuilding in Uzbekistan.",
          wnbfNews.en,
        ],
        uz: [
          "Butunjahon tabiiy bodibilding federatsiyasi (WNBF) bu yil toʻrtta yangi milliy boʻlinmani qabul qildi va dopingsiz musobaqalarni yangi hududlarga olib chiqdi.",
          {
            ul: [
              "Tunis (fevral) — WNBFga qoʻshilgan ilk Shimoliy Afrika davlatlaridan biri",
              "Paragvay (fevral) — federatsiyaning Janubiy Amerikadagi eng yangi boʻlinmasi",
              "Marokash (may)",
              "Myanma (may)",
            ],
          },
          { h: "Oʻsib borayotgan jahon harakati" },
          "Har bir yangi boʻlinma oʻsha mamlakat sportchilari oʻz yurtida nazorat ostidagi musobaqalarda qatnashib, xalqaro sahnaga yoʻllanma olishi mumkinligini anglatadi. Bir yil ichida Shimoliy Afrika, Janubiy Amerika va Janubi-Sharqiy Osiyoga kengayish toza, tabiiy bodibildingga qiziqish butun dunyoda qanchalik tez oʻsayotganini koʻrsatadi.",
          "UZNBF Oʻzbekistonda tabiiy bodibildingni rivojlantirar ekan, bu jarayonlarni diqqat bilan kuzatib bormoqda.",
          wnbfNews.uz,
        ],
        ru: [
          "Всемирная федерация натурального бодибилдинга (WNBF) в этом году приняла четыре новых национальных отделения и вывела соревнования с допинг-контролем в новые регионы.",
          {
            ul: [
              "Тунис (февраль) — одна из первых стран Северной Африки в составе WNBF",
              "Парагвай (февраль) — самое новое южноамериканское отделение федерации",
              "Марокко (май)",
              "Мьянма (май)",
            ],
          },
          { h: "Растущее мировое движение" },
          "Каждое новое отделение даёт спортсменам страны возможность выступать на турнирах с допинг-контролем у себя дома и пробиваться на международную арену. Расширение в Северную Африку, Южную Америку и Юго-Восточную Азию всего за один год показывает, как быстро растёт интерес к чистому натуральному бодибилдингу во всём мире.",
          "UZNBF внимательно следит за этими событиями, развивая натуральный бодибилдинг в Узбекистане.",
          wnbfNews.ru,
        ],
      }),
    },
    {
      slug: "natural-pro-shows-2026",
      category: "competitions",
      date: "2026-10-05",
      image: newsCover("natural-pro-shows-2026"),
      title: {
        en: "Even the biggest pro league runs drug-tested “Natural Pro” shows",
        uz: "Eng yirik professional liga ham dopingsiz «Natural Pro» musobaqalarini oʻtkazmoqda",
        ru: "Даже крупнейшая профессиональная лига проводит турниры «Natural Pro» с допинг-контролем",
      },
      excerpt: {
        en: "Alongside its untested shows, the IFBB Pro League held a full 2026 season of Natural Pro contests with strict anti-doping rules.",
        uz: "IFBB Pro League nazoratsiz musobaqalari bilan bir qatorda 2026-yilda qatʼiy antidoping qoidalariga ega Natural Pro musobaqalarining toʻliq mavsumini oʻtkazdi.",
        ru: "Наряду с турнирами без допинг-контроля IFBB Pro League провела в 2026 году полноценный сезон турниров Natural Pro со строгими антидопинговыми правилами.",
      },
      body: body({
        en: [
          "The IFBB Pro League is the largest professional bodybuilding organisation in the world — and most of its shows do not test athletes for performance-enhancing drugs. Yet the same league also runs a separate series of drug-tested “Natural Pro” contests.",
          { h: "A busy 2026 season" },
          "This year’s Natural Pro calendar in the United States included, among others:",
          {
            ul: [
              "the Oregon Natural Pro in Salem (27 June)",
              "the Emerald Cup Natural Pro in Bellevue, Washington",
              "the Las Vegas Natural Pro",
              "the Kansas City Natural Pro",
            ],
          },
          { h: "Strict rules" },
          {
            p: [
              "Under the ",
              { text: "NPC / IFBB Pro natural contest rules", href: npcRules },
              ", athletes must stay clear of banned substances — anabolic agents, hormone modulators, insulin and more — for set periods before competing, ranging from three years down to twelve hours depending on the substance.",
            ],
          },
          { h: "Why it matters" },
          "When even the league best known for untested bodybuilding builds a dedicated natural series, it shows how strong the demand for clean competition has become — from athletes and from fans.",
          {
            p: [
              `${SOURCES.en}: `,
              { text: "NPC News Online — natural contest rules", href: npcRules },
              "; ",
              { text: "Fitness Volt — 2026 Oregon Natural Pro", href: "https://fitnessvolt.com/bodybuilding/contests/2026-oregon-natural-pro/" },
            ],
          },
        ],
        uz: [
          "IFBB Pro League — dunyodagi eng yirik professional bodibilding tashkiloti, uning aksariyat musobaqalarida sportchilar doping uchun tekshirilmaydi. Biroq aynan shu liga dopingsiz «Natural Pro» musobaqalarining alohida turkumini ham oʻtkazadi.",
          { h: "Serqirra 2026-yil mavsumi" },
          "Bu yil AQShdagi Natural Pro taqvimiga, jumladan, quyidagilar kirdi:",
          {
            ul: [
              "Salemdagi Oregon Natural Pro (27-iyun)",
              "Bellevyu (Vashington shtati)dagi Emerald Cup Natural Pro",
              "Las Vegas Natural Pro",
              "Kansas City Natural Pro",
            ],
          },
          { h: "Qatʼiy qoidalar" },
          {
            p: [
              { text: "NPC / IFBB Pro tabiiy musobaqalar qoidalariga", href: npcRules },
              " koʻra, sportchilar taqiqlangan moddalarni — anabolik vositalar, gormon modulyatorlari, insulin va boshqalarni musobaqadan oldin belgilangan muddat davomida qabul qilmasliklari shart. Bu muddat moddaga qarab uch yildan oʻn ikki soatgacha.",
            ],
          },
          { h: "Bu nega muhim" },
          "Nazoratsiz bodibilding bilan tanilgan liga ham alohida tabiiy turkum tashkil etar ekan, bu toza musobaqalarga sportchilar va muxlislar talabi qanchalik kuchliligini koʻrsatadi.",
          {
            p: [
              `${SOURCES.uz}: `,
              { text: "NPC News Online — tabiiy musobaqalar qoidalari", href: npcRules },
              "; ",
              { text: "Fitness Volt — 2026 Oregon Natural Pro", href: "https://fitnessvolt.com/bodybuilding/contests/2026-oregon-natural-pro/" },
            ],
          },
        ],
        ru: [
          "IFBB Pro League — крупнейшая профессиональная организация бодибилдинга в мире, и на большинстве её турниров спортсменов не проверяют на допинг. Тем не менее та же лига проводит отдельную серию турниров «Natural Pro» с допинг-контролем.",
          { h: "Насыщенный сезон 2026 года" },
          "В календарь Natural Pro в США в этом году вошли, в частности:",
          {
            ul: [
              "Oregon Natural Pro в Сейлеме (27 июня)",
              "Emerald Cup Natural Pro в Белвью (штат Вашингтон)",
              "Las Vegas Natural Pro",
              "Kansas City Natural Pro",
            ],
          },
          { h: "Строгие правила" },
          {
            p: [
              "По ",
              { text: "правилам натуральных турниров NPC / IFBB Pro", href: npcRules },
              " спортсмены обязаны не применять запрещённые вещества — анаболические средства, гормональные модуляторы, инсулин и другие — в течение установленного срока до старта: в зависимости от вещества от трёх лет до двенадцати часов.",
            ],
          },
          { h: "Почему это важно" },
          "Если даже лига, известная бодибилдингом без допинг-контроля, создаёт отдельную натуральную серию, значит, спрос на чистые соревнования со стороны спортсменов и зрителей стал по-настоящему сильным.",
          {
            p: [
              `${SOURCES.ru}: `,
              { text: "NPC News Online — правила натуральных турниров", href: npcRules },
              "; ",
              { text: "Fitness Volt — 2026 Oregon Natural Pro", href: "https://fitnessvolt.com/bodybuilding/contests/2026-oregon-natural-pro/" },
            ],
          },
        ],
      }),
    },
    {
      slug: "study-seven-month-contest-prep",
      category: "athletes",
      date: "2026-10-03",
      image: newsCover("study-seven-month-contest-prep"),
      title: {
        en: "Science: what seven months of contest prep did to a natural bodybuilder",
        uz: "Ilm-fan: yetti oylik tayyorgarlik tabiiy bodibildingchi organizmini qanday oʻzgartirdi",
        ru: "Наука: что семь месяцев подготовки сделали с натуральным бодибилдером",
      },
      excerpt: {
        en: "A 2025 study tracked a drug-free athlete for 31 weeks: fat fell from 17.9 to 4.2 kg while most muscle was kept — but bone density dropped too.",
        uz: "2025-yilgi tadqiqot dopingsiz sportchini 31 hafta kuzatdi: yogʻ massasi 17,9 kg dan 4,2 kg gacha kamaydi, mushaklarning katta qismi saqlab qolindi — biroq suyak zichligi ham pasaydi.",
        ru: "Исследование 2025 года 31 неделю наблюдало за спортсменом без допинга: жир снизился с 17,9 до 4,2 кг при сохранении большей части мышц — но плотность костей тоже уменьшилась.",
      },
      body: body({
        en: [
          "How does a long diet before a show change a natural athlete’s body? A case study published in 2025 in the journal Applied Sciences followed a male natural bodybuilder through 31 weeks — about seven months — of preparation, measuring him with a DEXA scan and blood tests at the start, at the midpoint and one week before the contest.",
          { h: "The numbers" },
          {
            ul: [
              "Fat mass: 17.9 kg → 13.1 kg → 4.2 kg",
              "Lean (muscle) mass: 69.9 kg → 68.2 kg → 66.7 kg",
              "Energy intake fell gradually by 27.6%, while daily activity rose by 169%",
              "Protein intake stayed almost the same; carbohydrates were cut step by step",
            ],
          },
          "In total he lost about 16.9 kg, and roughly four-fifths of it was fat — a good result that matches the classic advice to diet slowly and keep protein high.",
          { h: "The warning sign: bones" },
          "The study also found that the bones lost out: bone mineral content fell by 1.2% in the first half of the preparation and by a further 3.5% in the final weeks, and bone density decreased as well. A long, deep diet affects more than appearance — recovery after the show, and bone health in particular, deserve real attention.",
          { h: "Takeaways for athletes" },
          {
            ul: [
              "Plan a long preparation and lose weight gradually",
              "Keep protein intake high throughout the diet",
              "Don’t stay in a deep deficit longer than necessary — and plan a proper recovery phase after the competition",
            ],
          },
          study.en,
        ],
        uz: [
          "Musobaqa oldidan uzoq parhez tabiiy sportchi organizmini qanday oʻzgartiradi? 2025-yilda Applied Sciences jurnalida chop etilgan tadqiqot erkak tabiiy bodibildingchini 31 hafta — taxminan yetti oy davomida kuzatdi: boshida, oʻrtasida va musobaqadan bir hafta oldin DEXA skaneri va qon tahlillari bilan oʻlchovlar oʻtkazildi.",
          { h: "Raqamlar" },
          {
            ul: [
              "Yogʻ massasi: 17,9 kg → 13,1 kg → 4,2 kg",
              "Yogʻsiz (mushak) massa: 69,9 kg → 68,2 kg → 66,7 kg",
              "Kaloriya isteʼmoli asta-sekin 27,6% ga kamaydi, kundalik faollik esa 169% ga oshdi",
              "Oqsil isteʼmoli deyarli oʻzgarmadi, uglevodlar bosqichma-bosqich kamaytirildi",
            ],
          },
          "Jami sportchi taxminan 16,9 kg yoʻqotdi va uning qariyb beshdan toʻrt qismi yogʻ edi. Bu sekin parhez va yuqori oqsil boʻyicha klassik tavsiyalarga mos keladigan yaxshi natija.",
          { h: "Ogohlantiruvchi belgi: suyaklar" },
          "Tadqiqot suyaklarga ham zarar yetganini aniqladi: suyak mineral tarkibi tayyorgarlikning birinchi yarmida 1,2% ga, soʻnggi haftalarda yana 3,5% ga kamaydi, suyak zichligi ham pasaydi. Uzoq va qatʼiy parhez faqat tashqi koʻrinishga taʼsir qilmaydi — musobaqadan keyingi tiklanish, ayniqsa suyaklar salomatligi jiddiy eʼtibor talab qiladi.",
          { h: "Sportchilar uchun xulosalar" },
          {
            ul: [
              "Uzoq tayyorgarlikni rejalashtiring va vaznni asta-sekin yoʻqoting",
              "Parhez davomida oqsil isteʼmolini yuqori darajada saqlang",
              "Keskin kaloriya tanqisligida keragidan ortiq qolmang — musobaqadan keyin toʻlaqonli tiklanish davrini rejalashtiring",
            ],
          },
          study.uz,
        ],
        ru: [
          "Как долгая диета перед стартом меняет организм натурального спортсмена? Исследование, опубликованное в 2025 году в журнале Applied Sciences, 31 неделю — около семи месяцев — наблюдало за мужчиной-натуральным бодибилдером: в начале, в середине подготовки и за неделю до соревнований проводились DEXA-сканирование и анализы крови.",
          { h: "Цифры" },
          {
            ul: [
              "Жировая масса: 17,9 кг → 13,1 кг → 4,2 кг",
              "Безжировая (мышечная) масса: 69,9 кг → 68,2 кг → 66,7 кг",
              "Калорийность рациона постепенно снизилась на 27,6%, а ежедневная активность выросла на 169%",
              "Потребление белка почти не менялось, углеводы сокращались поэтапно",
            ],
          },
          "Всего спортсмен потерял около 16,9 кг, и примерно четыре пятых из них пришлось на жир. Это хороший результат, который подтверждает классические советы: худеть медленно и сохранять высокий уровень белка.",
          { h: "Тревожный сигнал: кости" },
          "Исследование также показало, что пострадали кости: минеральная масса костей снизилась на 1,2% в первой половине подготовки и ещё на 3,5% в последние недели, плотность костей тоже уменьшилась. Долгая и жёсткая диета влияет не только на внешний вид: восстановление после соревнований и особенно здоровье костей требуют серьёзного внимания.",
          { h: "Выводы для спортсменов" },
          {
            ul: [
              "Планируйте длительную подготовку и снижайте вес постепенно",
              "Сохраняйте высокое потребление белка на протяжении всей диеты",
              "Не оставайтесь в глубоком дефиците дольше необходимого — и планируйте полноценное восстановление после соревнований",
            ],
          },
          study.ru,
        ],
      }),
    },
  ];
})();

/**
 * Oct 2026: replaces the website-launch announcement on the homepage with
 * news from our partner federation's season (dates as listed on
 * naturalbodybuilding.com/events-schedule).
 */
export const newsSeasonFinale: DefaultArticle[] = (() => {
  const schedule = source(SOURCE, "INBA / PNBA — Events schedule", "https://www.naturalbodybuilding.com/events-schedule/");
  return [
    {
      slug: "inba-season-finale-2026",
      category: "competitions",
      date: "2026-10-15",
      image: newsCover("inba-season-finale-2026"),
      title: {
        en: "Three championships in three weeks: the INBA / PNBA season finale",
        uz: "Uch hafta — uch chempionat: INBA / PNBA mavsumining final bosqichi",
        ru: "Три чемпионата за три недели: финал сезона INBA / PNBA",
      },
      excerpt: {
        en: "Bucharest, El Segundo and Las Vegas: our partner federation closes 2026 with the European Championships, the World Cup and the Natural Olympia.",
        uz: "Buxarest, El-Segundo va Las-Vegas: hamkor federatsiyamiz 2026-yilni Yevropa chempionati, Jahon kubogi va Natural Olympia bilan yakunlaydi.",
        ru: "Бухарест, Эль-Сегундо и Лас-Вегас: федерация-партнёр завершает 2026 год чемпионатом Европы, Кубком мира и Natural Olympia.",
      },
      body: body({
        en: [
          "The INBA / PNBA, our partner in natural bodybuilding, ends its 2026 season with three major events in a row:",
          { ul: ["23 October — Pro/Am European Championships, Bucharest (Romania)", "7 November — Pro/Am World Cup, El Segundo (California, USA)", "12 November — Natural Olympia, Golden Nugget, Las Vegas (USA)"] },
          "The Natural Olympia is the federation’s flagship championship, where the season’s best drug-tested athletes meet. Results will be published in our news.",
          schedule.en,
        ],
        uz: [
          "Natural bodibilding boʻyicha hamkorimiz INBA / PNBA 2026-yilgi mavsumni ketma-ket uchta yirik musobaqa bilan yakunlaydi:",
          { ul: ["23-oktabr — Pro/Am Yevropa chempionati, Buxarest (Ruminiya)", "7-noyabr — Pro/Am Jahon kubogi, El-Segundo (Kaliforniya, AQSh)", "12-noyabr — Natural Olympia, Golden Nugget, Las-Vegas (AQSh)"] },
          "Natural Olympia — federatsiyaning bosh chempionati boʻlib, unda mavsumning eng kuchli doping-nazoratdan oʻtgan sportchilari bellashadi. Natijalar yangiliklarimizda eʼlon qilinadi.",
          schedule.uz,
        ],
        ru: [
          "INBA / PNBA, наш партнёр в натуральном бодибилдинге, завершает сезон 2026 года тремя крупными турнирами подряд:",
          { ul: ["23 октября — Pro/Am чемпионат Европы, Бухарест (Румыния)", "7 ноября — Pro/Am Кубок мира, Эль-Сегундо (Калифорния, США)", "12 ноября — Natural Olympia, Golden Nugget, Лас-Вегас (США)"] },
          "Natural Olympia — главный чемпионат федерации, где встречаются лучшие спортсмены сезона, прошедшие допинг-контроль. Результаты мы опубликуем в новостях.",
          schedule.ru,
        ],
      }),
    },
  ];
})();
