import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { JsonLd } from "@/components/layout/JsonLd";
import { AthletesSection } from "@/components/sections/AthletesSection";
import { BenefitsSection } from "@/components/sections/BenefitsSection";
import { CompetitionLevels } from "@/components/sections/CompetitionLevels";
import { EducationSection } from "@/components/sections/EducationSection";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { LeadershipSection } from "@/components/sections/LeadershipSection";
import { MembershipSection } from "@/components/sections/MembershipSection";
import { Mission } from "@/components/sections/Mission";
import { NewsSection } from "@/components/sections/NewsSection";
import { NextCompetition } from "@/components/sections/NextCompetition";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { RegionsSection } from "@/components/sections/RegionsSection";
import { Statement } from "@/components/sections/Statement";
import {
  getAthletes,
  getLeaderByRole,
  getLeaders,
  getMediaSlots,
  getNews,
  getNextCompetition,
  getOrganization,
  getPartners,
  getRegions,
} from "@/lib/content";
import { organizationSchema } from "@/lib/structured-data";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const [leaders, athletes, regions, news, partners, next, headCoach, photos, org] = await Promise.all([
    getLeaders(),
    getAthletes(),
    getRegions(),
    getNews(),
    getPartners(),
    getNextCompetition(),
    getLeaderByRole("head-coach"),
    getMediaSlots(),
    getOrganization(),
  ]);

  return (
    <>
      <JsonLd data={organizationSchema(locale, org)} />
      <Hero locale={locale} t={t} photo={photos.hero} />
      <Mission locale={locale} t={t} />
      <Statement locale={locale} t={t} photo={photos.statement} />
      <NextCompetition event={next} locale={locale} t={t} />
      <CompetitionLevels locale={locale} t={t} />
      <LeadershipSection leaders={leaders} locale={locale} t={t} />
      <AthletesSection athletes={athletes} regions={regions} headCoach={headCoach} locale={locale} t={t} />
      <MembershipSection locale={locale} t={t} />
      <BenefitsSection t={t} />
      <RegionsSection regions={regions} locale={locale} t={t} />
      <EducationSection locale={locale} t={t} />
      <NewsSection news={news} locale={locale} t={t} />
      <PartnersSection partners={partners} locale={locale} t={t} />
      <FinalCta locale={locale} t={t} photo={photos.finalCta} />
    </>
  );
}
