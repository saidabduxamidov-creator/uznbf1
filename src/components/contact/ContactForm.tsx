"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { submitContactMessage } from "@/lib/actions/forms";
import { contactSchema, toFieldErrors, type ErrorKey } from "@/lib/validation/forms";
import { Checkbox, SelectField, TextArea, TextField } from "@/components/forms/Fields";
import { Button } from "@/components/ui/Button";
import { AlertIcon, CheckIcon } from "@/components/ui/icons";

const TOPICS = ["membership", "competitions", "partnership", "press", "other"] as const;

const empty = { name: "", email: "", phone: "", topic: "", message: "", consent: false, website: "" };

export function ContactForm({
  locale,
  labels,
  privacyHref,
  privacyLabel,
  defaultTopic,
}: {
  /** Pre-selected topic, e.g. from "Become a partner" links (?topic=partnership). */
  defaultTopic?: string;
  locale: string;
  labels: Dictionary["forms"];
  privacyHref: string;
  privacyLabel: string;
}) {
  const c = labels.contact;
  const [data, setData] = useState(() => ({
    ...empty,
    topic: defaultTopic && (TOPICS as readonly string[]).includes(defaultTopic) ? defaultTopic : "",
  }));
  const [errors, setErrors] = useState<Record<string, ErrorKey>>({});
  const [result, setResult] = useState<"success" | "error" | null>(null);
  const [pending, start] = useTransition();

  const set = (k: keyof typeof empty, v: string | boolean) => {
    setData((d) => ({ ...d, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined as unknown as ErrorKey }));
  };
  const err = (k: string) => (errors[k] ? labels.errors[errors[k]] : undefined);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    start(async () => {
      try {
        const res = await submitContactMessage(locale, data);
        if (res.status === "invalid") setErrors(res.fieldErrors);
        else setResult(res.status === "success" ? "success" : "error");
      } catch {
        setResult("error");
      }
    });
  };

  if (result === "success") {
    return (
      <div role="status" className="border border-ink-950/15 p-8 sm:p-12">
        <span className="grid size-14 place-items-center bg-verdant-500 text-ink-950">
          <CheckIcon size={28} />
        </span>
        <h3 className="mt-8 t-display-md">{c.successTitle}</h3>
        <p className="mt-4 t-body text-ink-950/70">{c.successText}</p>
        <Button type="button" variant="secondary" tone="light" className="mt-10" onClick={() => { setData(empty); setResult(null); }}>
          {c.again}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" name="website" value={data.website} onChange={(e) => set("website", e.target.value)} />
        </label>
      </div>
      <TextField label={c.name} name="name" required autoComplete="name" value={data.name} onChange={(e) => set("name", e.target.value)} error={err("name")} />
      <TextField label={c.email} name="email" type="email" required autoComplete="email" value={data.email} onChange={(e) => set("email", e.target.value)} error={err("email")} />
      <TextField label={c.phone} name="phone" type="tel" optionalLabel={labels.optional} autoComplete="tel" inputMode="tel" value={data.phone} onChange={(e) => set("phone", e.target.value)} error={err("phone")} />
      <SelectField label={c.topic} name="topic" required placeholder="—" value={data.topic} onChange={(e) => set("topic", e.target.value)} error={err("topic")} options={TOPICS.map((k) => ({ value: k, label: c.topics[k] }))} />
      <TextArea className="sm:col-span-2" label={c.message} name="message" required rows={6} maxLength={3000} value={data.message} onChange={(e) => set("message", e.target.value)} error={err("message")} />
      <Checkbox
        className="sm:col-span-2"
        name="consent"
        checked={data.consent}
        onChange={(v) => set("consent", v)}
        error={err("consent")}
        label={
          <>
            {c.consent}{" "}
            <Link href={privacyHref} target="_blank" className="underline decoration-ink-950/30 underline-offset-4 hover:decoration-azure-700">
              {privacyLabel}
            </Link>
          </>
        }
      />
      {result === "error" && (
        <div role="alert" className="flex gap-4 border border-crimson-500/40 bg-crimson-500/[0.05] p-5 sm:col-span-2">
          <AlertIcon className="shrink-0 text-crimson-500" />
          <div>
            <p className="font-semibold">{labels.errorTitle}</p>
            <p className="mt-1 t-small text-ink-950/70">{labels.errorText}</p>
          </div>
        </div>
      )}
      <div className="border-t border-ink-950/10 pt-8 sm:col-span-2">
        <Button type="submit" tone="light" arrow={!pending} disabled={pending} aria-busy={pending}>
          {pending ? labels.sending : c.submit}
        </Button>
      </div>
    </form>
  );
}
