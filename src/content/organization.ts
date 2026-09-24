/**
 * Organisation information.
 *
 * Fixed brand facts live here. Everything the Federation may need to change
 * (official names, address, legal form, contacts, social accounts) is stored
 * in the database and edited in Admin → Sozlamalar; `defaultOrganization`
 * is only the initial value.
 */
import type { Localized } from "./types";

export const brand = {
  shortName: "UZNBF",
  domain: "uznbf.com",
  /** Year shown on the official emblem. */
  established: 2025,
} as const;

export const socialNetworks = ["telegram", "instagram", "facebook", "youtube"] as const;
export type SocialNetwork = (typeof socialNetworks)[number];

export interface OrganizationSettings {
  officialName: Localized;
  /** Organisational-legal form, per the Charter. */
  legalForm: Localized | null;
  /** Official (legal) address, per the Charter. */
  address: Localized | null;
  email: string | null;
  phone: string | null;
  /** Only verified official accounts. */
  social: Record<SocialNetwork, string | null>;
}

export const defaultOrganization: OrganizationSettings = {
  // uz + en exactly as printed on the official emblem; ru to be confirmed from the Charter.
  officialName: {
    uz: "Oʻzbekiston tabiiy bodibilding federatsiyasi",
    ru: "Федерация натурального бодибилдинга Узбекистана",
    en: "Uzbekistan Natural Bodybuilding Federation",
  },
  legalForm: null,
  address: null,
  email: null,
  phone: null,
  social: { telegram: null, instagram: null, facebook: null, youtube: null },
};
