import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ArrowRight } from "./icons";

type Variant = "primary" | "secondary" | "inverse";
type Tone = "dark" | "light";
type Size = "md" | "sm";

const variants: Record<Variant, Record<Tone, string>> = {
  // Solid accent — the single strongest call to action on a surface.
  primary: {
    dark: "bg-azure-500 text-ink-950 hover:bg-bone-50",
    light: "bg-ink-950 text-bone-50 hover:bg-azure-700",
  },
  // Outlined, quiet.
  secondary: {
    dark: "border border-bone-50/30 text-bone-50 hover:border-bone-50 hover:bg-bone-50/[0.04]",
    light: "border border-ink-950/25 text-ink-950 hover:border-ink-950 hover:bg-ink-950/[0.03]",
  },
  // Solid neutral — used on accent or photographic backgrounds.
  inverse: {
    dark: "bg-bone-50 text-ink-950 hover:bg-azure-500",
    light: "bg-ink-950 text-bone-50 hover:bg-ink-700",
  },
};

const sizes: Record<Size, string> = {
  md: "min-h-13 py-3 px-7 gap-4",
  sm: "min-h-10 py-2 px-4.5 gap-3",
};

export function buttonClass({
  variant = "primary",
  tone = "dark",
  size = "md",
  className,
}: { variant?: Variant; tone?: Tone; size?: Size; className?: string } = {}) {
  return cn(
    "group/btn inline-flex max-w-full shrink items-center justify-center text-center t-nav font-semibold sm:shrink-0 sm:whitespace-nowrap",
    "transition-[background-color,border-color,color] duration-300 ease-out",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant][tone],
    sizes[size],
    className,
  );
}

function Label({ children, arrow }: { children: ReactNode; arrow: boolean }) {
  return (
    <>
      <span>{children}</span>
      {arrow && (
        <ArrowRight
          size={16}
          className="-mr-1 transition-transform duration-300 ease-out group-hover/btn:translate-x-1"
        />
      )}
    </>
  );
}

type LinkProps = ComponentProps<typeof Link> & {
  variant?: Variant;
  tone?: Tone;
  size?: Size;
  arrow?: boolean;
};

export function ButtonLink({ variant, tone, size, arrow = true, className, children, ...props }: LinkProps) {
  return (
    <Link className={buttonClass({ variant, tone, size, className })} {...props}>
      <Label arrow={arrow}>{children}</Label>
    </Link>
  );
}

type BtnProps = ComponentProps<"button"> & { variant?: Variant; tone?: Tone; size?: Size; arrow?: boolean };

export function Button({ variant, tone, size, arrow = false, className, children, ...props }: BtnProps) {
  return (
    <button className={buttonClass({ variant, tone, size, className })} {...props}>
      <Label arrow={arrow}>{children}</Label>
    </button>
  );
}

/** Text call-to-action: label + arrow with an underline that draws in on hover. */
export function TextLink({
  className,
  children,
  tone = "dark",
  ...props
}: ComponentProps<typeof Link> & { tone?: Tone }) {
  return (
    <Link
      className={cn(
        "group/tl inline-flex items-center gap-3 t-nav font-semibold",
        tone === "dark" ? "text-bone-50" : "text-ink-950",
        className,
      )}
      {...props}
    >
      <span className="relative py-1">
        {children}
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-0 bottom-0 h-px origin-left scale-x-100 transition-transform duration-500 ease-out group-hover/tl:scale-x-0",
            tone === "dark" ? "bg-bone-50/40" : "bg-ink-950/30",
          )}
        />
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-azure-500 transition-transform delay-100 duration-500 ease-out group-hover/tl:origin-left group-hover/tl:scale-x-100"
        />
      </span>
      <ArrowRight size={16} className="transition-transform duration-300 ease-out group-hover/tl:translate-x-1" />
    </Link>
  );
}
