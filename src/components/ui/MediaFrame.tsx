import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { MediaAsset } from "@/content/types";
import { cn } from "@/lib/cn";
import { GirihPattern, Octagram } from "./Motifs";

/**
 * Art-directed image slot.
 * With a MediaAsset: optimised responsive image.
 * Without: a designed placeholder (lit surface, girih texture, caption) so
 * layouts read as intentional until real photography is supplied.
 */
export function MediaFrame({
  media,
  locale,
  caption,
  className,
  sizes = "100vw",
  priority = false,
  tone = "dark",
  index,
  patternId,
}: {
  media: MediaAsset | null;
  locale: Locale;
  caption?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  tone?: "dark" | "light";
  index?: string;
  patternId: string;
}) {
  if (media) {
    return (
      <div className={cn("relative overflow-hidden bg-ink-800", className)}>
        <Image
          src={media.src}
          alt={media.alt[locale]}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
          style={media.focus ? { objectPosition: media.focus } : undefined}
        />
      </div>
    );
  }

  const dark = tone === "dark";
  return (
    <div
      role="img"
      aria-label={caption}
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
      {index && (
        <span
          aria-hidden
          className={cn(
            "absolute left-5 top-4 font-display text-5xl font-extrabold leading-none tabular",
            dark ? "text-bone-50/15" : "text-ink-950/15",
          )}
        >
          {index}
        </span>
      )}
      {caption && (
        <span
          className={cn(
            "absolute bottom-4 left-5 right-5 text-[0.62rem] font-medium uppercase tracking-[0.2em]",
            dark ? "text-bone-50/35" : "text-ink-950/40",
          )}
        >
          {caption}
        </span>
      )}
    </div>
  );
}
