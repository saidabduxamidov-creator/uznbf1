import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { EducationSection } from "@/components/sections/EducationSection";
import { ButtonLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/education">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.education, title: t.pages.education.title, description: t.pages.education.lede });
}

export default async function EducationPage({ params }: PageProps<"/[locale]/education">) {
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.education;
  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={p.label}
        title={p.title}
        lede={t.home.education.lede}
        crumbs={[{ name: t.nav.education, path: routes.education }]}
      />
      <EducationSection locale={locale} t={t} intro={false} />
      <section className="bg-ink-900 section-y">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel>{p.programmeTitle}</SectionLabel>
            <h2 className="mt-6 t-display-lg">{p.programmeTitle}</h2>
          </div>
          <Reveal className="lg:col-span-6 lg:col-start-7">
            <p className="border-y border-bone-50/10 py-10 t-lede text-bone-100/70">{p.programmeEmpty}</p>
            <ButtonLink href={href(locale, routes.membershipApply)} className="mt-10">
              {t.nav.join}
            </ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
