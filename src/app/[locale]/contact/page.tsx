import { organization } from "@/content/organization";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageHero } from "@/components/layout/PageHero";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.contact, title: t.pages.contact.title, description: t.pages.contact.lede });
}

export default async function ContactPage({ params, searchParams }: PageProps<"/[locale]/contact">) {
  const { locale, t } = await resolveLocale(params);
  const topic = (await searchParams).topic;
  const p = t.pages.contact;
  const hasChannels = organization.contact.email || organization.contact.phone;

  const rows: Array<[string, React.ReactNode]> = [
    [t.footer.officialName, <span key="n" className="space-y-1"><span className="block">{organization.officialName.uz}</span><span className="block text-ink-950/60">{organization.officialName.en}</span></span>],
    [t.footer.address, organization.address?.[locale] ?? <span className="text-stone-600">{t.common.pendingCharter}</span>],
    [t.footer.email, organization.contact.email ? <a href={`mailto:${organization.contact.email}`} className="hover:text-azure-700">{organization.contact.email}</a> : <span className="text-stone-600">{t.common.tba}</span>],
    [t.footer.phone, organization.contact.phone ? <a href={`tel:${organization.contact.phone.replace(/\s/g, "")}`} className="hover:text-azure-700">{organization.contact.phone}</a> : <span className="text-stone-600">{t.common.tba}</span>],
  ];

  return (
    <>
      <PageHero locale={locale} t={t} label={p.label} title={p.title} lede={p.lede} crumbs={[{ name: t.nav.contact, path: routes.contact }]} />
      <section className="bg-bone-50 text-ink-950 [color-scheme:light] section-y">
        <div className="shell grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <SectionLabel tone="light">{p.officialTitle}</SectionLabel>
            <dl className="mt-8 divide-y divide-ink-950/10 border-y border-ink-950/10">
              {rows.map(([k, v]) => (
                <div key={k} className="py-5">
                  <dt className="t-label text-stone-600">{k}</dt>
                  <dd className="mt-2 text-lg">{v}</dd>
                </div>
              ))}
            </dl>
            {!hasChannels && <p className="mt-6 t-small text-stone-600">{p.noChannels}</p>}
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <SectionLabel tone="light">{p.formTitle}</SectionLabel>
            <h2 className="mt-6 mb-12 t-display-lg">{p.formTitle}</h2>
            <ContactForm locale={locale} labels={t.forms} privacyHref={href(locale, routes.privacy)} privacyLabel={t.nav.privacy} defaultTopic={typeof topic === "string" ? topic : undefined} />
          </div>
        </div>
      </section>
    </>
  );
}
