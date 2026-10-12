import Image from "next/image";

/** Documentary photography; illustrative, not claimed to depict the named event. */
const editorialPhotos: Record<string, { src: string; credit: string }> = {
  "/media/competitions/inba-pnba-natural-olympia-2026.webp": { src: "https://commons.wikimedia.org/wiki/Special:FilePath/Bodybuilding%2C%20shaping%20a%20competitive%20spirit%20161104-M-WY908-001.jpg", credit: "U.S. Marine Corps / Wikimedia Commons (public domain)" },
  "/media/competitions/inba-pnba-world-cup-2026.webp": { src: "https://commons.wikimedia.org/wiki/Special:FilePath/Bodybuilding%2C%20shaping%20a%20competitive%20spirit%20161104-M-WY908-002.jpg", credit: "U.S. Marine Corps / Wikimedia Commons (public domain)" },
  "/media/competitions/inba-pnba-european-championships-2026.webp": { src: "https://commons.wikimedia.org/wiki/Special:FilePath/Bodybuilding%2C%20shaping%20a%20competitive%20spirit%20161104-M-WY908-001.jpg", credit: "U.S. Marine Corps / Wikimedia Commons (public domain)" },
  "/media/news/what-is-natural-bodybuilding.webp": { src: "https://commons.wikimedia.org/wiki/Special:FilePath/Bodybuilding%2C%20shaping%20a%20competitive%20spirit%20161104-M-WY908-001.jpg", credit: "U.S. Marine Corps / Wikimedia Commons (public domain)" },
  "/media/news/preparing-for-your-first-competition.webp": { src: "https://commons.wikimedia.org/wiki/Special:FilePath/Bodybuilding%2C%20shaping%20a%20competitive%20spirit%20161104-M-WY908-002.jpg", credit: "U.S. Marine Corps / Wikimedia Commons (public domain)" },
};
import type { Locale } from "@/i18n/config";
import type { MediaAsset } from "@/content/types";
import { cn } from "@/lib/cn";
import { GirihPattern, Octagram } from "./Motifs";

/**
 * Art-directed image slot.
 * With a MediaAsset: optimised responsive image.
 * Without: a designed placeholder (lit surface, girih texture) so
 * layouts read as intentional until real photography is supplied.
 */
export function MediaFrame({
  media,
  locale,
  className,
  sizes = "100vw",
  priority = false,
  tone = "dark",
  patternId,
}: {
  media: MediaAsset | null;
  locale: Locale;
  className?: string;
  sizes?: string;
  priority?: boolean;
  tone?: "dark" | "light";
  patternId: string;
}) {
  if (media) {
    const editorial = editorialPhotos[media.src];
    return (
      <div className={cn("relative overflow-hidden bg-ink-800", className)}>
        <Image
          src={editorial?.src ?? media.src}
          alt={media.alt[locale]}
          fill
          unoptimized={!!editorial}
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
          style={media.focus ? { objectPosition: media.focus } : undefined}
        />
        {editorial && (
          <span className="absolute bottom-2 right-2 max-w-[85%] rounded-sm bg-ink-950/75 px-2 py-1 text-right text-[10px] leading-tight text-bone-50/85 backdrop-blur-sm">
            Illustrative photo · {editorial.credit}
          </span>
        )}
      </div>
    );
  }

  const dark = tone === "dark";
  return (
    <div
      aria-hidden
      className={cn(
        "relative overflow-hidden",
        dark ? "bg-ink-850 text-bone-50" : "bg-bone-200 text-ink-950",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: dark
            ? "radial-gradient(90% 70% at 70% 0%, rgba(243,240,234,0.10), transparent 60%), radial-gradient(60% 50% at 10% 100%, rgba(25,167,203,0.07), transparent 70%)"
            : "radial-gradient(90% 70% at 70% 0%, rgba(255,255,255,0.7), transparent 60%)",
        }}
      />
      <GirihPattern id={patternId} className={dark ? "opacity-[0.05]" : "opacity-[0.07]"} />
      <Octagram
        className={cn(
          "absolute left-1/2 top-1/2 w-[46%] max-w-64 -translate-x-1/2 -translate-y-1/2",
          dark ? "opacity-[0.12]" : "opacity-[0.14]",
        )}
      />
    </div>
  );
}
