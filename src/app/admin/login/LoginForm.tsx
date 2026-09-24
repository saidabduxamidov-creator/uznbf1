"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/admin/actions/account";
import { button, inputClass } from "@/admin/components/ui";
import { useT } from "@/admin/i18n/client";

export function LoginForm() {
  const t = useT();
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-[13px] font-semibold">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-[13px] font-semibold">
          {t("Parol")}
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </div>
      {state.error && (
        <p role="alert" className="border border-crimson-500/30 bg-crimson-500/5 px-3 py-2.5 text-[13px] font-medium text-crimson-500">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={button("primary", "h-12 w-full")}>
        {pending ? t("Tekshirilmoqda…") : t("Kirish")}
      </button>
    </form>
  );
}
