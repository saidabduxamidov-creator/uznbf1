import { cn } from "@/lib/cn";

type ChipTone = "neutral" | "azure" | "verdant" | "muted" | "outline";

const tones: Record<ChipTone, string> = {
  neutral: "bg-bone-50/10 text-bone-50",
  azure: "bg-azure-500/12 text-azure-400 ring-1 ring-inset ring-azure-500/30",
  verdant: "bg-verdant-500/12 text-verdant-400 ring-1 ring-inset ring-verdant-500/30",
  muted: "text-stone-400 ring-1 ring-inset ring-stone-500/40",
  outline: "text-current ring-1 ring-inset ring-current/25",
};

export function Chip({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  tone?: ChipTone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-2 px-2.5 text-[0.66rem] font-semibold uppercase leading-none tracking-[0.16em]",
        tones[tone],
        className,
      )}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/** Marks template records so they are never mistaken for official content. */
export function TemplateChip({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center border border-dashed border-current/40 px-2 text-[0.62rem] font-semibold uppercase leading-none tracking-[0.18em] opacity-70",
        className,
      )}
    >
      {label}
    </span>
  );
}
