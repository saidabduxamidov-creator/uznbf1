"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import ru from "@/i18n/messages/ru.json";
import uz from "@/i18n/messages/uz.json";
import { buttonClass } from "@/components/ui/Button";
import { GlobeMotif } from "@/components/ui/Motifs";

const strings: Record<Locale, typeof uz.pages.notFound> = {
  uz: uz.pages.notFound,
  ru: ru.pages.notFound,
  en: en.pages.notFound,
};

/** Localised 404 body — the locale is read from the requested URL. */
export function NotFoundContent() {
  const seg = (usePathname() ?? "").split("/")[1];
  const locale = isLocale(seg) ? seg : defaultLocale;
  const p = strings[locale];
  return (
    <section className="grain relative flex min-h-[80svh] items-center overflow-hidden bg-ink-950 pb-20 pt-[160px]">
      <GlobeMotif className="absolute -right-40 top-1/2 w-[44rem] -translate-y-1/2 text-bone-50 opacity-[0.07]" />
      <div className="shell relative">
        <p className="font-display text-[clamp(6rem,24vw,18rem)] font-extrabold leading-[0.8] text-bone-50/10 tabular">{p.label}</p>
        <h1 className="mt-6 t-display-lg">{p.title}</h1>
        <p className="mt-6 max-w-md t-lede text-bone-100/70">{p.text}</p>
        <Link href={`/${locale}`} className={buttonClass({ className: "mt-10" })}>
          {p.cta}
        </Link>
      </div>
    </section>
  );
}
