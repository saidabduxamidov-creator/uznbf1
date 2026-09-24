import { cn } from "@/lib/cn";

/** Banner shown on template records so visitors never mistake them for official content. */
export function TemplateNotice({ text, className }: { text: string; className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-3 border border-dashed border-azure-500/40 bg-azure-500/[0.06] px-4 py-3 t-small text-bone-100/80",
        className,
      )}
    >
      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-azure-500" />
      {text}
    </div>
  );
}
