/**
 * SITE_ENV=test marks the free Vercel test copy of the site: it is hidden from
 * search engines and shows a small "Test site" badge. Leave it unset on the
 * real site (Netlify, uznbf.com).
 */
export const isTestSite = process.env.SITE_ENV === "test";
