"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeCookie, localeLabel, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/** Swaps the locale segment and keeps the visitor on the equivalent page. */
export function localizedPath(pathname: string, target: Locale) {
  const parts = pathname.split("/");
  parts[1] = target;
  return parts.join("/") || `/${target}`;
}

export function LanguageSwitcher({
  locale,
  label,
  className,
  size = "sm",
}: {
  locale: Locale;
  label: string;
  className?: string;
  size?: "sm" | "lg";
}) {
  const pathname = usePathname() ?? `/${locale}`;

  return (
    <nav aria-label={label} className={cn("flex items-center", className)}>
      <ul className="flex items-center">
        {locales.map((l, i) => {
          const active = l === locale;
          return (
            <li key={l} className="flex items-center">
              {i > 0 && <span aria-hidden className="mx-1.5 h-3 w-px bg-bone-50/20" />}
              <Link
                href={localizedPath(pathname, l)}
                hrefLang={l}
                lang={l}
                aria-current={active ? "true" : undefined}
                aria-label={localeLabel[l].native}
                onClick={() => {
                  document.cookie = `${localeCookie}=${l}; path=/; max-age=31536000; samesite=lax`;
                }}
                className={cn(
                  "relative px-1 py-2 font-semibold tracking-[0.14em] transition-colors duration-300",
                  size === "sm" ? "text-[0.72rem]" : "text-base",
                  active ? "text-bone-50" : "text-stone-500 hover:text-bone-50",
                )}
              >
                {localeLabel[l].short}
                {active && <span aria-hidden className="absolute inset-x-1 bottom-0.5 h-px bg-azure-500" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
