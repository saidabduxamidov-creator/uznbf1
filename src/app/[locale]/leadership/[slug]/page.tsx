import { notFound } from "next/navigation";
import { leaders as allLeaders } from "@/content/leadership";
import { PageHeroCrumbsOnly } from "@/components/layout/PageHeroCrumbsOnly";
import { LeaderCard } from "@/components/leadership/LeaderCards";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { TemplateChip } from "@/components/ui/Chip";
import { ArrowUpRight } from "@/components/ui/icons";
import { Portrait } from "@/components/ui/Portrait";
import { TemplateNotice } from "@/components/ui/TemplateNotice";
import { getLeader, getLeaders, l } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return allLeaders.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/leadership/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const leader = await getLeader(slug);
  if (!leader) return {};
  const title = leader.placeholder ? l(leader.title, locale) : `${l(leader.name, locale)} — ${l(leader.title, locale)}`;
  return buildMetadata({
    locale,
    path: `${routes.leadership}/${slug}`,
    title,
    description: leader.placeholder ? t.pages.leadership.lede : (l(leader.shortBio, locale) ?? undefined),
    noindex: leader.placeholder,
  });
}

function ListBlock({ title, items }: { title: string; items: string[] | null }) {
  if (!items?.length) return null;
  return (
    <div className="border-t border-ink-950/15 pt-6">
      <h2 className="t-label text-stone-600">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-3 t-body text-ink-950/80">
            <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-azure-700" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function LeaderPage({ params }: PageProps<"/[locale]/leadership/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const leader = await getLeader(slug);
  if (!leader) notFound();
  const others = (await getLeaders()).filter((p) => p.slug !== slug);
  const p = t.pages.leadership;
  const name = l(leader.name, locale) ?? l(leader.title, locale);

  return (
    <>
      <section className="grain relative overflow-hidden bg-ink-950 pb-16 pt-[120px] lg:pb-24 lg:pt-[150px]">
        <div className="shell">
          <PageHeroCrumbsOnly
            locale={locale}
            t={t}
            crumbs={[
              { name: t.nav.leadership, path: routes.leadership },
              { name: l(leader.title, locale), path: `${routes.leadership}/${slug}` },
            ]}
          />
          <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="animate-fade-in lg:col-span-5">
              <Portrait
                media={leader.portrait}
                locale={locale}
                tone="dark"
                label={t.common.portraitPending}
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="aspect-[4/5] w-full"
              />
            </div>
            <div className="lg:col-span-7 lg:pb-4">
              <div className="flex flex-wrap items-center gap-3 animate-fade-up">
                <p className="flex items-center gap-3 t-label text-azure-400">
                  <span aria-hidden className="h-px w-6 bg-azure-500" />
                  {l(leader.title, locale)}
                </p>
                {leader.placeholder && <TemplateChip label={t.common.template} className="text-stone-400" />}
              </div>
              <h1 className="mt-6 t-display-xl [overflow-wrap:anywhere]">
                <span className="block overflow-hidden pb-[0.05em]">
                  <span className="block animate-line-up [animation-delay:120ms]">{name}</span>
                </span>
              </h1>
              {leader.shortBio && (
                <p className="mt-8 max-w-xl t-lede text-bone-100/70 animate-fade-up [animation-delay:300ms]">
                  {l(leader.shortBio, locale)}
                </p>
              )}
              {leader.placeholder && <TemplateNotice text={t.common.templateNotice} className="mt-10 max-w-xl" />}
            </div>
          </div>
        </div>
      </section>

      <section className="surface-light section-y">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-7">
            <h2 className="t-display-md">{p.biography}</h2>
            <div className="mt-8 space-y-5 t-lede text-ink-950/75">
              {(l(leader.fullBio, locale) ?? []).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-10 lg:col-span-4 lg:col-start-9">
            <ListBlock title={p.responsibilities} items={l(leader.responsibilities, locale)} />
            <ListBlock title={p.experience} items={l(leader.sportsExperience, locale)} />
            <ListBlock title={p.achievements} items={l(leader.achievements, locale)} />
            {leader.links.length > 0 && (
              <div className="border-t border-ink-950/15 pt-6">
                <h2 className="t-label text-stone-600">{p.links}</h2>
                <ul className="mt-4 space-y-2">
                  {leader.links.map((lnk) => (
                    <li key={lnk.url}>
                      <a href={lnk.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-azure-700">
                        {lnk.label} <ArrowUpRight size={14} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      <section className="surface-light border-t border-ink-950/10 section-y">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="t-display-md">{p.others}</h2>
            <TextLink href={href(locale, routes.leadership)} tone="light">
              {t.nav.leadership}
            </TextLink>
          </div>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {others.map((o) => (
              <li key={o.slug}>
                <LeaderCard leader={o} locale={locale} t={t} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
