"use client";

import { usePathname } from "next/navigation";
import { exitPreview } from "@/lib/actions/preview";

/** Shown on the public site while an admin previews drafts (Draft Mode). */
export function PreviewBanner({ label, exitLabel }: { label: string; exitLabel: string }) {
  const pathname = usePathname();
  return (
    <form
      action={exitPreview.bind(null, pathname)}
      role="status"
      className="fixed bottom-4 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-3 bg-[#f5b301] py-2 pl-4 pr-2 text-[13px] font-semibold text-ink-950 shadow-lg"
    >
      <span className="size-2 animate-pulse rounded-full bg-ink-950" aria-hidden />
      {label}
      <button className="bg-ink-950 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-ink-800">{exitLabel}</button>
    </form>
  );
}
