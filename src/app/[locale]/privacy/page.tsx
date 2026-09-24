import { PageHero } from "@/components/layout/PageHero";
import { TemplateNotice } from "@/components/ui/TemplateNotice";
import { resolveLocale } from "@/lib/page";
import { routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.privacy, title: t.pages.privacy.title, description: t.pages.privacy.lede });
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.privacy;
  return (
    <>
      <PageHero locale={locale} t={t} label={p.label} title={p.title} lede={p.lede} size="lg" crumbs={[{ name: t.nav.privacy, path: routes.privacy }]}>
        <TemplateNotice text={p.draft} className="max-w-xl" />
      </PageHero>
      <section className="surface-light section-y">
        <div className="shell">
          <div className="mx-auto max-w-3xl">
            {p.sections.map((s, i) => (
              <section key={s.title} className="grid gap-4 border-t border-ink-950/15 py-10 sm:grid-cols-[4rem_1fr]">
                <span className="font-display text-sm font-bold text-azure-700 tabular">0{i + 1}</span>
                <div>
                  <h2 className="t-display-sm">{s.title}</h2>
                  <div className="mt-4 space-y-4 t-body text-ink-950/75">
                    {s.text.map((para, j) => (
                      <p key={j}>{para}</p>
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
