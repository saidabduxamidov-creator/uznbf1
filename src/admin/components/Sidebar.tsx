"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { setAdminLang } from "../actions/account";
import { useAdminLang, useT } from "../i18n/client";
import { ADMIN_LANGS } from "../i18n/core";

export interface NavGroup {
  label: string;
  items: Array<{ href: string; label: string; badge?: number; exact?: boolean }>;
}

export function Sidebar({ groups, user, logout }: { groups: NavGroup[]; user: { name: string; role: string }; logout: () => Promise<void> }) {
  const t = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-ink-950 px-4 text-white lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Image src="/brand/uznbf-emblem.png" alt="" width={32} height={32} className="rounded-full" />
          <span className="font-display text-lg font-extrabold tracking-[0.04em]">UZNBF Admin</span>
        </Link>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="admin-nav" className="h-10 px-3 text-[13px] font-semibold">
          {open ? t("Yopish") : t("Menyu")}
        </button>
      </div>

      <aside
        id="admin-nav"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink-950 text-white transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Link href="/admin" className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <Image src="/brand/uznbf-emblem.png" alt="" width={40} height={40} className="rounded-full" />
          <span>
            <span className="block font-display text-xl font-extrabold leading-none tracking-[0.04em]">UZNBF</span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">{t("Boshqaruv paneli")}</span>
          </span>
        </Link>
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin">
          {groups.map((g) => (
            <div key={g.label} className="mb-5">
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">{g.label}</p>
              <ul>
                {g.items.map((it) => {
                  const on = active(it.href, it.exact);
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        aria-current={on ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between gap-2 px-3 py-2 text-[14px] transition-colors",
                          on ? "bg-white/10 font-semibold text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <span aria-hidden className={cn("h-4 w-0.5", on ? "bg-azure-400" : "bg-transparent")} />
                          {it.label}
                        </span>
                        {!!it.badge && <span className="min-w-5 bg-azure-500 px-1.5 text-center text-[11px] font-bold leading-5 text-ink-950">{it.badge}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4">
          <LangSwitch />
          <p className="truncate text-[13px] font-semibold">{user.name}</p>
          <p className="text-[11px] uppercase tracking-[0.14em] text-white/50">{user.role === "admin" ? t("Administrator") : t("Muharrir")}</p>
          <div className="mt-3 flex gap-2">
            <Link href="/uz" target="_blank" className="flex-1 border border-white/15 px-2 py-1.5 text-center text-[12px] text-white/80 hover:bg-white/10">
              {t("Sayt ↗")}
            </Link>
            <form action={logout} className="flex-1">
              <button className="w-full border border-white/15 px-2 py-1.5 text-[12px] text-white/80 hover:bg-white/10">{t("Chiqish")}</button>
            </form>
          </div>
        </div>
      </aside>
      {open && <button type="button" aria-label={t("Menyuni yopish")} className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}

/** Interface language switch (Oʻzbekcha / Русский), remembered in a cookie. */
export function LangSwitch({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const lang = useAdminLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label="Til / Язык" className={cn("mb-3 flex", pending && "opacity-60")}>
      {ADMIN_LANGS.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          disabled={pending}
          onClick={() =>
            start(async () => {
              await setAdminLang(l);
              router.refresh();
            })
          }
          className={cn(
            "flex-1 border px-2 py-1 text-[11px] font-bold uppercase tracking-[0.14em]",
            tone === "dark"
              ? lang === l
                ? "border-white bg-white text-ink-950"
                : "border-white/15 text-white/70 hover:bg-white/10"
              : lang === l
                ? "border-ink-950 bg-ink-950 text-white"
                : "border-ink-950/15 text-ink-950/70 hover:bg-ink-950/5",
          )}
        >
          {l === "uz" ? "Oʻzbekcha" : "Русский"}
        </button>
      ))}
    </div>
  );
}
