import { cn } from "@/lib/cn";

/** Small editorial label: "01 / FEDERATION". The accent tick is the only colour. */
export function SectionLabel({
  children,
  tone = "dark",
  className,
}: {
  children: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 t-label",
        tone === "dark" ? "text-stone-400" : "text-stone-600",
        className,
      )}
    >
      <span aria-hidden className="h-px w-6 bg-azure-500" />
      <span>{children}</span>
    </p>
  );
}
