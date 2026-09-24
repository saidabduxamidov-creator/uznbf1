"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { deleteMediaFile, type MediaItem } from "@/admin/actions/upload";
import { useUpload } from "@/admin/components/upload";
import { useT } from "@/admin/i18n/client";
import { cn } from "@/lib/cn";

type Item = MediaItem & { usage: Array<{ href: string; label: string }> };

const cardBtn =
  "inline-flex min-h-8 items-center justify-center px-2 py-1 text-center text-[12px] font-semibold leading-tight text-ink-950/75 transition-colors hover:bg-ink-950/5 hover:text-ink-950 disabled:pointer-events-none disabled:opacity-40";

const fmtSize = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function MediaLibrary({ items, empty }: { items: Item[]; empty: string }) {
  const t = useT();
  return (
    <div className="border-t border-ink-950/[0.06] p-4">
      <Uploader />
      {items.length === 0 ? (
        <p className="py-14 text-center text-[14px] text-stone-600">{empty}</p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((m) => (
            <MediaCard key={m.id} m={m} t={t} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Uploader() {
  const t = useT();
  const router = useRouter();
  const inputId = useId();
  const { upload } = useUpload();
  const [queue, setQueue] = useState<Array<{ name: string; state: "wait" | "ok" | "error"; error?: string }>>([]);
  const [drag, setDrag] = useState(false);
  const busy = queue.some((q) => q.state === "wait");

  const run = async (files: File[]) => {
    if (!files.length) return;
    setQueue(files.map((f) => ({ name: f.name, state: "wait" })));
    for (let i = 0; i < files.length; i++) {
      const res = await upload(files[i]);
      setQueue((q) => q.map((x, j) => (j === i ? { ...x, state: res ? "ok" : "error" } : x)));
    }
    router.refresh();
  };

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          run(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed px-4 py-8 text-center transition-colors",
          drag ? "border-azure-600 bg-azure-500/5" : "border-ink-950/15 bg-ink-950/[0.02] hover:border-azure-600",
        )}
      >
        <span className="text-[14px] font-semibold text-ink-950">{busy ? t("Yuklanmoqda…") : t("Fayllarni shu yerga tashlang yoki tanlang")}</span>
        <span className="text-[12px] text-stone-600">{t("Rasmlar: JPG, PNG, WebP (10 MB gacha) · Hujjatlar: PDF (12 MB gacha) · Bir nechta faylni birdaniga tanlash mumkin")}</span>
      </label>
      <input
        id={inputId}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
        className="sr-only"
        disabled={busy}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          run(files);
        }}
      />
      {queue.length > 0 && (
        <ul className="mt-3 space-y-1 text-[13px]" aria-live="polite">
          {queue.map((q, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className={cn("size-2 rounded-full", q.state === "ok" ? "bg-verdant-500" : q.state === "error" ? "bg-crimson-500" : "animate-pulse bg-[#f5b301]")} />
              <span className="truncate">{q.name}</span>
              <span className="text-stone-600">
                {q.state === "ok" ? t("Yuklandi") : q.state === "error" ? t("Yuklab boʻlmadi (turi yoki hajmini tekshiring)") : t("Yuklanmoqda…")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MediaCard({ m, t }: { m: Item; t: ReturnType<typeof useT> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const isImage = m.mime.startsWith("image/");
  const used = m.usage.length > 0;

  return (
    <li className="flex flex-col border border-ink-950/10 bg-white">
      <a href={m.src} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/3] overflow-hidden bg-ink-950/5" title={t("Ochish")}>
        {isImage ? (
          <Image src={m.src} alt="" fill sizes="(min-width: 1024px) 220px, 45vw" className="object-cover" />
        ) : (
          <span className="grid h-full place-items-center">
            <span className="border-2 border-crimson-500/60 px-3 py-4 text-[13px] font-bold text-crimson-500">PDF</span>
          </span>
        )}
      </a>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="truncate text-[13px] font-semibold" title={m.filename}>
          {m.filename}
        </p>
        <p className="text-[12px] text-stone-600">
          {fmtSize(m.size)}
          {m.width && m.height ? ` · ${m.width}×${m.height}` : ""}
        </p>
        {used ? (
          <details className="text-[12px]">
            <summary className="cursor-pointer font-semibold text-verdant-700">{t("Ishlatilgan: {n} joyda", { n: m.usage.length })}</summary>
            <ul className="mt-1 space-y-0.5">
              {m.usage.map((u) => (
                <li key={u.href}>
                  <a href={u.href} className="text-azure-700 underline">
                    {u.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ) : (
          <p className="text-[12px] text-stone-500">{t("Hech qayerda ishlatilmagan")}</p>
        )}
        <div className="mt-auto grid grid-cols-[1fr_auto] gap-1 pt-2">
          <button
            type="button"
            className={cardBtn}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(new URL(m.src, window.location.origin).href);
                setMsg(t("Havola nusxalandi"));
              } catch {
                setMsg(new URL(m.src, window.location.origin).href);
              }
            }}
          >
            {t("Havolani nusxalash")}
          </button>
          <button
            type="button"
            disabled={pending || used}
            title={used ? t("Ishlatilayotgan faylni oʻchirib boʻlmaydi") : undefined}
            className={cn(cardBtn, "text-crimson-500")}
            onClick={() => {
              if (!window.confirm(t("«{name}» faylini butunlay oʻchirasizmi?", { name: m.filename }))) return;
              start(async () => {
                const r = await deleteMediaFile(m.id);
                if (!r.ok) setMsg(r.error);
                else router.refresh();
              });
            }}
          >
            {pending ? "…" : t("Oʻchirish")}
          </button>
        </div>
        {msg && (
          <p role="status" className="break-all text-[12px] text-stone-600">
            {msg}
          </p>
        )}
      </div>
    </li>
  );
}
