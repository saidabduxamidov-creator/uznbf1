"use client";

import { useState, useTransition } from "react";
import { changeOwnPassword } from "@/admin/actions/account";
import { button, inputClass } from "@/admin/components/ui";

export function AccountClient() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="max-w-md space-y-4 border border-ink-950/10 bg-white p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const current = String(fd.get("current"));
        const next = String(fd.get("next"));
        if (next !== String(fd.get("repeat"))) return setMsg({ ok: false, text: "Yangi parollar mos kelmadi." });
        const form = e.currentTarget;
        start(async () => {
          const r = await changeOwnPassword(current, next);
          setMsg(r.ok ? { ok: true, text: "Parol oʻzgartirildi." } : { ok: false, text: r.error });
          if (r.ok) form.reset();
        });
      }}
    >
      <h2 className="text-[15px] font-semibold">Parolni oʻzgartirish</h2>
      {[
        ["current", "Joriy parol", "current-password"],
        ["next", "Yangi parol (kamida 10 belgi, harf va raqam)", "new-password"],
        ["repeat", "Yangi parolni takrorlang", "new-password"],
      ].map(([name, label, ac]) => (
        <label key={name} className="block text-[13px] font-semibold">
          {label}
          <input name={name} type="password" required autoComplete={ac} className={`${inputClass} mt-1.5`} />
        </label>
      ))}
      {msg && <p className={`text-[13px] font-medium ${msg.ok ? "text-verdant-700" : "text-crimson-500"}`}>{msg.text}</p>}
      <button disabled={pending} className={button("primary")}>
        {pending ? "Saqlanmoqda…" : "Parolni saqlash"}
      </button>
    </form>
  );
}
