import "server-only";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Video, VideoCategory } from "@/content/types";
import { l } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { parseVideoUrl, type VideoSource } from "@/lib/video";

/** A video resolved for one language, ready for the client gallery. */
export interface VideoItem {
  slug: string;
  title: string;
  category: VideoCategory;
  cover: { src: string; alt: string; focus?: string } | null;
  /** YouTube's own thumbnail, used when no cover was uploaded. */
  thumbnail: string | null;
  coverText: string | null;
  description: string | null;
  date: string | null;
  duration: string | null;
  source: VideoSource;
  vertical: boolean;
}

export const videoCategories: VideoCategory[] = ["competitions", "memorandums", "podcasts", "interviews", "other"];

export function toVideoItems(videos: Video[], locale: Locale): VideoItem[] {
  return videos.flatMap((v) => {
    const source = parseVideoUrl(v.url);
    if (!source) return [];
    const title = l(v.title, locale) ?? "";
    return [
      {
        slug: v.slug,
        title,
        category: v.category,
        cover: v.cover ? { src: v.cover.src, alt: l(v.cover.alt, locale) || title, focus: v.cover.focus } : null,
        thumbnail: source.thumbnail,
        coverText: l(v.coverText, locale) || null,
        description: l(v.description, locale) || null,
        date: formatDate(v.date, locale),
        duration: v.duration,
        source,
        vertical: v.format === "auto" ? source.vertical : v.format === "vertical",
      },
    ];
  });
}

export type MediaLabels = Dictionary["home"]["media"];
