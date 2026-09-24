import { PageHero } from "@/components/layout/PageHero";
import { MembershipForm } from "@/components/membership/MembershipForm";
import { ProcessSteps } from "@/components/membership/ProcessSteps";
import { Reveal } from "@/components/motion/Reveal";
import { BenefitsSection } from "@/components/sections/BenefitsSection";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { getRegions, l } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/membership">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.membership, title: t.pages.membership.title, description: t.home.membership.lede });
}

export default async function MembershipPage({ params }: PageProps<"/[locale]/membership">) {
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.membership;
  const s = t.home.membership;
  const regions = (await getRegions()).map((r) => ({ value: r.slug, label: l(r.name, locale) }));

  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={p.label}
        title={p.title}
        lede={s.lede}
        crumbs={[{ name: t.nav.membership, path: routes.membership }]}
      />

      {/* Types */}
      <section className="bg-ink-900 section-y">
        <div className="shell">
          <SectionLabel>{p.typesTitle}</SectionLabel>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {(["individual", "collective"] as const).map((k, i) => (
              <Reveal key={k} delay={i * 0.08} className="flex min-h-64 flex-col justify-between border border-bone-50/10 p-8 lg:p-12">
                <span className="font-display text-sm font-bold text-azure-400 tabular">0{i + 1}</span>
                <div className="mt-12">
                  <h2 className="t-display-md">{s.types[k].title}</h2>
                  <p className="mt-4 max-w-md t-body text-bone-100/65">{s.types[k].text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-24">
            <SectionLabel>{p.processTitle}</SectionLabel>
            <div className="mt-12">
              <ProcessSteps steps={s.steps} />
            </div>
            <p className="mt-14 max-w-2xl border-t border-bone-50/10 pt-8 t-small text-stone-400">{s.platformNote}</p>
          </div>
        </div>
      </section>

      <BenefitsSection t={t} />

      {/* Application */}
      <section id="apply" className="scroll-mt-20 border-t border-ink-950/10 bg-bone-50 text-ink-950 [color-scheme:light] section-y">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionLabel tone="light">{t.nav.join}</SectionLabel>
              <h2 className="mt-8 t-display-lg">{p.applyTitle}</h2>
              <p className="mt-6 max-w-sm t-body text-ink-950/70">{p.applyLede}</p>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <MembershipForm
              locale={locale}
              labels={t.forms}
              regions={regions}
              privacyHref={href(locale, routes.privacy)}
              privacyLabel={t.nav.privacy}
            />
          </div>
        </div>
      </section>
    </>
  );
}
