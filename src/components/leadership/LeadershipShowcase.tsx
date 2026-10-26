import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Leader } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { LeaderProfileCard } from "./LeaderProfileCard";
import { PresidentFeature } from "./PresidentFeature";

/**
 * The five official leadership positions:
 * featured President, then Vice President ×2, Head Coach, Head of Judges.
 * Desktop: President full width, four profiles in one row.
 * Tablet: four profiles in two columns. Mobile: one profile at a time.
 */
export function LeadershipShowcase({
  leaders,
  locale,
  t,
}: {
  leaders: Leader[];
  locale: Locale;
  t: Dictionary;
}) {
  const president = leaders.find((p) => p.role === "president");
  const others = leaders.filter((p) => p.role !== "president").sort((a, b) => a.order - b.order);
  const total = leaders.length;

  return (
    <div>
      {president && (
        <Reveal>
          <PresidentFeature leader={president} locale={locale} t={t} total={total} />
        </Reveal>
      )}
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-16 sm:gap-x-6 sm:gap-y-16 lg:mt-20 lg:grid-cols-4 lg:gap-x-8">
        {others.map((p, i) => (
          <li key={p.slug}>
            <Reveal delay={i * 0.08} className="h-full">
              <LeaderProfileCard leader={p} locale={locale} t={t} total={total} />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
