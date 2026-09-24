"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, CloseIcon, SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { HeaderLabels, SearchItem } from "./types";

/** Lower-case and strip diacritics / Uzbek apostrophes for forgiving matching. */
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ʻʼ'‘’`]/g, "");
}

export function SearchDialog({
  open,
  onClose,
  items,
  labels,
}: {
  open: boolean;
  onClose: () => void;
  items: SearchItem[];
  labels: HeaderLabels;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    const terms = q.split(/\s+/);
    return items
      .filter((it) => {
        const hay = normalize(`${it.title} ${it.description ?? ""} ${it.group}`);
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 12);
  }, [query, items]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, [open]);

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    }
    if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      document.getElementById(`${listId}-${active}`)?.click();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.searchTitle}
      className="fixed inset-0 z-[70] flex items-start justify-center bg-ink-950/80 px-4 pt-[12vh] backdrop-blur-md animate-fade-in [animation-duration:250ms]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={onKeyDown}
    >
      <div className="w-full max-w-2xl border border-bone-50/10 bg-ink-850 shadow-2xl">
        <div className="flex items-center gap-4 border-b border-bone-50/10 px-5">
          <SearchIcon className="shrink-0 text-stone-400" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchTitle}
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-autocomplete="list"
            className="h-16 w-full bg-transparent text-lg text-bone-50 placeholder:text-stone-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.searchClose}
            className="-mr-2 grid size-10 shrink-0 place-items-center text-stone-400 transition-colors hover:text-bone-50"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="max-h-[55vh] overflow-y-auto">
          {query.trim() === "" ? (
            <p className="px-5 py-8 t-small text-stone-500">{labels.searchHint}</p>
          ) : results.length === 0 ? (
            <p className="px-5 py-8 t-small text-stone-400">{labels.searchEmpty}</p>
          ) : (
            <ul id={listId} role="listbox" className="py-2">
              {results.map((r, i) => (
                <li key={`${r.href}-${i}`} role="option" aria-selected={i === active}>
                  <Link
                    id={`${listId}-${i}`}
                    href={r.href}
                    onClick={onClose}
                    onMouseEnter={() => setActive(i)}
                    className={cn(
                      "flex items-center gap-4 px-5 py-3.5 transition-colors",
                      i === active ? "bg-bone-50/[0.06]" : "",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-bone-50">{r.title}</span>
                      {r.description && (
                        <span className="mt-0.5 block truncate t-small text-stone-500">{r.description}</span>
                      )}
                    </span>
                    <span className="hidden t-label text-stone-500 sm:block">{r.group}</span>
                    <ArrowRight size={16} className={i === active ? "text-azure-500" : "text-stone-600"} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
