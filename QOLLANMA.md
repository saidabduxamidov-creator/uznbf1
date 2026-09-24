# UZNBF sayti — ishga tushirish va Admin panel qoʻllanmasi

Sayt ikki qismdan iborat:

- **Ommaviy sayt** — `uznbf.com/uz`, `/ru`, `/en`.
- **Admin panel** — `uznbf.com/admin`. Bu yerda arizalar, aʼzolar, xabarlar va saytning butun kontenti boshqariladi.

Barcha maʼlumotlar PostgreSQL maʼlumotlar bazasida saqlanadi. Admin panelda qilingan har bir oʻzgarish saytda **darhol** koʻrinadi.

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

Administrator yaratish yoki parolni tiklash uchun:

```bash
npm run admin:create -- email@uznbf.com "KuchliParol2026" "Ism Familiya"
```

---

## 2. Admin panel boʻlimlari

| Boʻlim | Nima qiladi |
| --- | --- |
| **Bosh panel** | Yangi arizalar, faol aʼzolar, oʻqilmagan xabarlar soni. Soʻnggi arizalar va harakatlar. |
| **Arizalar** | Saytdagi «UZNBF’ga qoʻshiling» formasidan kelgan arizalar. Holat boʻyicha filtr va qidiruv bor. |
| **Aʼzolar reyestri** | Barcha aʼzolar (`UZNBF-000001` shaklidagi raqam bilan). Qidiruv, hudud va tur boʻyicha filtr, **Excel (CSV) eksport**, qoʻlda qoʻshish va tahrirlash. |
| **Xabarlar** | «Aloqa» formasidan kelgan murojaatlar: javob yozish, arxivlash, ichki izoh. |
| **Rahbariyat** | 5 ta rasmiy lavozim: Prezident, 2 ta Vitse-prezident, Bosh trener, Bosh hakam. |
| **Yangiliklar** | Maqolalar, rasm bilan. Uch tilda. |
| **Musobaqalar** | Musobaqalar taqvimi. «Bosh sahifada koʻrsatish» belgilansa, «Navbatdagi musobaqa» boʻlimida chiqadi. |
| **Sportchilar** | Sportchi profillari va musobaqa natijalari. |
| **Hududlar** | 14 ta hudud. Hududiy boʻlinma tashkil etilganda vakil va aloqa maʼlumotlari kiritiladi. |
| **Hujjatlar** | Nizom va boshqa hujjatlar (PDF yuklanadi). |
| **Hamkorlar** | Hamkor tashkilotlar logotiplari. |
| **Sozlamalar** | Rasmiy nom, manzil, telefon, email, ijtimoiy tarmoqlar va bosh sahifa rasmlari. |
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

### Kontent kiritish

- **Uch til.** Formaning yuqorisida **Oʻzbekcha / Русский / English** tablari bor. Tab yonidagi rangli nuqta shu tilning qanchalik toʻldirilganini koʻrsatadi. Tarjima kiritilmagan tilda sayt avtomatik oʻzbekcha matnni koʻrsatadi.
- **Eʼlon qilish.** «Saytda koʻrsatilsin» tugmasi oʻchiq boʻlsa, yozuv qoralama boʻlib qoladi va saytda koʻrinmaydi.
- **Rasmlar.** Rasmni tanlang yoki maydonga tashlab qoʻying. Katta rasmlar avtomatik kichraytiriladi. Kadr fokusini belgilash uchun rasm ustiga bosing: masalan, portretda yuz markazda qolishi uchun.
- **Roʻyxatlar** (yutuqlar, toifalar va h.k.) — har bir bandni yangi qatorga yozing.
- **Uzun matnlar** — xatboshilarni boʻsh qator bilan ajrating.
- **Bo'sh maydonlar** saytda koʻrinmaydi. Faqat mavjud maʼlumotni kiriting.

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

Neon va Supabase avtomatik zaxira nusxa yaratadi. Qoʻshimcha ravishda aʼzolar reyestrini vaqti-vaqti bilan **Aʼzolar reyestri → Excel (CSV)** orqali yuklab oling.
