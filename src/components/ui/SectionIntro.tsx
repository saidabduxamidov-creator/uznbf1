import { LineReveal, Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";
import { SectionLabel } from "./SectionLabel";

/**
 * Standard section opening: label, display headline (masked line reveal),
 * optional lede and action. "split" puts the lede in a right-hand column.
 */
export function SectionIntro({
  label,
  title,
  lede,
  action,
  tone = "dark",
  layout = "split",
  size = "xl",
  as = "h2",
  className,
}: {
  label: string;
  title: string | string[];
  lede?: string;
  action?: React.ReactNode;
  tone?: "dark" | "light";
  layout?: "split" | "stack";
  size?: "xl" | "lg";
  as?: "h1" | "h2";
  className?: string;
}) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div
      className={cn(
        "grid gap-5 sm:gap-8",
        layout === "split" && "lg:grid-cols-12 lg:items-end lg:gap-10",
        className,
      )}
    >
      <div className={cn(layout === "split" && "lg:col-span-7")}>
        <SectionLabel tone={tone}>{label}</SectionLabel>
        <LineReveal
          as={as}
          lines={lines}
          className={cn("mt-4 sm:mt-6 lg:mt-8", size === "xl" ? "t-display-xl" : "t-display-lg")}
        />
      </div>
      {(lede || action) && (
        <Reveal
          delay={0.15}
          className={cn(
            "flex flex-col items-start gap-5 sm:gap-8",
            layout === "split" && "lg:col-span-4 lg:col-start-9 lg:pb-2",
          )}
        >
          {lede && (
            <p className={cn("max-w-lg t-lede", tone === "dark" ? "text-bone-100/70" : "text-ink-950/70")}>{lede}</p>
          )}
          {action}
        </Reveal>
      )}
    </div>
  );
}
