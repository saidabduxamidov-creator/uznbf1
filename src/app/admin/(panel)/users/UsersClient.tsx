"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createUser, deleteUser, resetUserPassword, updateUser } from "@/admin/actions/account";
import { Badge, button, inputClass } from "@/admin/components/ui";
import { useT } from "@/admin/i18n/client";

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: "admin" | "editor";
  active: boolean;
  lastLoginAt: string | null;
}

function generatePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const arr = new Uint32Array(14);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("") + "7";
}

export function UsersClient({ users, me }: { users: UserRow[]; me: string }) {
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [form, setForm] = useState({ email: "", name: "", role: "editor", password: generatePassword() });

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    start(async () => {
      const r = await fn();
      setMsg(r.ok ? { ok: true, text: success } : { ok: false, text: r.error ?? t("Xatolik") });
      if (r.ok) router.refresh();
    });

  return (
    <div className="space-y-8">
      {msg && (
        <p role="status" className={`border px-4 py-3 text-[14px] ${msg.ok ? "border-verdant-500/30 bg-verdant-500/10 text-verdant-700" : "border-crimson-500/30 bg-crimson-500/5 text-crimson-500"}`}>
          {msg.text}
        </p>
      )}

      <section className="border border-ink-950/10 bg-white">
        <h2 className="border-b border-ink-950/10 px-5 py-3.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-950/70">{t("Foydalanuvchilar")}</h2>
        <ul className="divide-y divide-ink-950/[0.06]">
          {users.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <p className="font-semibold">
                  {u.name} {u.id === me && <span className="text-[12px] font-normal text-stone-600">{t("(siz)")}</span>}
                </p>
                <p className="text-[13px] text-stone-600">
                  {u.email} · {t("oxirgi kirish:")} {u.lastLoginAt ?? "—"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={u.role === "admin" ? "dark" : "gray"}>{u.role === "admin" ? t("Administrator") : t("Muharrir")}</Badge>
                {!u.active && <Badge tone="red">{t("Faolsiz")}</Badge>}
                {u.id !== me && (
                  <>
                    <button disabled={pending} className={button("ghost", "h-8")} onClick={() => run(() => updateUser(u.id, { role: u.role === "admin" ? "editor" : "admin" }), t("Rol oʻzgartirildi"))}>
                      {u.role === "admin" ? t("Muharrir qilish") : t("Admin qilish")}
                    </button>
                    <button disabled={pending} className={button("ghost", "h-8")} onClick={() => run(() => updateUser(u.id, { active: !u.active }), u.active ? t("Faolsizlantirildi") : t("Faollashtirildi"))}>
                      {u.active ? t("Bloklash") : t("Faollashtirish")}
                    </button>
                    <button
                      disabled={pending}
                      className={button("ghost", "h-8")}
                      onClick={() => {
                        const p = generatePassword();
                        if (window.confirm(t("Yangi vaqtinchalik parol:\n\n{p}\n\nUni foydalanuvchiga xavfsiz yoʻl bilan yetkazing. Davom etilsinmi?", { p })))
                          run(() => resetUserPassword(u.id, p), t("Parol yangilandi: {p}", { p }));
                      }}
                    >
                      {t("Parolni tiklash")}
                    </button>
                    <button
                      disabled={pending}
                      className={button("ghost", "h-8 text-crimson-500")}
                      onClick={() => window.confirm(t("{email} oʻchirilsinmi?", { email: u.email })) && run(() => deleteUser(u.id), t("Oʻchirildi"))}
                    >
                      {t("Oʻchirish")}
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-ink-950/10 bg-white">
        <h2 className="border-b border-ink-950/10 px-5 py-3.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-950/70">{t("Yangi foydalanuvchi")}</h2>
        <form
          className="grid gap-4 p-5 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              const r = await createUser(form);
              if (r.ok) setForm({ email: "", name: "", role: "editor", password: generatePassword() });
              return r;
            }, t("Foydalanuvchi yaratildi. Vaqtinchalik parol: {p}", { p: form.password }));
          }}
        >
          <label className="text-[13px] font-semibold">
            {t("Ism")}
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${inputClass} mt-1.5`} />
          </label>
          <label className="text-[13px] font-semibold">
            Email
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`${inputClass} mt-1.5`} />
          </label>
          <label className="text-[13px] font-semibold">
            {t("Rol")}
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={`${inputClass} mt-1.5`}>
              <option value="editor">{t("Muharrir — kontent, arizalar va aʼzolar")}</option>
              <option value="admin">{t("Administrator — hamma narsa, jumladan foydalanuvchilar")}</option>
            </select>
          </label>
          <label className="text-[13px] font-semibold">
            {t("Vaqtinchalik parol")}
            <input required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={`${inputClass} mt-1.5 font-mono`} />
          </label>
          <div className="sm:col-span-2">
            <button disabled={pending} className={button("primary")}>
              {pending ? t("Yaratilmoqda…") : t("Foydalanuvchi yaratish")}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
