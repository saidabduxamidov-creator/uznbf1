import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { JsonLd } from "@/components/layout/JsonLd";
import { AthletesSection } from "@/components/sections/AthletesSection";
import { CompetitionsSection } from "@/components/sections/CompetitionsSection";
import { Hero } from "@/components/sections/Hero";
import { LeadershipSection } from "@/components/sections/LeadershipSection";
import { MediaSection } from "@/components/sections/MediaSection";
import { Mission } from "@/components/sections/Mission";
import { NewsSection } from "@/components/sections/NewsSection";
import { NextCompetition } from "@/components/sections/NextCompetition";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { RegionsSection } from "@/components/sections/RegionsSection";
import {
  getAthletes,
  getCompetitions,
  getLeaders,
  getMediaSlots,
  getNews,
  getNextCompetition,
  getOrganization,
  getPartners,
  getRegions,
  getVideos,
} from "@/lib/content";
import { organizationSchema } from "@/lib/structured-data";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const [leaders, athletes, regions, news, videos, partners, next, competitions, photos, org] = await Promise.all([
    getLeaders(),
    getAthletes(),
    getRegions(),
    getNews(),
    getVideos(),
    getPartners(),
    getNextCompetition(),
    getCompetitions(),
    getMediaSlots(),
    getOrganization(),
  ]);

  return (
    <>
      <JsonLd data={organizationSchema(locale, org)} />
      <Hero locale={locale} t={t} photo={photos.hero} />
      <Mission locale={locale} t={t} />
      <LeadershipSection leaders={leaders} locale={locale} t={t} />
      <NewsSection news={news} locale={locale} t={t} />
      <NextCompetition event={next} locale={locale} t={t} />
      <CompetitionsSection events={competitions} featured={next?.slug} locale={locale} t={t} />
      <AthletesSection athletes={athletes} regions={regions} locale={locale} t={t} />
      <RegionsSection regions={regions} locale={locale} t={t} />
      <MediaSection videos={videos} locale={locale} t={t} />
      <PartnersSection partners={partners} locale={locale} t={t} />
    </>
  );
}
