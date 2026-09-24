# UZNBF — uznbf.com

Official website of the **Uzbekistan Natural Bodybuilding Federation**
(*Oʻzbekiston tabiiy bodibilding federatsiyasi*).

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Motion · Zod.
Three languages — **Uzbek (default)**, Russian, English — at `/uz`, `/ru`, `/en`.

```bash
npm install
npm run dev        # http://localhost:3000 → redirects to /uz
npm run build && npm start
npm run lint
```

> **Before launch, read [`CONTENT_TODO.md`](./CONTENT_TODO.md).** It lists every
> fact that must be confirmed from the Federation Charter, and every photo,
> name and document that still needs to be supplied.

---

## Architecture

```
src/
  app/[locale]/…           Routes (all statically generated per language)
  proxy.ts                 Locale redirect: / → /uz (or last chosen language)
  i18n/
    config.ts              Locales, hreflang / OG / Intl mappings
    messages/{uz,ru,en}.json   All UI copy. uz.json is the reference shape.
  content/                 Editable data (CMS-ready) — see below
    types.ts               The content model
  lib/
    content.ts             Content repository — the ONLY way pages read content
    seo.ts                 Metadata, canonical, hreflang, OG/Twitter
    structured-data.ts     schema.org JSON-LD
    validation/forms.ts    Zod schemas shared by client and server
    actions/forms.ts       Server actions for the membership & contact forms
    submissions.ts         Submission storage adapter (webhook today, DB later)
  components/
    layout/ navigation/ sections/ leadership/ competitions/ athletes/
    membership/ regions/ news/ contact/ forms/ motion/ ui/
scripts/generate-brand-assets.mjs   Emblem, icons & OG image from the original logo
```

### Routes

| Path | Page |
| --- | --- |
| `/[locale]` | Home |
| `/[locale]/federation` | About, official identity, activities, structure |
| `/[locale]/leadership`, `/leadership/[slug]` | Leadership + profiles |
| `/[locale]/competitions`, `/competitions/[slug]` | Calendar + event pages |
| `/[locale]/athletes`, `/athletes/[slug]` | Athletes + profiles |
| `/[locale]/membership` | Membership info + multi-step application (`#apply`) |
| `/[locale]/regions`, `/regions/[slug]` | Interactive map + 14 region pages |
| `/[locale]/education` | Training, seminars, conferences, events |
| `/[locale]/news`, `/news/[slug]` | Newsroom |
| `/[locale]/documents` | Charter & official documents |
| `/[locale]/contact` | Official details + contact form (`?topic=partnership` pre-selects) |
| `/[locale]/privacy` | Privacy policy (draft) |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | SEO |

## Editing content

All content lives in `src/content/*.ts` — never inside components.
Every text field is `{ uz, ru, en }`. `null` means *not provided yet* and the UI
shows a designed placeholder rather than inventing a value.

| File | What |
| --- | --- |
| `organization.ts` | Official names, address, legal form, contacts, social accounts |
| `leadership.ts` | Five separate objects: `president`, `vicePresident1`, `vicePresident2`, `headCoach`, `headOfJudges` |
| `competitions.ts` | Events. `featured: true` → homepage "Next competition" |
| `athletes.ts` | Athlete profiles and results |
| `regions.ts` | 14 regions; set `branch` when a regional department is established |
| `news.ts` | Articles |
| `documents.ts` | Charter and documents (upload files to `public/documents/`) |
| `partners.ts` | Partner logos |
| `media.ts` | Art-directed photo slots (hero, statement, final CTA …) |

Records with `placeholder: true` are layout **templates**: they carry a visible
"Template" badge, are `noindex` and excluded from the sitemap. Replace or delete
them when real content arrives.

**Photos:** put files in `public/media/…` and reference them, e.g.

```ts
portrait: { src: "/media/leadership/president.jpg", alt: { uz: "…", ru: "…", en: "…" }, focus: "50% 25%" }
```

### Leadership profiles

Each of the five positions is its own object in `src/content/leadership.ts`,
with its own text in every language. Fields: `name`, `title`, `subtitle`,
`portrait` (with `focus` for per-person framing, e.g. `"50% 22%"`), `shortBio`
(shown on the homepage: President 3–5 sentences, others 2–3), `fullBio`,
`specialization`, `yearsOfExperience`, `professionalExperience`,
`sportsExperience`, `coachingExperience` + `nationalTeamResponsibility` (Head
Coach), `judgingExperience` (Head of Judges), `responsibilities`,
`achievements`, `qualifications`, `gallery`, `links`. **Any field set to `null`
(or `[]`) is not rendered**, so publish only what has been provided.

Layout: the President is a full-width featured card (large portrait left,
biography right). The other four sit in one row on desktop, two columns on
tablet and one per row on mobile. Each has a profile at
`/[locale]/leadership/[slug]`.

### Connecting a CMS

`src/lib/content.ts` is the single seam. Re-implement its async functions
against Supabase / Sanity / Strapi returning the types in `content/types.ts`;
no page or component changes are required. Form submissions go through
`src/lib/submissions.ts` — swap the webhook for a DB insert there.

## Forms

Membership (individual / collective, 4 steps) and contact forms validate on the
client and again on the server with the same Zod schemas, include a honeypot,
and show loading / success / error states. Configure delivery in `.env`
(see `.env.example`). **In production, submissions are refused until
`SUBMISSIONS_WEBHOOK_URL` is set**, so applications are never silently lost.

## Design system

Tokens are in `src/app/globals.css` (`@theme`): ink (near-black), bone (warm
white), stone (greys) and flag accents — azure, verdant, crimson — used only for
emphasis. Type: *Fira Sans Extra Condensed* (display) + *Inter* (body), both with
Cyrillic, on a fluid `clamp()` scale (`t-display-2xl … t-label`). Motion respects
`prefers-reduced-motion`; hero and page headings animate with CSS so they paint
without waiting for JavaScript.

## Credits

Region map geometry: [`@svg-maps/uzbekistan`](https://github.com/VictorCazanave/svg-maps)
by Abduvali Mamajonov, CC BY 4.0 (credited in the footer).
