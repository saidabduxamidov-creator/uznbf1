import Image from "next/image";

import { editorialPhotos } from "@/lib/editorial-photography";
import type { Locale } from "@/i18n/config";
import type { MediaAsset } from "@/content/types";
import { cn } from "@/lib/cn";
import { FallbackImage } from "./FallbackImage";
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
    const src = editorial?.src ?? media.src;
    const ImageTag = editorial ? FallbackImage : Image;
    return (
      <div
        className={cn("relative isolate overflow-hidden bg-ink-800", className)}
        style={editorial ? { backgroundImage: `url("${media.src}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      >
        {/* External photos step aside if they fail, uncovering the local cover behind them. */}
        <ImageTag
          src={src}
          alt={editorial?.alt[locale] ?? media.alt[locale]}
          fill
          unoptimized={!!editorial}
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          style={editorial?.focus || media.focus ? { objectPosition: editorial?.focus ?? media.focus } : undefined}
        />
        {editorial && <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/45 via-transparent to-transparent" />}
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
