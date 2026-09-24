import { cn } from "@/lib/cn";

/**
 * Line-drawn globe — echoes the meridians of the UZNBF emblem.
 * Pure geometry; decorative only.
 */
export function GlobeMotif({ className }: { className?: string }) {
  const r = 500;
  const meridians = [0.18, 0.42, 0.66, 0.86];
  const parallels = [-0.62, -0.3, 0, 0.3, 0.62];
  return (
    <svg viewBox="-510 -510 1020 1020" className={cn("pointer-events-none", className)} aria-hidden fill="none">
      <g stroke="currentColor" vectorEffect="non-scaling-stroke">
        <circle r={r} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1={-r} x2="0" y2={r} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {meridians.map((k) => (
          <ellipse key={k} rx={r * k} ry={r} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        {parallels.map((k) => {
          const y = r * k;
          const x = Math.sqrt(r * r - y * y);
          return <line key={k} x1={-x} y1={y} x2={x} y2={y} strokeWidth="1" vectorEffect="non-scaling-stroke" />;
        })}
      </g>
    </svg>
  );
}

/** Eight-pointed star — the geometric emblem above the UZNBF globe, and a classic motif of Uzbek architecture. */
export function Octagram({ className, strokeWidth = 1 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="-100 -100 200 200" className={cn("pointer-events-none", className)} aria-hidden fill="none">
      <g stroke="currentColor" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke">
        <rect x="-70" y="-70" width="140" height="140" vectorEffect="non-scaling-stroke" />
        <rect x="-70" y="-70" width="140" height="140" transform="rotate(45)" vectorEffect="non-scaling-stroke" />
        <circle r="44" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/** Tileable girih-style lattice of eight-pointed stars, used as a quiet texture. */
export function GirihPattern({ id, className }: { id: string; className?: string }) {
  return (
    <svg className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} aria-hidden>
      <defs>
        <pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.75">
            <rect x="28" y="28" width="40" height="40" />
            <rect x="28" y="28" width="40" height="40" transform="rotate(45 48 48)" />
            <path d="M0 48h20M76 48h20M48 0v20M48 76v20" />
            <path d="M0 0l14 14M96 0 82 14M0 96l14-14M96 96 82 82" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
