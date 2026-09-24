import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { GlobeMotif } from "@/components/ui/Motifs";
import { cn } from "@/lib/cn";
import { PageHeroCrumbsOnly } from "./PageHeroCrumbsOnly";

export interface Crumb {
  name: string;
  path: string; // locale-independent, e.g. "/regions"
}

/**
 * Internal page opening. CSS-animated (no hydration wait) so the H1 paints
 * immediately. Emits BreadcrumbList structured data.
 */
export function PageHero({
  locale,
  t,
  label,
  title,
  lede,
  crumbs,
  children,
  size = "xl",
}: {
  locale: Locale;
  t: Dictionary;
  label: string;
  title: string;
  lede?: string | null;
  crumbs: Crumb[];
  children?: React.ReactNode;
  size?: "xl" | "lg";
}) {
  return (
    <section className="grain relative isolate overflow-hidden bg-ink-950 pb-16 pt-[140px] lg:pb-24 lg:pt-[190px]">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 70% at 85% 0%, rgba(243,240,234,0.09), transparent 70%), radial-gradient(30% 50% at 100% 80%, rgba(25,167,203,0.08), transparent 70%)",
          }}
        />
        <div className="absolute -right-[22rem] top-1/2 w-[48rem] -translate-y-1/2 animate-fade-in [animation-duration:2s] lg:-right-40">
          <GlobeMotif className="w-full text-bone-50 opacity-[0.08]" />
        </div>
      </div>
      <div className="shell">
        <PageHeroCrumbsOnly locale={locale} t={t} crumbs={crumbs} />

        <p className="mt-14 flex items-center gap-3 t-label text-stone-400 animate-fade-up lg:mt-20">
          <span aria-hidden className="h-px w-6 bg-azure-500" />
          {label}
        </p>
        <h1
          className={cn(
            "mt-6 max-w-[20ch] [overflow-wrap:anywhere] lg:mt-8",
            size === "xl" ? "t-display-xl" : "t-display-lg",
          )}
        >
          <span className="block overflow-hidden pt-[0.12em] -mt-[0.12em] pb-[0.05em]">
            <span className="block animate-line-up [animation-delay:120ms]">{title}</span>
          </span>
        </h1>
        {lede && (
          <p className="mt-8 max-w-2xl t-lede text-bone-100/70 animate-fade-up [animation-delay:300ms]">{lede}</p>
        )}
        {children && <div className="mt-10 animate-fade-up [animation-delay:400ms]">{children}</div>}
      </div>
    </section>
  );
}
