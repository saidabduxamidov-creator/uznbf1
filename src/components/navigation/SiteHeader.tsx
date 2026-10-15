"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Locale } from "@/i18n/config";
import { buttonClass } from "@/components/ui/Button";
import { FlagRule } from "@/components/ui/FlagRule";
import { ArrowRight, CloseIcon, SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SearchDialog } from "./SearchDialog";
import type { HeaderLabels, NavItem, SearchItem } from "./types";

const EASE = [0.16, 1, 0.3, 1] as const;

/*
 * Widths (measured per language, labels differ in length) from which the Join
 * button and the logo subtitle fit beside the full desktop menu (from 1280px).
 * With seven menu items the Uzbek and Russian subtitles no longer fit at any
 * width (the header row is capped by the shell's max width).
 */
const JOIN_HIDDEN_BELOW: Record<Locale, string> = {
  uz: "xl:max-[1459px]:hidden",
  ru: "xl:max-[1509px]:hidden",
  en: "xl:max-[1339px]:hidden",
};
const SUBTITLE_FROM: Record<Locale, string> = {
  uz: "",
  ru: "",
  en: "min-[1530px]:block",
};

/**
 * Homepage sections, in page order. Menu items whose key is listed here lead
 * to the homepage section with the same id (from any page); the section's own
 * button leads on to the full page. "partners" only marks where the media
 * section ends.
 */
const HOME_SECTIONS = ["federation", "leadership", "news", "competitions", "athletes", "regions", "media", "partners"];

export function SiteHeader({
  locale,
  labels,
  primary,
  secondary,
  joinHref,
  searchIndex,
}: {
  locale: Locale;
  labels: HeaderLabels;
  primary: NavItem[];
  secondary: NavItem[];
  joinHref: string;
  searchIndex: SearchItem[];
}) {
  const pathname = usePathname() ?? "";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(pathname);

  // Close overlays on navigation.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Keyboard shortcuts: ⌘K / Ctrl+K or "/" opens search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest("input, textarea, select, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const home = `/${locale}`;
  const onHome = pathname === home;
  const [section, setSection] = useState<string | null>(null);

  // Highlights the menu item of the homepage section currently on screen.
  useEffect(() => {
    if (!onHome) return;
    const sections = HOME_SECTIONS.map((id) => document.getElementById(id)).filter((el) => el !== null);
    const update = () => {
      const line = window.innerHeight * 0.4;
      setSection(sections.findLast((el) => el.getBoundingClientRect().top <= line)?.id ?? null);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [onHome]);

  const isSection = (key: string) => HOME_SECTIONS.includes(key);
  const linkFor = (item: NavItem) => (isSection(item.key) ? `${home}#${item.key}` : item.href);
  // Homepage: the section on screen. Other pages: the item whose page is open.
  const isActive = (item: NavItem) =>
    onHome ? section === item.key : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const currentType = onHome ? "location" : "page";
  const solid = scrolled || menuOpen;

  /**
   * Already on the homepage: glide to the section (or back to the top) without
   * reloading. From other pages the link opens the homepage at that section.
   */
  const scrollTo = (e: MouseEvent, key: string | null) => {
    if (!onHome || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = key ? document.getElementById(key) : null;
    if (key && (!isSection(key) || !target)) return;
    e.preventDefault();
    setMenuOpen(false);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    // Next frame: the mobile menu has released its scroll lock by then.
    requestAnimationFrame(() => {
      if (target) target.scrollIntoView({ behavior, block: "start" });
      else window.scrollTo({ top: 0, behavior });
      window.history.replaceState(window.history.state, "", key ? `#${key}` : home);
    });
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          solid
            ? "border-b border-bone-50/[0.08] bg-ink-950/80 backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div
          className={cn(
            "shell flex items-center justify-between gap-6 transition-[height] duration-500",
            scrolled ? "h-[68px]" : "h-[76px] lg:h-[88px]",
          )}
        >
          {/* Identity */}
          <Link href={home} onClick={(e) => scrollTo(e, null)} className="group flex shrink-0 items-center gap-3.5" aria-label={`UZNBF — ${labels.home}`}>
            <Image
              src="/brand/uznbf-emblem.png"
              alt=""
              width={44}
              height={44}
              priority
              className={cn(
                "shrink-0 rounded-full ring-1 ring-bone-50/10 transition-[width,height] duration-500",
                scrolled ? "size-9" : "size-10 lg:size-11",
              )}
            />
            <span className="flex min-w-0 flex-col">
              <span className="font-display text-[1.35rem] font-extrabold leading-none tracking-[0.04em] text-bone-50">
                UZNBF
              </span>
              <span
                className={cn(
                  "mt-1 hidden truncate text-[0.6rem] font-medium uppercase leading-none tracking-[0.2em] text-stone-400",
                  SUBTITLE_FROM[locale],
                )}
              >
                {labels.federationSubtitle}
              </span>
            </span>
          </Link>

          {/* Primary navigation */}
          <nav aria-label={labels.primary} className="hidden xl:block">
            <ul className="flex items-center gap-1 xl:gap-3">
              {primary.map((item) => {
                const active = isActive(item);
                return (
                  <li key={item.key}>
                    <Link
                      href={linkFor(item)}
                      onClick={(e) => scrollTo(e, item.key)}
                      aria-current={active ? currentType : undefined}
                      className={cn(
                        "group relative inline-flex h-10 items-center px-2.5 t-nav transition-colors duration-300",
                        active ? "text-bone-50" : "text-bone-50/70 hover:text-bone-50",
                      )}
                    >
                      {item.label}
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-x-2.5 bottom-1.5 h-px origin-left bg-azure-500 transition-transform duration-500 ease-out",
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Utilities */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={labels.search}
              aria-haspopup="dialog"
              className="hidden size-10 place-items-center text-bone-50/80 transition-colors hover:text-bone-50 sm:grid"
            >
              <SearchIcon />
            </button>
            <LanguageSwitcher locale={locale} label={labels.language} className="hidden xl:flex" />
            {/* Full menu from 1280px; the Join button returns once there is room for it. */}
            <span className={cn("ml-1 hidden sm:block xl:ml-3", JOIN_HIDDEN_BELOW[locale])}>
              <Link href={joinHref} className={buttonClass({ size: "sm" })}>
                {labels.join}
              </Link>
            </span>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? labels.closeMenu : labels.openMenu}
              className="-mr-2 grid size-11 place-items-center text-bone-50 xl:hidden"
            >
              <span aria-hidden className="relative block h-3 w-6">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-px w-6 bg-current transition-transform duration-500 ease-out",
                    menuOpen && "translate-y-1.5 rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-px bg-current transition-all duration-500 ease-out",
                    menuOpen ? "w-6 -translate-y-1.5 -rotate-45" : "w-4",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet menu */}
      <AnimatePresence>
        {menuOpen && (
          <m.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={labels.primary}
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-ink-950 pt-[76px] xl:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav aria-label={labels.primary} className="shell flex-1 pt-8">
              <ul className="border-t border-bone-50/10">
                {[...primary, ...secondary].map((item, i) => (
                  <m.li
                    key={item.key}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.04 }}
                    className="border-b border-bone-50/10"
                  >
                    <Link
                      href={linkFor(item)}
                      onClick={(e) => scrollTo(e, item.key)}
                      aria-current={isActive(item) ? currentType : undefined}
                      className={cn(
                        "flex items-center justify-between py-4 t-display-sm transition-colors",
                        isActive(item) ? "text-azure-400" : "text-bone-50",
                      )}
                    >
                      {item.label}
                      <ArrowRight size={18} className="text-stone-500" />
                    </Link>
                  </m.li>
                ))}
              </ul>
            </nav>
            <m.div
              className="shell space-y-6 pb-10 pt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <div className="flex items-center justify-between">
                <LanguageSwitcher locale={locale} label={labels.language} size="lg" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="flex items-center gap-2 t-nav text-bone-50/80"
                >
                  <SearchIcon size={18} />
                  {labels.search}
                </button>
              </div>
              <Link href={joinHref} className={buttonClass({ className: "w-full" })}>
                {labels.join}
              </Link>
              <FlagRule className="w-full" />
            </m.div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-20"
            >
              <CloseIcon />
              {labels.closeMenu}
            </button>
          </m.div>
        )}
      </AnimatePresence>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} items={searchIndex} labels={labels} />
    </>
  );
}
