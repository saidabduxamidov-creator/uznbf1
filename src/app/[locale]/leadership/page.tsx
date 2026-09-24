import { PageHero } from "@/components/layout/PageHero";
import { LeadershipShowcase } from "@/components/leadership/LeadershipShowcase";
import { getLeaders } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/leadership">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.leadership, title: t.pages.leadership.title, description: t.pages.leadership.lede });
}

export default async function LeadershipPage({ params }: PageProps<"/[locale]/leadership">) {
  const { locale, t } = await resolveLocale(params);
  const leaders = await getLeaders();
  return (
    <>
      <PageHero
        locale={locale}
        t={t}
        label={t.pages.leadership.label}
        title={t.pages.leadership.title}
        lede={t.pages.leadership.lede}
        crumbs={[{ name: t.nav.leadership, path: routes.leadership }]}
      />
      <section className="surface-light section-y">
        <div className="shell">
          <h2 className="sr-only">{t.pages.leadership.title}</h2>
          <LeadershipShowcase leaders={leaders} locale={locale} t={t} />
          <p className="mt-16 max-w-2xl border-t border-ink-950/10 pt-8 t-small text-stone-600">
            {t.home.leadership.lede}
          </p>
        </div>
      </section>
    </>
  );
}
