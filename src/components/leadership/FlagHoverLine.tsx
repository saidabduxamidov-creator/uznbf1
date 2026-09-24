/** Uzbekistan-flag hairline that draws across a portrait's base on card hover. */
export function FlagHoverLine() {
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 bottom-0 flex h-[3px] origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100"
    >
      <span className="flex-[5] bg-azure-500" />
      <span className="flex-1 bg-crimson-500" />
      <span className="flex-[5] bg-verdant-500" />
    </span>
  );
}
