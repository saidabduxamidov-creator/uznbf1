import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";

/** Four-step admission process with a connecting hairline. */
export function ProcessSteps({
  steps,
  tone = "dark",
}: {
  steps: Array<{ title: string; text: string }>;
  tone?: "dark" | "light";
}) {
  const dark = tone === "dark";
  return (
    <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      <span
        aria-hidden
        className={cn("absolute left-0 right-0 top-[1.05rem] hidden h-px lg:block", dark ? "bg-bone-50/10" : "bg-ink-950/10")}
      />
      {steps.map((step, i) => (
        <li key={step.title} className="relative">
          <Reveal delay={i * 0.1}>
            <span
              className={cn(
                "relative grid size-9 place-items-center font-display text-sm font-bold tabular",
                i === 0
                  ? "bg-azure-500 text-ink-950"
                  : dark
                    ? "bg-ink-800 text-bone-50 ring-1 ring-inset ring-bone-50/15"
                    : "bg-bone-50 text-ink-950 ring-1 ring-inset ring-ink-950/15",
              )}
            >
              0{i + 1}
            </span>
            <h3 className="mt-6 t-display-sm">{step.title}</h3>
            <p className={cn("mt-3 max-w-xs t-small", dark ? "text-bone-100/60" : "text-ink-950/60")}>{step.text}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
