import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Leader } from "@/content/types";
import { ArrowRight } from "@/components/ui/icons";
import { Portrait } from "@/components/ui/Portrait";
import { l } from "@/lib/content";
import { href, routes } from "@/lib/paths";

/** Connects the athletes / national team sections to the Head Coach profile. */
export function HeadCoachLink({ coach, locale, t }: { coach: Leader; locale: Locale; t: Dictionary }) {
  return (
    <Link
      href={href(locale, `${routes.leadership}/${coach.slug}`)}
      className="group flex max-w-md items-center gap-5 border border-bone-50/10 p-3 pr-6 transition-colors duration-500 hover:border-azure-500/60"
    >
      <Portrait
        media={coach.portrait}
        locale={locale}
        tone="dark"
        label=""
        sizes="80px"
        className="aspect-[4/5] w-16 shrink-0"
      />
      <span className="min-w-0">
        <span className="block t-label text-azure-400">{l(coach.title, locale)}</span>
        <span className="mt-1.5 block truncate font-display text-xl font-bold uppercase leading-tight text-bone-50">
          {l(coach.name, locale) ?? l(coach.title, locale)}
        </span>
        <span className="mt-1 block t-small text-stone-400">{t.pages.leadership.nationalTeam}</span>
      </span>
      <ArrowRight size={16} className="ml-auto shrink-0 text-stone-500 transition-all group-hover:translate-x-1 group-hover:text-bone-50" />
    </Link>
  );
}
