import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { leaders as allLeaders } from "@/content/leadership";
import type { Leader } from "@/content/types";
import { JsonLd } from "@/components/layout/JsonLd";
import { PageHeroCrumbsOnly } from "@/components/layout/PageHeroCrumbsOnly";
import { LeaderProfileCard } from "@/components/leadership/LeaderProfileCard";
import { Reveal } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { TemplateChip } from "@/components/ui/Chip";
import { FlagRule } from "@/components/ui/FlagRule";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { Portrait } from "@/components/ui/Portrait";
import { TemplateNotice } from "@/components/ui/TemplateNotice";
import { getLeader, getLeaders, l } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { absoluteUrl, href, routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";
import { organizationSchema } from "@/lib/structured-data";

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
    image: leader.portrait?.src,
  });
}

/** Detail sections in display order; each renders only if the field has content. */
const SECTIONS = [
  ["professionalExperience", "professionalExperience"],
  ["sportsExperience", "experience"],
  ["coachingExperience", "coachingExperience"],
  ["nationalTeamResponsibility", "nationalTeam"],
  ["judgingExperience", "judgingExperience"],
  ["responsibilities", "responsibilities"],
  ["achievements", "achievements"],
  ["qualifications", "qualifications"],
] as const satisfies ReadonlyArray<readonly [keyof Leader, string]>;

function ListBlock({ title, items, index }: { title: string; items: string[]; index: number }) {
  return (
    <section className="grid gap-4 border-t border-ink-950/15 py-7 sm:grid-cols-[3rem_1fr]">
      <span className="font-display text-sm font-bold text-azure-700 tabular">{String(index).padStart(2, "0")}</span>
      <div>
        <h2 className="t-label text-stone-600">{title}</h2>
        <ul className="mt-4 space-y-2.5">
          {items.map((it, i) => (
            <li key={i} className="flex gap-3 t-body text-ink-950/85">
              <span aria-hidden className="mt-[0.8em] h-px w-3 shrink-0 bg-azure-700" />
              {it}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default async function LeaderPage({ params }: PageProps<"/[locale]/leadership/[slug]">) {
  const { locale, t } = await resolveLocale(params);
  const { slug } = await params;
  const leader = await getLeader(slug);
  if (!leader) notFound();
  const all = await getLeaders();
  const others = all.filter((p) => p.slug !== slug);
  const p = t.pages.leadership;
  const name = l(leader.name, locale) ?? l(leader.title, locale);
  const title = l(leader.title, locale);
  const specialization = l(leader.specialization, locale);
  const fullBio = l(leader.fullBio, locale) ?? [];

  const sections = SECTIONS.map(([field, labelKey]) => ({
    title: p[labelKey],
    items: l(leader[field] as Leader["achievements"], locale) ?? [],
  })).filter((s) => s.items.length > 0);

  const quickFacts: Array<[string, string]> = [];
  if (leader.yearsOfExperience) quickFacts.push([p.yearsOfExperience, leader.yearsOfExperience]);
  if (specialization) quickFacts.push([p.specialization, specialization]);

  return (
    <>
      {!leader.placeholder && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name,
            jobTitle: title,
            url: absoluteUrl(`/${locale}${routes.leadership}/${slug}`),
            ...(leader.portrait ? { image: absoluteUrl(leader.portrait.src) } : {}),
            worksFor: organizationSchema(locale),
            ...(leader.links.length ? { sameAs: leader.links.map((x) => x.url) } : {}),
          }}
        />
      )}

      {/* ---------- Hero ---------- */}
      <section className="grain relative overflow-hidden bg-ink-950 pb-16 pt-[120px] lg:pb-24 lg:pt-[150px]">
        <div className="shell">
          <PageHeroCrumbsOnly
            locale={locale}
            t={t}
            crumbs={[
              { name: t.nav.leadership, path: routes.leadership },
              { name: title, path: `${routes.leadership}/${slug}` },
            ]}
          />
          <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:items-end lg:gap-14">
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
            <div className="lg:col-span-7 lg:pb-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 animate-fade-up">
                <span className="font-display text-sm font-bold tracking-[0.2em] text-stone-500 tabular">
                  0{leader.order} / 0{all.length}
                </span>
                <FlagRule className="w-12" />
                {leader.placeholder && <TemplateChip label={t.common.template} className="text-stone-400" />}
              </div>
              <p className="mt-10 t-label text-azure-400 animate-fade-up [animation-delay:80ms]">{title}</p>
              {leader.subtitle && (
                <p className="mt-2 t-small text-stone-400 animate-fade-up [animation-delay:80ms]">{l(leader.subtitle, locale)}</p>
              )}
              <h1 className="mt-5 t-display-xl [overflow-wrap:anywhere]">
                <span className="block overflow-hidden pb-[0.05em]">
                  <span className="block animate-line-up [animation-delay:140ms]">{name}</span>
                </span>
              </h1>
              {leader.shortBio && (
                <p className="mt-8 max-w-2xl t-lede text-bone-100/75 animate-fade-up [animation-delay:300ms]">
                  {l(leader.shortBio, locale)}
                </p>
              )}
              {quickFacts.length > 0 && (
                <dl className="mt-10 grid border-t border-bone-50/10 animate-fade-up [animation-delay:400ms] sm:grid-cols-2 sm:gap-x-6">
                  {quickFacts.map(([k, v]) => (
                    <div key={k} className="border-b border-bone-50/10 py-4">
                      <dt className="t-label text-stone-500">{k}</dt>
                      <dd className="mt-2 text-lg text-bone-50">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {leader.placeholder && <TemplateNotice text={t.common.templateNotice} className="mt-10 max-w-2xl" />}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Biography & details ---------- */}
      {(fullBio.length > 0 || sections.length > 0 || leader.links.length > 0) && (
        <section className="surface-light section-y">
          <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
            {fullBio.length > 0 && (
              <Reveal className="lg:col-span-6">
                <h2 className="t-display-md">{p.biography}</h2>
                <div className="mt-8 space-y-5 t-lede text-ink-950/75">
                  {fullBio.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
                {leader.role === "head-coach" && (
                  <Link
                    href={href(locale, routes.athletes)}
                    className="mt-10 inline-flex items-center gap-3 border border-ink-950/20 px-5 py-4 t-nav font-semibold transition-colors hover:border-ink-950"
                  >
                    <span aria-hidden className="size-2 bg-verdant-500" />
                    {p.nationalTeamLink}
                    <ArrowRight size={16} />
                  </Link>
                )}
              </Reveal>
            )}
            <Reveal delay={0.1} className={fullBio.length > 0 ? "lg:col-span-5 lg:col-start-8" : "lg:col-span-8"}>
              {sections.map((s, i) => (
                <ListBlock key={s.title} title={s.title} items={s.items} index={i + 1} />
              ))}
              {leader.links.length > 0 && (
                <section className="border-t border-ink-950/15 py-7">
                  <h2 className="t-label text-stone-600">{p.links}</h2>
                  <ul className="mt-4 flex flex-wrap gap-3">
                    {leader.links.map((lnk) => (
                      <li key={lnk.url}>
                        <a
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 border border-ink-950/20 px-3 py-2 t-small hover:border-ink-950"
                        >
                          {lnk.label} <ArrowUpRight size={14} />
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* ---------- Gallery (only if provided) ---------- */}
      {leader.gallery.length > 0 && (
        <section className="bg-ink-950 section-y">
          <div className="shell">
            <h2 className="t-display-md">{p.gallery}</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {leader.gallery.map((img) => (
                <li key={img.src} className="relative aspect-[4/3] overflow-hidden bg-ink-800">
                  <Image
                    src={img.src}
                    alt={img.alt[locale]}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                    style={img.focus ? { objectPosition: img.focus } : undefined}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ---------- Other leadership ---------- */}
      <section className="surface-light border-t border-ink-950/10 section-y">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="t-display-md">{p.others}</h2>
            <TextLink href={href(locale, routes.leadership)} tone="light">
              {t.nav.leadership}
            </TextLink>
          </div>
          <ul className="mt-12 grid gap-x-6 gap-y-16 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
            {others.map((o) => (
              <li key={o.slug}>
                <LeaderProfileCard leader={o} locale={locale} t={t} total={all.length} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
