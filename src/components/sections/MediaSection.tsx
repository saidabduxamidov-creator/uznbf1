import { after } from "next/server";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Video } from "@/content/types";
import { toVideoItems } from "@/components/media/items";
import { VideoGallery } from "@/components/media/VideoGallery";
import { TextLink } from "@/components/ui/Button";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { href, routes } from "@/lib/paths";
import { ensureVideoCovers } from "@/lib/server/videoCovers";

/**
 * Homepage media: the latest videos (competitions, memorandum signings,
 * podcasts, interviews) as a row of vertical cards. Videos are added in
 * Admin → Videolar; until then the row shows one empty card per category.
 */
export function MediaSection({ videos, locale, t }: { videos: Video[]; locale: Locale; t: Dictionary }) {
  const s = t.home.media;
  const items = toVideoItems(videos, locale).slice(0, 12);
  // Instagram links without a cover get the post's own image in the background.
  if (items.some((v) => v.source.platform === "instagram" && !v.cover)) after(() => ensureVideoCovers());
  return (
    <section id="media" className="anchor-section grain relative overflow-hidden border-t border-bone-50/[0.08] bg-ink-950 section-y">
      <div className="shell">
        <SectionIntro
          label={s.label}
          title={s.title}
          lede={s.lede}
          size="lg"
          action={items.length > 0 ? <TextLink href={href(locale, routes.media)}>{s.cta}</TextLink> : undefined}
        />
      </div>
      <div className="mt-10 sm:mt-14 lg:mt-20">
        <VideoGallery videos={items} labels={s} locale={locale} layout="rail" />
      </div>
    </section>
  );
}
