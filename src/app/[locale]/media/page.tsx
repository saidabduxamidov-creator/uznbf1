import { after } from "next/server";
import { PageHero } from "@/components/layout/PageHero";
import { toVideoItems } from "@/components/media/items";
import { VideoGallery } from "@/components/media/VideoGallery";
import { getVideos } from "@/lib/content";
import { resolveLocale } from "@/lib/page";
import { routes } from "@/lib/paths";
import { buildMetadata } from "@/lib/seo";
import { ensureVideoCovers } from "@/lib/server/videoCovers";

export async function generateMetadata({ params }: PageProps<"/[locale]/media">) {
  const { locale, t } = await resolveLocale(params);
  return buildMetadata({ locale, path: routes.media, title: t.pages.media.title, description: t.pages.media.lede });
}

export default async function MediaPage({ params }: PageProps<"/[locale]/media">) {
  const { locale, t } = await resolveLocale(params);
  const p = t.pages.media;
  const videos = toVideoItems(await getVideos(), locale);
  if (videos.some((v) => v.source.platform === "instagram" && !v.cover)) after(() => ensureVideoCovers());
  return (
    <>
      <PageHero locale={locale} t={t} label={p.label} title={p.title} lede={p.lede} crumbs={[{ name: t.nav.media, path: routes.media }]} />
      <section className="bg-ink-950 pb-[var(--section-y)]">
        <h2 className="sr-only">{p.title}</h2>
        <div className="shell">
          <div className="mb-12 border-t border-bone-50/10 lg:mb-16" />
        </div>
        <VideoGallery videos={videos} labels={t.home.media} locale={locale} layout="grid" />
      </section>
    </>
  );
}
