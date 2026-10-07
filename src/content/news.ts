/**
 * Articles added once on first start (Admin → Yangiliklar manages them
 * afterwards; a settings marker keeps deleted ones from coming back).
 * Bodies are written in a compact form and converted to the rich-text format
 * the Admin editor uses.
 */
import type { RichDoc, RichNode } from "@/lib/rich-text";
import type { Localized, NewsArticle } from "./types";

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

type DefaultArticle = Omit<NewsArticle, "placeholder">;

export const defaultNews: DefaultArticle[] = [
  {
    slug: "uznbf-website-launch",
    category: "federation",
    date: "2026-10-07",
    image: null,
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
    image: null,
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
    image: null,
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
    image: null,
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
