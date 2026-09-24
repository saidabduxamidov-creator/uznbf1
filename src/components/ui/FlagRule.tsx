import { cn } from "@/lib/cn";

/** Hairline in the proportions of the Uzbekistan flag's colour bands. */
export function FlagRule({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-[3px] w-24", className)}>
      <span className="flex-[5] bg-azure-500" />
      <span className="flex-1 bg-crimson-500" />
      <span className="flex-[5] bg-verdant-500" />
    </span>
  );
}
