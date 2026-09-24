# UZNBF — uznbf.com

Official website and administration panel of the **Uzbekistan Natural Bodybuilding Federation**
(*Oʻzbekiston tabiiy bodibilding federatsiyasi*).

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Motion · PostgreSQL (Drizzle ORM) · Zod.

- Public site in three languages: **Uzbek (default)**, Russian, English — `/uz`, `/ru`, `/en`
- Admin panel at **`/admin`**: membership applications → member registry, contact inbox, and all
  site content (leadership, news, competitions, athletes, regions, documents, partners, settings)

> 🇺🇿 **Oʻzbek tilidagi toʻliq qoʻllanma (ishga tushirish va Admin panel): [`QOLLANMA.md`](./QOLLANMA.md)**

```bash
npm install
cp .env.example .env.local        # set ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev                        # http://localhost:3000  ·  admin: /admin
```

Without `DATABASE_URL` an embedded PostgreSQL (PGlite) is created in `.data/` — no setup needed for
local development. In production set `DATABASE_URL` (Neon, Supabase, Vercel Postgres, own server).
Migrations and default content are applied automatically on first start.

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply migrations + default content now (optional; also runs on first request) |
| `npm run db:generate` | Generate a new SQL migration after editing `src/db/schema.ts` |
| `npm run admin:create -- email "Password123" "Name"` | Create an admin / reset a password |

## Architecture

```
src/
  app/[locale]/…        Public pages (rendered per request, DB reads cached by tag)
  app/admin/…           Admin panel (login, dashboard, inbox, registry, content editors)
  app/files/[id]        Serves uploaded images / PDFs (stored in the database)
  proxy.ts              Locale redirects + admin sign-in redirect
  db/                   schema.ts · client.ts (Postgres or PGlite, auto-migrate) · seed.ts
  admin/                fields.ts (declarative forms) · entities.ts · actions/ · components/
  lib/content.ts        Content repository used by every public page
  lib/server/           auth (sessions, scrypt), rate limiting, audit log, uploads, notifications
  lib/actions/forms.ts  Public form server actions → database (+ Telegram / webhook notify)
  i18n/messages/        UI copy in uz / ru / en
  content/              Types, fixed brand facts and database seed defaults
drizzle/                SQL migrations
```

**Content flow.** Admin saves → database → `updateTag("content")` → public pages show the change on the
next request. Unpublished records never reach the public repository; unannounced leadership positions
render as "coming soon" without personal data.

**Forms.** Membership (individual / collective, 4 steps) and contact forms validate on the client and
again on the server with the same Zod schemas, include a honeypot and IP rate limiting, and store
submissions in the database. Optional notifications: Telegram bot and/or any JSON webhook.

**Security.** scrypt password hashes · hashed session tokens in HttpOnly cookies · login throttling and
lockout · every admin page and server action re-checks the session and role · uploads validated by
magic bytes, images re-encoded (metadata stripped) · CSV export guarded against formula injection ·
`/admin` is `noindex` and disallowed in robots.txt.

**Design system.** Tokens in `src/app/globals.css` (ink / bone / stone, flag accents used sparingly);
Fira Sans Extra Condensed + Inter with Cyrillic; fluid `clamp()` type scale; motion respects
`prefers-reduced-motion`.

## Credits

Region map geometry: [`@svg-maps/uzbekistan`](https://github.com/VictorCazanave/svg-maps) by Abduvali
Mamajonov, CC BY 4.0 (credited in the footer).
