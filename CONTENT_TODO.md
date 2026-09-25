# Content checklist before launch

Everything below is entered in the **Admin panel** (`/admin`); see [`QOLLANMA.md`](./QOLLANMA.md).

## From the Federation Charter (Nizom)

The Charter file has not been provided yet, so nothing on the site is quoted from it.

- [ ] Official names in all three languages — *Sozlamalar → Tashkilot maʼlumotlari*
      (Uzbek and English are taken from the emblem; the Russian name is a working translation)
- [ ] Legal form and official address — *Sozlamalar* (hidden on the site until filled in)
- [ ] Exact titles of the five leadership positions — *Rahbariyat*
- [ ] Charter PDF — *Hujjatlar → Federatsiya Nizomi*
- [ ] Verify the general wording that follows the project brief (mission principles, membership types and steps,
      activities, regional departments) in `src/i18n/messages/*.json`

## Content

- [ ] Leadership: name, 4:5 portrait, short and full biography in UZ / RU / EN, then publish
- [ ] Homepage hero photograph — *Sozlamalar → Bosh sahifa rasmlari*
- [ ] Official email, phone, verified social accounts — *Sozlamalar*
- [ ] First news article, competition calendar, athletes (with consent), partners
- [ ] Regional departments as they are established — *Hududlar*
- [ ] Privacy Policy text reviewed by the Federation's lawyer (`pages.privacy` in the message files)

## Technical

- [ ] `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL` set on the host
- [ ] Telegram notifications (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) — recommended
- [ ] First admin logged in, password changed, staff accounts created
- [ ] Domain connected; `https://uznbf.com/sitemap.xml` submitted to Google Search Console
