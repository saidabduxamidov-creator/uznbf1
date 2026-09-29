import { cn } from "@/lib/cn";

/**
 * The Uzbekistan flag's bands laid out as a line: blue, white and green
 * separated by two thin red stripes, in the official 10 : 1 : 8 : 1 : 10
 * proportions. On a light background ("light") the white band gets a faint
 * outline so it still reads as white rather than as a gap.
 */
export function FlagBands({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <>
      <span className="flex-[10] bg-azure-500" />
      <span className="flex-1 bg-crimson-500" />
      <span
        className={cn("flex-[8] bg-bone-50", tone === "light" && "bg-white shadow-[inset_0_0_0_1px_rgba(8,8,8,0.16)]")}
      />
      <span className="flex-1 bg-crimson-500" />
      <span className="flex-[10] bg-verdant-500" />
    </>
  );
}

/** Hairline in the colours and proportions of the Uzbekistan flag. */
export function FlagRule({ className, tone }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span aria-hidden className={cn("flex h-[3px] w-24", className)}>
      <FlagBands tone={tone} />
    </span>
  );
}
