import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { brand, socialNetworks, type OrganizationSettings, type SocialNetwork } from "@/content/organization";
import { FlagRule } from "@/components/ui/FlagRule";
import { GlobeMotif } from "@/components/ui/Motifs";
import { FacebookIcon, InstagramIcon, TelegramIcon, YoutubeIcon } from "@/components/ui/icons";
import { href, routes } from "@/lib/paths";

const socialIcon: Record<SocialNetwork, typeof TelegramIcon> = {
  telegram: TelegramIcon,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YoutubeIcon,
};
const socialName: Record<SocialNetwork, string> = {
  telegram: "Telegram",
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
};

/** Site footer. Only information that has been provided is shown. */
export function SiteFooter({ locale, t, org }: { locale: Locale; t: Dictionary; org: OrganizationSettings }) {
  const nav = t.nav;
  const federationLinks = [
    ["federation", routes.federation],
    ["leadership", routes.leadership],
    ["competitions", routes.competitions],
    ["athletes", routes.athletes],
    ["membership", routes.membership],
    ["regions", routes.regions],
    ["news", routes.news],
  ] as const;
  const resourceLinks = [
    ["education", routes.education],
    ["documents", routes.documents],
    ["contact", routes.contact],
    ["privacy", routes.privacy],
  ] as const;
  const socials = socialNetworks.filter((n) => org.social[n]);
  const year = new Date().getFullYear();
  const years = year > brand.established ? `${brand.established}–${year}` : `${brand.established}`;

  return (
    <footer className="relative overflow-hidden border-t border-bone-50/[0.08] bg-ink-950 text-bone-100">
      <GlobeMotif className="absolute -right-[18rem] -top-40 w-[46rem] text-bone-50 opacity-[0.035]" />

      <div className="shell relative pb-10 pt-20 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-5">
              <Image src="/brand/uznbf-emblem.png" alt="UZNBF" width={88} height={88} className="size-20 rounded-full sm:size-22" />
              <div>
                <p className="font-display text-4xl font-extrabold leading-none tracking-[0.03em] text-bone-50">UZNBF</p>
                <p className="mt-2 t-label text-stone-400">
                  {t.common.established} {brand.established}
                </p>
              </div>
            </div>
            <p className="mt-8 max-w-sm t-body text-stone-400">{org.officialName[locale]}</p>
            {org.address && (
              <p className="mt-6 max-w-sm t-small text-stone-400">
                <span className="block t-label text-stone-500">{t.footer.address}</span>
                <span className="mt-2 block text-bone-100">{org.address[locale]}</span>
              </p>
            )}
          </div>

          <nav aria-label={t.footer.navigation} className="lg:col-span-2 lg:col-start-7">
            <h2 className="t-label text-stone-500">{t.footer.navigation}</h2>
            <ul className="mt-6 space-y-3.5">
              {federationLinks.map(([key, path]) => (
                <li key={key}>
                  <Link href={href(locale, path)} className="text-bone-100 transition-colors hover:text-azure-400">
                    {nav[key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t.footer.resources} className="lg:col-span-2">
            <h2 className="t-label text-stone-500">{t.footer.resources}</h2>
            <ul className="mt-6 space-y-3.5">
              {resourceLinks.map(([key, path]) => (
                <li key={key}>
                  <Link href={href(locale, path)} className="text-bone-100 transition-colors hover:text-azure-400">
                    {nav[key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <h2 className="t-label text-stone-500">{t.footer.contact}</h2>
            <ul className="mt-6 space-y-3.5">
              {org.email && (
                <li>
                  <a href={`mailto:${org.email}`} className="break-all text-bone-100 hover:text-azure-400">
                    {org.email}
                  </a>
                </li>
              )}
              {org.phone && (
                <li>
                  <a href={`tel:${org.phone.replace(/\s/g, "")}`} className="text-bone-100 hover:text-azure-400">
                    {org.phone}
                  </a>
                </li>
              )}
              <li>
                <Link href={href(locale, routes.contact)} className="text-bone-100 hover:text-azure-400">
                  {t.pages.contact.formTitle} →
                </Link>
              </li>
            </ul>

            {socials.length > 0 && (
              <>
                <h2 className="mt-10 t-label text-stone-500">{t.footer.follow}</h2>
                <ul className="mt-5 flex gap-2">
                  {socials.map((network) => {
                    const Icon = socialIcon[network];
                    return (
                      <li key={network}>
                        <a
                          href={org.social[network]!}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={socialName[network]}
                          className="grid size-11 place-items-center border border-bone-50/10 text-bone-100 transition-colors hover:border-azure-500 hover:text-azure-400"
                        >
                          <Icon size={18} />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </div>

        <p
          aria-hidden
          className="mt-24 select-none font-display text-[clamp(5rem,37vw,40rem)] font-extrabold uppercase leading-[0.78] tracking-[-0.01em] text-bone-50/[0.05]"
        >
          UZNBF
        </p>

        <div className="mt-8 flex flex-col gap-5 border-t border-bone-50/[0.08] pt-8 t-small text-stone-500 md:flex-row md:items-center md:justify-between">
          <p>
            © {years} UZNBF. {t.footer.rights}
          </p>
          <FlagRule className="w-28" />
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={href(locale, routes.privacy)} className="hover:text-bone-50">
              {nav.privacy}
            </Link>
            <span>{t.footer.mapCredit}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
