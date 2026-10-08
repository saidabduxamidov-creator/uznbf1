# UZNBF sayti — ishga tushirish va Admin panel qoʻllanmasi

Sayt ikki qismdan iborat:

- **Ommaviy sayt** — `uznbf.com/uz`, `/ru`, `/en`.
- **Admin panel** — `uznbf.com/admin`. Bu yerda arizalar, aʼzolar, xabarlar va saytning butun kontenti boshqariladi.

Barcha maʼlumotlar PostgreSQL maʼlumotlar bazasida saqlanadi. Admin panelda qilingan har bir oʻzgarish saytda **darhol** koʻrinadi.

---

## 0. Kompyuterda ishga tushirish (sinab koʻrish uchun)

Saytni internetga joylashdan oldin oʻz kompyuteringizda (Windows, macOS yoki Linux) toʻliq ishlatib koʻrishingiz mumkin. Hech qanday server yoki bazani oldindan sozlash shart emas.

1. **Node.js** (20-versiya yoki yangiroq, «LTS») oʻrnating: [nodejs.org](https://nodejs.org).
2. Loyihani yuklab oling (GitHub → **Code → Download ZIP** yoki `git clone`) va papkasini oching.
3. Papkada terminal (Windows’da **PowerShell**) oching va bir marta bajaring:

   ```bash
   npm install
   ```

4. Papkada `.env.local` nomli fayl yarating va ichiga birinchi administrator maʼlumotlarini yozing:

   ```
   ADMIN_EMAIL=admin@uznbf.com
   ADMIN_PASSWORD=KuchliParol2026
   ```

5. Saytni ishga tushiring:

   ```bash
   npm run dev
   ```

6. Brauzerda oching: sayt — **http://localhost:3000**, admin panel — **http://localhost:3000/admin** (4-banddagi email va parol bilan kiring).

Barcha maʼlumotlar loyiha ichidagi **`.data`** papkasida saqlanadi: baza (`.data/pglite`) va yuklangan rasm/hujjatlar (`.data/uploads`).

- **Zaxira nusxa:** saytni toʻxtatib (terminalda `Ctrl+C`), `.data` papkasidan nusxa oling.
- **Boshidan boshlash:** saytni toʻxtatib, `.data` papkasini oʻchiring. Keyingi ishga tushirishda boʻsh baza yaratiladi.

> Tezroq ishlashi uchun: `npm run build`, soʻng `npm start` (bu «production» rejimi, xuddi haqiqiy serverdagidek).

### Admin panelga kira olmayapman

Eng koʻp uchraydigan sabablar:

- **`.env.local` fayli yoʻq** (masalan, loyiha `git clone` bilan yangi papkaga yuklangan — bu fayl GitHub’ga yuklanmaydi). Kirish sahifasida «Birinchi administrator hali yaratilmagan» yozuvi chiqadi.
- **Windows faylni `.env.local.txt` deb saqlagan.** Bloknotda «Saqlash» oynasida «Fayl turi» → **Barcha fayllar** ni tanlang.
- **Parol bazada boshqacha.** Parol birinchi kirishda bazaga yoziladi; keyin `.env.local`ni oʻzgartirish uni oʻzgartirmaydi.
- **5 marta notoʻgʻri parol** — kirish 15 daqiqaga bloklanadi.

Har qanday holatda ham quyidagi buyruq yordam beradi — u administratorni yaratadi yoki parolini yangilaydi va blokni olib tashlaydi:

1. Saytni toʻxtating (terminalda `Ctrl+C`).
2. Bajaring (parol kamida 10 belgi):

   ```bash
   npm run admin:create -- admin@uznbf.com "Admin2026test"
   ```

3. `npm run dev` bilan qayta ishga tushiring va shu email/parol bilan kiring.

---

## 1. Internetga joylash (Vercel + bepul maʼlumotlar bazasi)

### 1.1. Maʼlumotlar bazasini yaratish (5 daqiqa)

Quyidagilardan birini tanlang (ikkalasining ham bepul tarifi bor):

- **Neon** — [neon.tech](https://neon.tech): *Create project* → region: **Frankfurt (eu-central-1)**. Soʻng *Connection string* ni nusxalang.
- **Supabase** — [supabase.com](https://supabase.com): *New project* → *Project Settings → Database → Connection string (URI)*. **Transaction pooler** (6543-port) manzilini oling.

Manzil taxminan shunday koʻrinadi:

```
postgresql://user:parol@host/dbname?sslmode=require
```

Jadvallar birinchi ishga tushirishda **avtomatik** yaratiladi. Hech qanday SQL yozish shart emas.

### 1.2. Vercel sozlamalari

1. [vercel.com](https://vercel.com) → **Add New → Project** → `uznbf1` repozitoriyasini import qiling.
2. **Environment Variables** boʻlimiga quyidagilarni kiriting:

| Oʻzgaruvchi | Qiymat | Majburiy |
| --- | --- | --- |
| `DATABASE_URL` | 1.1-banddagi manzil | **Ha** |
| `ADMIN_EMAIL` | Birinchi administratorning emaili | **Ha** (birinchi kirish uchun) |
| `ADMIN_PASSWORD` | Kamida 10 belgili kuchli parol | **Ha** (birinchi kirish uchun) |
| `NEXT_PUBLIC_SITE_URL` | `https://uznbf.com` | Ha |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Telegram bildirishnomalari (3-bo'lim) | Yoʻq |

3. **Deploy** tugmasini bosing.
4. **Settings → Domains** boʻlimiga `uznbf.com` ni qoʻshing va registratorning DNS sozlamalariga Vercel koʻrsatgan yozuvlarni kiriting.

> Muhim: Vercel’da `DATABASE_URL` albatta kiritilishi kerak. Busiz saytni saqlab boʻlmaydi.
>
> Sayt serveri Frankfurtda ishlaydi (`vercel.json`). Tezlik uchun bazani ham Frankfurt hududida yarating.
>
> Vercel’da doimiy disk yoʻq, shuning uchun yuklangan rasm va hujjatlar avtomatik ravishda maʼlumotlar bazasida saqlanadi. Hech narsa sozlash shart emas.

### 1.3. Birinchi kirish

1. `https://uznbf.com/admin` manziliga kiring.
2. `ADMIN_EMAIL` va `ADMIN_PASSWORD` bilan tizimga kiring. Birinchi administrator shu paytda avtomatik yaratiladi.
3. **Mening hisobim** boʻlimida parolni oʻzgartiring.
4. Boshqa xodimlar uchun **Foydalanuvchilar** boʻlimida alohida hisob yarating. Umumiy parol ishlatmang.

### 1.4. Oʻz serveringizda (VPS) ishlatish

Kerak boʻladi: Node.js 20.9+ va PostgreSQL (yoki `DATABASE_URL` boʻsh qoldirilsa, oʻrnatilgan baza).

```bash
npm ci
npm run build
DATABASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm start   # 3000-port
```

Jarayonni `pm2` bilan doimiy ishlaydigan qiling. Nginx orqali domenni 3000-portga yoʻnaltiring.

Yuklangan rasm va hujjatlar serverning diskida saqlanadi: sukut boʻyicha `.data/uploads` papkasida (boshqa joy kerak boʻlsa, `MEDIA_DIR` oʻzgaruvchisida koʻrsating). Bu papkani ham zaxiralang (5-boʻlim).

Administrator yaratish yoki parolni tiklash uchun:

```bash
npm run admin:create -- email@uznbf.com "KuchliParol2026" "Ism Familiya"
```

---

## 2. Admin panel boʻlimlari

| Boʻlim | Nima qiladi |
| --- | --- |
| **Bosh panel** | Yangi arizalar, faol aʼzolar, oʻqilmagan xabarlar soni. Soʻnggi arizalar va harakatlar. «+ Yangilik qoʻshish» va «+ Musobaqa qoʻshish» tugmalari. |
| **Arizalar** | Saytdagi «UZNBF’ga qoʻshiling» formasidan kelgan arizalar. Holat boʻyicha filtr va qidiruv bor. |
| **Aʼzolar reyestri** | Barcha aʼzolar (`UZNBF-000001` shaklidagi raqam bilan). Qidiruv, hudud va tur boʻyicha filtr, **Excel (CSV) eksport**, qoʻlda qoʻshish va tahrirlash. |
| **Xabarlar** | «Aloqa» formasidan kelgan murojaatlar: javob yozish, arxivlash, ichki izoh. |
| **Rahbariyat** | 5 ta rasmiy lavozim: Prezident, 2 ta Vitse-prezident, Bosh trener, Bosh hakam. |
| **Yangiliklar** | Maqolalar: formatlangan matn (sarlavha, qalin, roʻyxat, havola, matn ichida rasm), asosiy rasm. Uch tilda. Qidiruv, «Saytda / Qoralamalar / Savat» boʻyicha saralash. |
| **Musobaqalar** | Musobaqalar taqvimi. «Bosh sahifada koʻrsatish» belgilansa, «Navbatdagi musobaqa» boʻlimida chiqadi. |
| **Sportchilar** | Sportchi profillari va musobaqa natijalari. «Terma jamoa bosh treneri ham» belgisi yoqilgan sportchi kartasida «Sportchi va bosh trener» belgisi chiqadi. |
| **Videolar** | Musobaqalar, memorandum imzolanishi, podkastlar, intervyular va boshqa videolar. Saytda bosh sahifadagi «Media» boʻlimida va `/media` sahifasida koʻrinadi. |
| **Hududlar** | 14 ta hudud. Hududiy boʻlinma tashkil etilganda vakil va aloqa maʼlumotlari kiritiladi. |
| **Hujjatlar** | Nizom va boshqa hujjatlar (PDF yuklanadi). |
| **Hamkorlar** | Hamkor tashkilotlar logotiplari. |
| **Fayllar kutubxonasi** | Yuklangan barcha rasm va PDF’lar. Bir nechta faylni birdaniga yuklash, qidirish, har bir fayl qayerda ishlatilganini koʻrish. Ishlatilayotgan faylni tasodifan oʻchirib boʻlmaydi. |
| **Sozlamalar** | Rasmiy nom, manzil, telefon, email, ijtimoiy tarmoqlar va bosh sahifadagi asosiy rasm. |
| **Foydalanuvchilar** | Xodimlar hisoblari va ularning rollari. |
| **Harakatlar jurnali** | Kim, qachon va nimani oʻzgartirgani. |

### Rollar

- **Administrator** — hamma narsaga ruxsat: sozlamalar, foydalanuvchilar, oʻchirish.
- **Muharrir** — kontent, arizalar, aʼzolar va xabarlar bilan ishlaydi. Sozlamalar va foydalanuvchilarga kira olmaydi.

### Aʼzolikka qabul qilish

1. **Arizalar** boʻlimida arizani oching.
2. **«✓ Tasdiqlash va aʼzo qilish»** tugmasini bosing.
3. Arizachi **Aʼzolar reyestri**ga avtomatik qoʻshiladi va unga raqam beriladi.
4. Kerak boʻlsa «Koʻrib chiqilmoqda» yoki «Rad etish» holatlarini ishlating. «Ichki izoh» maydoniga eslatma yozish mumkin.

### Admin panel tili

Chap menyuning pastida (va kirish sahifasida) **Oʻzbekcha / Русский** tugmalari bor. Tanlangan til shu brauzerda eslab qolinadi. Bu faqat admin panel tilini oʻzgartiradi; sayt kontenti uch tilda alohida kiritiladi.

### Yangilik qoʻshish (qadam-baqadam)

1. **Yangiliklar → «+ Yangilik qoʻshish»** (yoki Bosh paneldagi tugma).
2. Sarlavha va qisqacha mazmunni yozing.
3. **Maqola matni** — Word’ga oʻxshash muharrir. Asboblar paneli: *Matn / H2 / H3* (sarlavhalar), **qalin**, *kursiv*, roʻyxatlar, iqtibos, havola, rasm. Word yoki Telegram’dan matnni nusxalab joylashtirsangiz, formati saqlanadi.
4. **Asosiy rasm** — yangi rasm yuklang yoki **«Kutubxonadan tanlash»** orqali avval yuklangan rasmni tanlang.
5. **Saqlash** (yoki `Ctrl+S`). Hozircha bu — qoralama, saytda koʻrinmaydi.
6. **«Koʻrib chiqish»** — maqola saytda qanday koʻrinishini oching (faqat siz koʻrasiz, sariq «Koʻrib chiqish rejimi» belgisi chiqadi).
7. Hammasi joyida boʻlsa, **«Saytda koʻrsatilsin»**ni yoqib saqlang — yoki roʻyxatdagi **«Eʼlon qilish»** tugmasini bosing.

### Oʻchirish va savat

Yangilik, musobaqa, sportchi, hujjat yoki hamkorni oʻchirsangiz, u **savatga** tushadi: saytda darhol yoʻqoladi, lekin roʻyxatdagi **«Savat»** tabidan **«Qaytarish»** mumkin. Savatdagi yozuvlar **30 kundan** keyin avtomatik oʻchiriladi. Administrator ularni darhol «Butunlay oʻchirish» ham mumkin.

### Nusxa olish

Yangilik yoki musobaqada **«Nusxa olish»** tugmasi bor. Masalan, har yili oʻtadigan musobaqaning oʻtgan yilgi yozuvidan nusxa olib, faqat sana va tafsilotlarni oʻzgartiring. Nusxa qoralama sifatida yaratiladi.

### Kontent kiritish

- **Uch til.** Formaning yuqorisida **Oʻzbekcha / Русский / English** tablari bor. Tab yonidagi rangli nuqta shu tilning qanchalik toʻldirilganini koʻrsatadi. Tarjima kiritilmagan tilda sayt avtomatik oʻzbekcha matnni koʻrsatadi.
- **Eʼlon qilish.** «Saytda koʻrsatilsin» tugmasi oʻchiq boʻlsa, yozuv qoralama boʻlib qoladi va saytda koʻrinmaydi.
- **Rasmlar.** Rasmni tanlang yoki maydonga tashlab qoʻying. Katta rasmlar avtomatik kichraytiriladi. Kadr fokusini belgilash uchun rasm ustiga bosing: masalan, portretda yuz markazda qolishi uchun.
- **Roʻyxatlar** (yutuqlar, toifalar va h.k.) — har bir bandni yangi qatorga yozing.
- **Uzun matnlar** (tarjimai hol va h.k.) — xatboshilarni boʻsh qator bilan ajrating. Yangilik va musobaqa matni esa formatlangan muharrirda yoziladi.
- **«Bosh sahifada koʻrsatish»** faqat bitta musobaqada yoqilgan boʻladi: boshqasida yoqsangiz, avvalgisidan avtomatik olinadi.
- **Bo'sh maydonlar** saytda koʻrinmaydi. Faqat mavjud maʼlumotni kiriting.

### Video qoʻshish (qadam-baqadam)

Video faylning oʻzi saytga yuklanmaydi: u **YouTube, Instagram, Telegram kanali yoki Facebook**ka joylanadi, saytga esa uning havolasi kiritiladi. Shunda video tez ochiladi va hajm cheklovi boʻlmaydi.

1. Videoni Federatsiyaning YouTube / Instagram / Telegram sahifasiga joylang va havolasini nusxalang (masalan, `https://www.youtube.com/shorts/…` yoki `https://www.instagram.com/reel/…`).
2. **Videolar → «+ Video qoʻshish»**.
3. Sarlavha (3 tilda), **Boʻlim** (Musobaqalarimiz, Memorandum va kelishuvlar, Podkastlar, Intervyular, Boshqa), sana va davomiyligini kiriting.
4. **Video havolasi** maydoniga havolani qoʻying.
5. **Muqova** — vertikal (9:16) rasm. YouTube videolari uchun ixtiyoriy (videoning oʻz rasmi olinadi). Instagram va Telegram uchun muqova yuklang: Reels’dan kadr yoki skrinshot mos keladi.
6. Xohlasangiz: muqovadagi yirik yozuv (masalan, «MEMORANDUM») va qisqacha tavsif.
7. **«Saytda koʻrsatilsin»**ni yoqib saqlang. Video bosh sahifadagi «Media» qatorida birinchi boʻlib chiqadi (eng yangi sana — birinchi).

Saytda kartani bossangiz, video sayt ichida, toʻliq ekranli pleyerda ochiladi.

### Rahbariyatni toʻldirish

**Rahbariyat** boʻlimida har bir lavozimni oching va quyidagilarni kiriting:

- Ism-sharif (3 tilda);
- Portret (vertikal, 4:5);
- Qisqa tarjimai hol: Prezident uchun 3–5 gap, boshqalar uchun 2–3 gap;
- Xohlasangiz: toʻliq tarjimai hol, yutuqlar va malaka.

Soʻng **«Saytda eʼlon qilish»**ni yoqing. Shu paytgacha saytda bu lavozim «Tez orada eʼlon qilinadi» deb koʻrinadi.

---

## 3. Telegram bildirishnomalari (tavsiya etiladi)

Har bir yangi ariza va xabar haqida Telegram guruhingizga darhol xabar keladi.

1. Telegramda **@BotFather** → `/newbot` → botga nom bering → **token**ni nusxalang.
2. Botni xodimlar guruhiga qoʻshing va guruhga istalgan xabar yozing.
3. Brauzerda `https://api.telegram.org/bot<TOKEN>/getUpdates` manzilini oching va `"chat":{"id":-100...}` qiymatini toping.
4. Vercel’da `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` ni kiriting, soʻng **Redeploy** qiling.

---

## 4. Xavfsizlik

- **Parollar** kuchli algoritm (scrypt) bilan shifrlanib saqlanadi.
- **Kirish urinishlari cheklangan**: 5 ta notoʻgʻri urinishdan soʻng hisob 15 daqiqaga bloklanadi.
- **Tekshiruvlar**: har bir admin amali serverda qayta tekshiriladi. Admin sahifalari qidiruv tizimlaridan yashirilgan.
- **Yuklangan rasmlar** qayta ishlanadi: joylashuv (GPS) va boshqa metamaʼlumotlar olib tashlanadi.
- **Spamdan himoya**: saytdagi formalarda yashirin tuzoq maydoni va bitta IP-manzil uchun soatiga 10 ta yuborish chegarasi bor.

## 5. Zaxira nusxa

Neon va Supabase avtomatik zaxira nusxa yaratadi. Oʻz serveringizda esa maʼlumotlar bazasini (`pg_dump`) va yuklangan fayllar papkasini (`.data/uploads` yoki `MEDIA_DIR`) muntazam zaxiralang. Kompyuterda ishlatayotgan boʻlsangiz, butun `.data` papkasidan nusxa oling.

Qoʻshimcha ravishda aʼzolar reyestrini vaqti-vaqti bilan **Aʼzolar reyestri → Excel (CSV)** orqali yuklab oling.
