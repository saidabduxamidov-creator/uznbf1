import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { MediaAsset } from "@/content/types";
import { cn } from "@/lib/cn";

/**
 * Leadership / athlete portrait. Falls back to a neutral head-and-shoulders
 * silhouette under studio light — clearly a placeholder, never a fake person.
 */
export function Portrait({
  media,
  locale,
  label,
  tone = "light",
  sizes,
  priority,
  className,
  compactLabel = false,
}: {
  compactLabel?: boolean;
  media: MediaAsset | null;
  locale: Locale;
  label: string;
  tone?: "dark" | "light";
  sizes: string;
  priority?: boolean;
  className?: string;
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
          className="object-cover grayscale-[15%] transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
          style={{ objectPosition: media.focus ?? "50% 25%" }}
        />
      </div>
    );
  }

  const dark = tone === "dark";
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn("relative overflow-hidden", dark ? "bg-ink-800" : "bg-bone-200", className)}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: dark
            ? "radial-gradient(70% 55% at 50% 22%, rgba(243,240,234,0.16), transparent 70%), radial-gradient(40% 30% at 50% 100%, rgba(25,167,203,0.10), transparent 70%)"
            : "radial-gradient(70% 55% at 50% 22%, rgba(255,255,255,0.85), transparent 70%)",
        }}
      />
      <svg
        viewBox="0 0 200 250"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden
        className="absolute inset-x-0 bottom-0 mx-auto h-[82%] w-auto transition-transform duration-[1.2s] ease-out group-hover:scale-[1.02]"
      >
        <defs>
          <linearGradient id={`pg-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={dark ? "#3a3a3a" : "#cfc9bd"} />
            <stop offset="1" stopColor={dark ? "#1f1f1f" : "#bfb8aa"} />
          </linearGradient>
        </defs>
        <g fill={`url(#pg-${tone})`}>
          <ellipse cx="100" cy="82" rx="33" ry="40" />
          <path d="M86 116h28l4 20c26 6 52 16 64 34 8 12 10 50 10 80H8c0-30 2-68 10-80 12-18 38-28 64-34z" />
        </g>
      </svg>
      {label && <span
        className={cn(
          "absolute left-4 top-4 text-[0.6rem] font-medium uppercase tracking-[0.2em]",
          compactLabel && "max-sm:hidden",
          dark ? "text-bone-50/35" : "text-ink-950/40",
        )}
      >
        {label}
      </span>}
    </div>
  );
}
