import Link from "next/link";
import { cn } from "@/lib/cn";

/** Admin design primitives — light, calm, high-legibility. */

export const btn = {
  base: "inline-flex h-10 items-center justify-center gap-2 px-4 text-[13px] font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap",
  primary: "bg-ink-950 text-white hover:bg-azure-700",
  secondary: "border border-ink-950/15 bg-white text-ink-950 hover:border-ink-950/40",
  danger: "border border-crimson-500/30 bg-white text-crimson-500 hover:bg-crimson-500 hover:text-white",
  success: "bg-verdant-700 text-white hover:bg-verdant-500",
  ghost: "text-ink-950/70 hover:text-ink-950 hover:bg-ink-950/5",
};
export const button = (v: keyof typeof btn = "primary", className?: string) => cn(btn.base, btn[v], className);

export const inputClass =
  "block w-full border border-ink-950/15 bg-white px-3 py-2.5 text-[15px] text-ink-950 outline-none transition placeholder:text-stone-500 focus:border-azure-600 focus:ring-2 focus:ring-azure-500/20 aria-[invalid=true]:border-crimson-500";

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-stone-600 hover:text-ink-950">
            ← {back.label}
          </Link>
        )}
        <h1 className="font-display text-[2rem] font-bold uppercase leading-none tracking-[0.01em] text-ink-950 sm:text-[2.4rem]">
          {title}
        </h1>
        {description && <p className="mt-3 max-w-2xl text-[15px] text-stone-600">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ children, className, title, actions }: { children: React.ReactNode; className?: string; title?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn("border border-ink-950/10 bg-white", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-4 border-b border-ink-950/10 px-5 py-3.5">
          {title && <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-950/70">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const tones = {
  gray: "bg-ink-950/[0.06] text-ink-950/70",
  blue: "bg-azure-500/12 text-azure-700",
  green: "bg-verdant-500/15 text-verdant-700",
  red: "bg-crimson-500/10 text-crimson-500",
  amber: "bg-[#f5b301]/20 text-[#8a5a00]",
  dark: "bg-ink-950 text-white",
};
export type BadgeTone = keyof typeof tones;

export function Badge({ children, tone = "gray" }: { children: React.ReactNode; tone?: BadgeTone }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.08em]", tones[tone])}>
      {children}
    </span>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span aria-hidden className="grid size-12 place-items-center border border-dashed border-ink-950/20 text-xl text-ink-950/30">
        ∅
      </span>
      <p className="mt-5 text-[15px] font-semibold text-ink-950">{title}</p>
      {text && <p className="mt-1.5 max-w-sm text-[14px] text-stone-600">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">{children}</table>
    </div>
  );
}
export const th = "border-b border-ink-950/10 bg-ink-950/[0.02] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-600";
export const td = "border-b border-ink-950/[0.06] px-4 py-3 align-middle";

/** Filter tabs rendered as links (work without JavaScript). */
export function FilterTabs({ items }: { items: Array<{ label: string; href: string; active: boolean; count?: number }> }) {
  return (
    <nav className="flex flex-wrap gap-1 border-b border-ink-950/10 px-3 pt-2">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={it.active ? "page" : undefined}
          className={cn(
            "-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-[13px] font-semibold transition-colors",
            it.active ? "border-ink-950 text-ink-950" : "border-transparent text-stone-600 hover:text-ink-950",
          )}
        >
          {it.label}
          {it.count != null && (
            <span className={cn("min-w-5 px-1.5 text-center text-[11px] leading-5", it.active ? "bg-ink-950 text-white" : "bg-ink-950/[0.07]")}>
              {it.count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export function SearchForm({
  defaultValue,
  placeholder,
  hidden,
  submitLabel,
}: {
  defaultValue?: string;
  placeholder: string;
  hidden?: Record<string, string | undefined>;
  submitLabel: string;
}) {
  return (
    <form className="flex gap-2 p-3" role="search">
      {Object.entries(hidden ?? {}).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <input name="q" defaultValue={defaultValue} placeholder={placeholder} className={cn(inputClass, "h-10 py-0")} aria-label={placeholder} />
      <button className={button("secondary")}>{submitLabel}</button>
    </form>
  );
}

export function Pagination({
  page,
  pages,
  hrefFor,
  labels,
}: {
  page: number;
  pages: number;
  hrefFor: (p: number) => string;
  labels: { prev: string; next: string };
}) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 text-[13px] text-stone-600">
      <span>
        {page} / {pages}
      </span>
      <div className="flex gap-2">
        {page > 1 && (
          <Link className={button("secondary", "h-8")} href={hrefFor(page - 1)}>
            {labels.prev}
          </Link>
        )}
        {page < pages && (
          <Link className={button("secondary", "h-8")} href={hrefFor(page + 1)}>
            {labels.next}
          </Link>
        )}
      </div>
    </div>
  );
}

export function fmtDateTime(d: Date | string | null) {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("uz-Latn-UZ", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tashkent" }).format(date);
}
export function fmtDate(d: string | null) {
  if (!d) return "—";
  const [y, m, day] = d.split("-");
  return `${day}.${m}.${y}`;
}
