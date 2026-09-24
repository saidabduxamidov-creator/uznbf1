/**
 * Official organisation information.
 *
 * ⚠️  CHARTER SOURCE OF TRUTH
 * Fields marked `pendingCharter` must be filled in verbatim from the
 * Federation Charter (Nizom). The Charter file was not available when this
 * site was built, so these values are intentionally null and render as
 * "to be confirmed" in the UI. Do not replace them with guesses.
 *
 * Values marked `source: "emblem"` are taken from the official UZNBF logo.
 */
import type { Localized } from "./types";

export const organization = {
  shortName: "UZNBF",
  domain: "uznbf.com",

  /**
   * Official names.
   * uz + en: exactly as printed on the official emblem (source: emblem).
   * ru: working translation — VERIFY against the Charter before launch.
   */
  officialName: {
    uz: "Oʻzbekiston tabiiy bodibilding federatsiyasi",
    ru: "Федерация натурального бодибилдинга Узбекистана",
    en: "Uzbekistan Natural Bodybuilding Federation",
  } satisfies Localized,
  officialNameVerified: { uz: true, ru: false, en: true },

  /** Year shown on the official emblem. */
  established: 2025,

  /** Organisational-legal form, e.g. "non-governmental non-profit organisation". pendingCharter */
  legalForm: null as Localized | null,

  /** Official (legal) address. pendingCharter */
  address: null as Localized | null,

  /** State registration details, if the Federation chooses to publish them. pendingCharter */
  registration: null as Localized | null,

  /** Official contact channels — publish only verified channels. */
  contact: {
    email: null as string | null,
    phone: null as string | null,
  },

  /**
   * Official social accounts. Leave url null until the account is verified
   * as belonging to the Federation — the UI shows the channel as "soon".
   */
  social: [
    { network: "telegram", url: null },
    { network: "instagram", url: null },
    { network: "facebook", url: null },
    { network: "youtube", url: null },
  ] as Array<{ network: "telegram" | "instagram" | "facebook" | "youtube"; url: string | null }>,
};

export type SocialNetwork = (typeof organization.social)[number]["network"];
