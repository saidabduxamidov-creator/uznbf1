# Content & Charter checklist

The Federation Charter (Nizom, .docx) was **not included** when this site was
built — only the logo arrived. So nothing on the site is taken from the Charter
text. Every Charter-dependent fact is either:

- **pending**: shown as *"To be confirmed from the Charter"* / *"Nizom asosida aniqlanadi"*, or
- **general wording from the project brief**: needs checking against the Charter before launch.

Share the Charter to fill in the items below word for word.

## 1. Must be filled from the Charter (currently shown as pending)

| Item | Where |
| --- | --- |
| Official address (legal address) | `src/content/organization.ts` → `address` |
| Legal form (organisational-legal form) | `organization.ts` → `legalForm` |
| Official **Russian** name (a working translation is shown and marked unverified) | `organization.ts` → `officialName.ru`, then set `officialNameVerified.ru = true` |
| Exact titles of the governing positions. The titles you provided are in use now: Federatsiya Prezidenti / Vitse-prezident / Bosh trener / Bosh hakam (Hakamlar hayʼati raisi); Президент Федерации / Вице-президент / Главный тренер / Председатель судейской коллегии; Federation President / Vice President / Head Coach / Head of Judges (Chairman of the Judges Panel) | `src/content/leadership.ts` → `title`, `subtitle` |
| Charter file (PDF), adoption date, languages | `src/content/documents.ts` → `charter` + `public/documents/` |

Verified from the **official emblem**: the Uzbek and English official names, the
short name *UZNBF*, and the year **2025**.

## 2. Wording to verify against the Charter

This wording follows the project brief. Adjust it if the Charter says otherwise.
The copy lives in `src/i18n/messages/{uz,ru,en}.json`.

| Statement | Key |
| --- | --- |
| The four mission principles: sport development, athlete development, community, national & international cooperation | `home.mission.principles` |
| Membership is individual or collective, and individual membership has requirements (the requirements are **not listed** on the site) | `home.membership.lede`, `home.membership.types` |
| The admission steps: application → review → decision | `home.membership.steps[0..2]` |
| Member rights: participate, community, put forward proposals, receive information | `home.benefits.items` |
| Activities: training, seminars, conferences, meetings, sporting & educational events | `pages.federation.activities`, `home.education` |
| The Federation may establish regional departments (branches) | `home.regions.lede`, `pages.federation.structureText` |
| Leadership is formed in accordance with the Charter | `home.leadership.lede` |

Step 4 of the admission process ("Member access") and the online application
describe **website features**. The site labels them that way and does not
present them as Charter language.

## 3. Content still to supply

- **Leadership** (`src/content/leadership.ts`, five separate objects): for each of President, Vice President ×2, Head Coach and Head of Judges, supply the name, a portrait (4:5, ≥1200 px wide), a short bio (President 3–5 sentences, others 2–3) and a full bio in UZ / RU / EN. Optional: years of experience, area of responsibility, professional / sports / coaching / judging experience, national-team responsibility, federation responsibilities, achievements, qualifications, gallery and official links. Delete any optional item you do not want shown.
- **Photography** (`src/content/media.ts`): hero (male and female natural athletes, controlled light), statement (training / backstage), final CTA (stage / arena)
- **Competitions**: first official event (name, dates, city, venue, deadline, categories, registration link)
- **Athletes**: consented profiles only
- **News**: first articles. Suggested first one: the website launch
- **Regions**: the representative and contacts for each regional department once it is established
- **Contacts**: official email, phone and verified social accounts (`organization.ts`)
- **Partners**: only organisations with a confirmed agreement
- **Privacy Policy**: the draft needs Federation / legal approval (`pages.privacy`)
- **Form delivery**: set `SUBMISSIONS_WEBHOOK_URL` (see `.env.example`)

When real content arrives, delete the template records (`placeholder: true`).
