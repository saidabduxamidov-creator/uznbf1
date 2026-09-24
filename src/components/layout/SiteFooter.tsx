import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { organization, type SocialNetwork } from "@/content/organization";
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

export function SiteFooter({ locale, t }: { locale: Locale; t: Dictionary }) {
  const nav = t.nav;
  const federationLinks = [
    ["federation", routes.federation],
    ["competitions", routes.competitions],
    ["athletes", routes.athletes],
    ["membership", routes.membership],
    ["regions", routes.regions],
    ["leadership", routes.leadership],
    ["news", routes.news],
  ] as const;
  const resourceLinks = [
    ["education", routes.education],
    ["documents", routes.documents],
    ["contact", routes.contact],
    ["privacy", routes.privacy],
  ] as const;

  const year = new Date().getFullYear();
  const years = year > organization.established ? `${organization.established}–${year}` : `${organization.established}`;

  return (
    <footer className="relative overflow-hidden border-t border-bone-50/[0.08] bg-ink-950 text-bone-100">
      <GlobeMotif className="absolute -right-[18rem] -top-40 w-[46rem] text-bone-50 opacity-[0.035]" />

      <div className="shell relative pb-10 pt-20 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          {/* Identity */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-5">
              <Image
                src="/brand/uznbf-emblem.png"
                alt="UZNBF"
                width={88}
                height={88}
                className="size-20 rounded-full sm:size-22"
              />
              <div>
                <p className="font-display text-4xl font-extrabold leading-none tracking-[0.03em] text-bone-50">UZNBF</p>
                <p className="mt-2 t-label text-stone-400">
                  {t.common.established} {organization.established}
                </p>
              </div>
            </div>
            <p className="mt-8 max-w-sm t-body text-stone-400">{t.footer.tagline}</p>

            <dl className="mt-10 space-y-6">
              <div>
                <dt className="t-label text-stone-500">{t.footer.officialName}</dt>
                <dd className="mt-2 space-y-1 text-bone-100">
                  <span lang="uz" className="block">
                    {organization.officialName.uz}
                  </span>
                  <span lang="en" className="block text-stone-400">
                    {organization.officialName.en}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="t-label text-stone-500">{t.footer.address}</dt>
                <dd className="mt-2 text-bone-100">
                  {organization.address ? (
                    organization.address[locale]
                  ) : (
                    <span className="text-stone-500">{t.common.pendingCharter}</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* Link columns */}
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
              <li>
                <span className="block text-[0.7rem] uppercase tracking-[0.16em] text-stone-500">{t.footer.email}</span>
                {organization.contact.email ? (
                  <a href={`mailto:${organization.contact.email}`} className="text-bone-100 hover:text-azure-400">
                    {organization.contact.email}
                  </a>
                ) : (
                  <span className="text-stone-500">{t.common.tba}</span>
                )}
              </li>
              <li>
                <span className="block text-[0.7rem] uppercase tracking-[0.16em] text-stone-500">{t.footer.phone}</span>
                {organization.contact.phone ? (
                  <a href={`tel:${organization.contact.phone.replace(/\s/g, "")}`} className="text-bone-100 hover:text-azure-400">
                    {organization.contact.phone}
                  </a>
                ) : (
                  <span className="text-stone-500">{t.common.tba}</span>
                )}
              </li>
            </ul>

            <h2 className="mt-10 t-label text-stone-500">{t.footer.follow}</h2>
            <ul className="mt-5 flex gap-2">
              {organization.social.map(({ network, url }) => {
                const Icon = socialIcon[network];
                const cls =
                  "grid size-11 place-items-center border border-bone-50/10 transition-colors";
                return (
                  <li key={network}>
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={socialName[network]}
                        className={`${cls} text-bone-100 hover:border-azure-500 hover:text-azure-400`}
                      >
                        <Icon size={18} />
                      </a>
                    ) : (
                      <span
                        title={`${socialName[network]} — ${t.common.soon}`}
                        aria-label={`${socialName[network]} — ${t.common.soon}`}
                        className={`${cls} cursor-default text-stone-600`}
                      >
                        <Icon size={18} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Wordmark band */}
        <p
          aria-hidden
          className="mt-24 select-none font-display text-[clamp(5rem,29.5vw,30rem)] font-extrabold uppercase leading-[0.78] tracking-[-0.01em] text-bone-50/[0.05]"
        >
          UZNBF
        </p>

        <div className="mt-8 flex flex-col gap-5 border-t border-bone-50/[0.08] pt-8 t-small text-stone-500 md:flex-row md:items-center md:justify-between">
          <p>
            © {years} UZNBF. {t.footer.rights}
          </p>
          <FlagRule className="w-28 md:order-none" />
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
