import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { href } from "@/lib/paths";
import { breadcrumbSchema } from "@/lib/structured-data";
import { JsonLd } from "./JsonLd";
import type { Crumb } from "./PageHero";

/** Breadcrumb trail (+ structured data) for detail pages with custom heroes. */
export function PageHeroCrumbsOnly({ locale, t, crumbs }: { locale: Locale; t: Dictionary; crumbs: Crumb[] }) {
  const trail: Crumb[] = [{ name: t.nav.home, path: "" }, ...crumbs];
  return (
    <>
      <JsonLd data={breadcrumbSchema(trail.map((c) => ({ name: c.name, path: `/${locale}${c.path}` })))} />
      <nav aria-label={t.nav.breadcrumb} className="animate-fade-in">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 t-label text-stone-500">
          {trail.map((c, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={c.path + i} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="text-stone-300">
                    {c.name}
                  </span>
                ) : (
                  <>
                    <Link href={href(locale, c.path)} className="transition-colors hover:text-bone-50">
                      {c.name}
                    </Link>
                    <span aria-hidden>/</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
