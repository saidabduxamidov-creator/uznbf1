import { FlagBands } from "@/components/ui/FlagRule";

/**
 * Uzbekistan-flag hairline that draws across a portrait's base on card hover.
 * "light" when the card sits on a light page, which borders the line's lower edge.
 */
export function FlagHoverLine({ tone }: { tone?: "dark" | "light" }) {
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 bottom-0 flex h-[3px] origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100"
    >
      <FlagBands tone={tone} />
    </span>
  );
}
