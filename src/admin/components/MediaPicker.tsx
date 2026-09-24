"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { listMedia, type MediaItem } from "../actions/upload";
import { useT } from "../i18n/client";
import { button, inputClass } from "./ui";
import { useUpload } from "./upload";

/** Modal to pick an existing image from the library, or upload a new one. */
export function MediaPicker({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (item: { src: string; filename: string }) => void }) {
  const t = useT();
  const titleId = useId();
  const fileId = useId();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: MediaItem[]; total: number; perPage: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const { busy, err, upload } = useUpload("image");
  const panelRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (query: string, p: number) => {
    setLoading(true);
    try {
      setData(await listMedia({ q: query, page: p, filter: "image" }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch the first page when the dialog opens
    load(q, page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, page, load]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  const search = () => {
    setPage(1);
    load(q, 1);
  };
  const pages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;

  // Rendered in a portal and without a <form>: the picker is opened from inside
  // editor forms, and a nested form would submit (save) the editor.
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[92svh] w-full max-w-4xl flex-col bg-white shadow-2xl outline-none"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-950/10 px-5 py-4">
          <h2 id={titleId} className="font-display text-2xl font-bold uppercase leading-none">
            {t("Rasmlar kutubxonasi")}
          </h2>
          <div className="flex gap-2">
            <input
              id={fileId}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                const res = await upload(f);
                if (res) onSelect(res);
              }}
            />
            <label htmlFor={fileId} className={button("primary", "cursor-pointer")}>
              {busy ? t("Yuklanmoqda…") : t("+ Yangi rasm yuklash")}
            </label>
            <button type="button" className={button("secondary")} onClick={onClose}>
              {t("Yopish")}
            </button>
          </div>
        </div>
        <div role="search" className="flex gap-2 border-b border-ink-950/10 px-5 py-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                search();
              }
            }}
            placeholder={t("Fayl nomi boʻyicha qidirish")}
            className={cn(inputClass, "h-10 py-0")}
            aria-label={t("Qidirish")}
          />
          <button type="button" className={button("secondary")} onClick={search}>
            {t("Qidirish")}
          </button>
        </div>
        {err && <p className="px-5 pt-3 text-[13px] font-medium text-crimson-500">{err}</p>}
        <div className={cn("min-h-40 flex-1 overflow-y-auto p-5", loading && "opacity-60")}>
          {data && data.items.length === 0 ? (
            <p className="py-14 text-center text-[14px] text-stone-600">{q ? t("Hech narsa topilmadi") : t("Kutubxona hozircha boʻsh. Birinchi rasmni yuklang.")}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {(data?.items ?? []).map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(m)}
                    className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-azure-600"
                    title={m.filename}
                  >
                    <span className="relative block aspect-square overflow-hidden bg-ink-950/5 ring-azure-600 group-hover:ring-2">
                      <Image src={m.src} alt="" fill sizes="180px" className="object-cover" />
                    </span>
                    <span className="mt-1.5 block truncate text-[12px] text-stone-600">{m.filename}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-ink-950/10 px-5 py-3 text-[13px] text-stone-600">
            <span>
              {page} / {pages}
            </span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} className={button("secondary", "h-8")} onClick={() => setPage(page - 1)}>
                {t("← Oldingi")}
              </button>
              <button type="button" disabled={page >= pages} className={button("secondary", "h-8")} onClick={() => setPage(page + 1)}>
                {t("Keyingi →")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
