"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import type { ActionResult } from "../actions/result";
import { useT } from "../i18n/client";
import { btn, button, inputClass } from "./ui";

/** Button that runs a server action (optionally after confirmation), then refreshes or navigates. */
export function ActionButton({
  action,
  children,
  variant = "secondary",
  confirm,
  redirectTo,
  className,
  successText,
}: {
  action: () => Promise<ActionResult<Record<string, unknown>>>;
  children: React.ReactNode;
  variant?: keyof typeof btn;
  confirm?: string;
  redirectTo?: string;
  className?: string;
  successText?: string;
}) {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        className={button(variant as never, className)}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          start(async () => {
            let res: Awaited<ReturnType<typeof action>>;
            try {
              res = await action();
            } catch {
              return setMsg({ ok: false, text: t("Amalni bajarib boʻlmadi. Qayta urinib koʻring.") });
            }
            if (!res.ok) return setMsg({ ok: false, text: res.error });
            if (successText) setMsg({ ok: true, text: successText });
            // "{id}" in redirectTo is replaced with the id returned by the action (e.g. a new copy).
            if (redirectTo) router.push(redirectTo.replace("{id}", typeof res.id === "string" ? res.id : ""));
            else router.refresh();
          });
        }}
      >
        {pending ? "…" : children}
      </button>
      {msg && <span className={cn("text-[12px] font-medium", msg.ok ? "text-verdant-700" : "text-crimson-500")}>{msg.text}</span>}
    </span>
  );
}

/** Internal notes box (applications, messages). */
export function NotesForm({ initial, save }: { initial: string; save: (notes: string) => Promise<ActionResult> }) {
  const t = useT();
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div>
      <textarea
        rows={4}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setSaved(null);
        }}
        placeholder={t("Faqat adminlar koʻradigan izoh…")}
        className={inputClass}
        aria-label={t("Ichki izoh")}
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          disabled={pending}
          className={button("secondary")}
          onClick={() =>
            start(async () => {
              const r = await save(value);
              setSaved(r.ok ? t("Saqlandi") : r.error);
            })
          }
        >
          {pending ? t("Saqlanmoqda…") : t("Izohni saqlash")}
        </button>
        {saved && <span role="status" className="text-[12px] font-medium text-verdant-700">{saved}</span>}
      </div>
    </div>
  );
}
