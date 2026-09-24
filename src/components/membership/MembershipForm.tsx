"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { submitMembershipApplication } from "@/lib/actions/forms";
import { fields, type ErrorKey } from "@/lib/validation/forms";
import { Button } from "@/components/ui/Button";
import { AlertIcon, CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { Checkbox, ChoiceCards, SelectField, TextArea, TextField } from "@/components/forms/Fields";

type Labels = Dictionary["forms"];
type MType = "individual" | "collective";

interface State {
  type: MType | "";
  fullName: string;
  orgName: string;
  contactPerson: string;
  orgType: string;
  birthDate: string;
  phone: string;
  email: string;
  region: string;
  role: string;
  club: string;
  experience: string;
  message: string;
  consent: boolean;
  website: string;
}

const initial: State = {
  type: "",
  fullName: "",
  orgName: "",
  contactPerson: "",
  orgType: "",
  birthDate: "",
  phone: "",
  email: "",
  region: "",
  role: "",
  club: "",
  experience: "",
  message: "",
  consent: false,
  website: "",
};

/** Which fields each step owns, per membership type. */
function stepFields(type: MType | ""): Array<Array<keyof State>> {
  if (type === "collective") {
    return [["type"], ["orgName", "contactPerson", "orgType", "phone", "email", "region"], ["experience", "message"], ["consent"]];
  }
  return [["type"], ["fullName", "birthDate", "phone", "email", "region"], ["role", "club", "experience", "message"], ["consent"]];
}

const validators: Partial<Record<keyof State, { safeParse: (v: unknown) => { success: boolean; error?: { issues: Array<{ message: string }> } } }>> = {
  fullName: fields.fullName,
  orgName: fields.orgName,
  contactPerson: fields.contactPerson,
  orgType: fields.orgType,
  birthDate: fields.birthDate,
  phone: fields.phone,
  email: fields.email,
  region: fields.region,
  role: fields.role,
  club: fields.club,
  experience: fields.experience,
  message: fields.message,
  consent: fields.consent,
};

export function MembershipForm({
  locale,
  labels,
  regions,
  privacyHref,
  privacyLabel,
}: {
  privacyLabel: string;
  locale: string;
  labels: Labels;
  regions: Array<{ value: string; label: string }>;
  privacyHref: string;
}) {
  const m = labels.membership;
  const [data, setData] = useState<State>(initial);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<keyof State, ErrorKey>>>({});
  const [result, setResult] = useState<{ status: "success"; reference: string } | { status: "error" } | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const steps = stepFields(data.type);
  const total = steps.length;

  const set = <K extends keyof State>(key: K, value: State[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const err = (k: keyof State) => (errors[k] ? labels.errors[errors[k]!] : undefined);

  const focusFirstError = (keys: Array<keyof State>) => {
    requestAnimationFrame(() => {
      const el = formRef.current?.querySelector<HTMLElement>(
        keys.map((k) => `[name="${k}"][aria-invalid="true"]`).join(",") || "[aria-invalid='true']",
      );
      el?.focus();
    });
  };

  const validateStep = (index: number) => {
    const next: Partial<Record<keyof State, ErrorKey>> = {};
    for (const key of steps[index]) {
      if (key === "type") {
        if (!data.type) next.type = "required";
        continue;
      }
      const v = validators[key];
      if (!v) continue;
      const r = v.safeParse(data[key]);
      if (!r.success) next[key] = (r.error?.issues[0]?.message as ErrorKey) ?? "required";
    }
    setErrors((e) => ({ ...e, ...next }));
    const keys = Object.keys(next) as Array<keyof State>;
    if (keys.length) focusFirstError(keys);
    return keys.length === 0;
  };

  const goTo = (i: number) => {
    setStep(i);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const onNext = () => {
    if (validateStep(step)) goTo(step + 1);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < total - 1) return onNext();
    if (!validateStep(step)) return;

    const payload =
      data.type === "collective"
        ? {
            type: "collective",
            orgName: data.orgName,
            contactPerson: data.contactPerson,
            orgType: data.orgType,
            phone: data.phone,
            email: data.email,
            region: data.region,
            experience: data.experience,
            message: data.message,
            consent: data.consent,
            website: data.website,
          }
        : {
            type: "individual",
            fullName: data.fullName,
            birthDate: data.birthDate,
            phone: data.phone,
            email: data.email,
            region: data.region,
            role: data.role,
            club: data.club,
            experience: data.experience,
            message: data.message,
            consent: data.consent,
            website: data.website,
          };

    startTransition(async () => {
      try {
        const res = await submitMembershipApplication(locale, payload);
        if (res.status === "invalid") {
          setErrors(res.fieldErrors as Partial<Record<keyof State, ErrorKey>>);
          const firstStep = steps.findIndex((s) => s.some((k) => k in res.fieldErrors));
          goTo(firstStep >= 0 ? firstStep : 0);
          return;
        }
        setResult(res);
        requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      } catch {
        setResult({ status: "error" });
      }
    });
  };

  if (result?.status === "success") {
    return (
      <div ref={topRef} role="status" className="scroll-mt-32 border border-ink-950/15 p-8 sm:p-12">
        <span className="grid size-14 place-items-center bg-verdant-500 text-ink-950">
          <CheckIcon size={28} />
        </span>
        <h3 className="mt-8 t-display-md">{m.successTitle}</h3>
        <p className="mt-4 max-w-lg t-body text-ink-950/70">{m.successText}</p>
        <p className="mt-8 t-label text-stone-600">
          {m.reference}: <span className="font-semibold tracking-[0.1em] text-ink-950">{result.reference}</span>
        </p>
        <Button
          type="button"
          variant="secondary"
          tone="light"
          className="mt-10"
          onClick={() => {
            setData(initial);
            setErrors({});
            setResult(null);
            setStep(0);
          }}
        >
          {m.again}
        </Button>
      </div>
    );
  }

  const regionName = regions.find((r) => r.value === data.region)?.label ?? "—";
  const summary: Array<[string, string]> =
    data.type === "collective"
      ? [
          [m.type, m.types.collective.title],
          [m.orgName, data.orgName],
          [m.contactPerson, data.contactPerson],
          [m.orgType, data.orgType ? m.orgTypes[data.orgType as keyof typeof m.orgTypes] : "—"],
          [m.phone, data.phone],
          [m.email, data.email],
          [m.region, regionName],
        ]
      : [
          [m.type, m.types.individual.title],
          [m.fullName, data.fullName],
          [m.birthDate, data.birthDate],
          [m.phone, data.phone],
          [m.email, data.email],
          [m.region, regionName],
          [m.role, data.role ? m.roles[data.role as keyof typeof m.roles] : "—"],
        ];

  return (
    <div ref={topRef} className="scroll-mt-32">
      {/* Progress */}
      <ol className="grid grid-cols-4 gap-2" aria-label={`${labels.step} ${step + 1} ${labels.of} ${total}`}>
        {m.steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <span className={cn("block h-[3px] transition-colors duration-500", i <= step ? "bg-ink-950" : "bg-ink-950/15")} />
            <span className={cn("mt-3 hidden t-label sm:block", i === step ? "text-ink-950" : "text-stone-500")}>
              0{i + 1} · {s}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 t-label text-stone-600 sm:hidden">
        {labels.step} {step + 1} {labels.of} {total} · {m.steps[step]}
      </p>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-12">
        {/* Honeypot — hidden from people and assistive tech */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" name="website" value={data.website} onChange={(e) => set("website", e.target.value)} />
          </label>
        </div>

        <div key={step} className="animate-fade-up [animation-duration:600ms]">
          {step === 0 && (
            <ChoiceCards
              legend={m.type}
              name="type"
              value={data.type}
              onChange={(v) => set("type", v as MType)}
              error={err("type")}
              options={(["individual", "collective"] as const).map((k) => ({ value: k, title: m.types[k].title, text: m.types[k].text }))}
            />
          )}

          {step === 1 && (
            <div className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
              {data.type === "collective" ? (
                <>
                  <TextField className="sm:col-span-2" label={m.orgName} name="orgName" required autoComplete="organization" value={data.orgName} onChange={(e) => set("orgName", e.target.value)} error={err("orgName")} />
                  <TextField label={m.contactPerson} name="contactPerson" required autoComplete="name" value={data.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} error={err("contactPerson")} />
                  <SelectField label={m.orgType} name="orgType" required placeholder="—" value={data.orgType} onChange={(e) => set("orgType", e.target.value)} error={err("orgType")} options={(["club", "school", "other"] as const).map((k) => ({ value: k, label: m.orgTypes[k] }))} />
                </>
              ) : (
                <>
                  <TextField className="sm:col-span-2" label={m.fullName} name="fullName" required autoComplete="name" value={data.fullName} onChange={(e) => set("fullName", e.target.value)} error={err("fullName")} />
                  <TextField label={m.birthDate} name="birthDate" type="date" required autoComplete="bday" value={data.birthDate} onChange={(e) => set("birthDate", e.target.value)} error={err("birthDate")} />
                  <div className="hidden sm:block" />
                </>
              )}
              <TextField label={m.phone} name="phone" type="tel" required inputMode="tel" autoComplete="tel" placeholder="+998 __ ___ __ __" value={data.phone} onChange={(e) => set("phone", e.target.value)} error={err("phone")} />
              <TextField label={m.email} name="email" type="email" required autoComplete="email" value={data.email} onChange={(e) => set("email", e.target.value)} error={err("email")} />
              <SelectField className="sm:col-span-2" label={m.region} name="region" required placeholder={m.regionPlaceholder} value={data.region} onChange={(e) => set("region", e.target.value)} error={err("region")} options={regions} />
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-9">
              {data.type !== "collective" && (
                <>
                  <SelectField label={m.role} name="role" required placeholder="—" value={data.role} onChange={(e) => set("role", e.target.value)} error={err("role")} options={(["athlete", "coach", "judge", "enthusiast", "other"] as const).map((k) => ({ value: k, label: m.roles[k] }))} />
                  <TextField label={m.club} name="club" optionalLabel={labels.optional} hint={m.clubHint} value={data.club} onChange={(e) => set("club", e.target.value)} error={err("club")} />
                </>
              )}
              <TextArea label={m.experience} name="experience" optionalLabel={labels.optional} hint={m.experienceHint} value={data.experience} onChange={(e) => set("experience", e.target.value)} error={err("experience")} maxLength={1000} />
              <TextArea label={m.message} name="message" optionalLabel={labels.optional} hint={m.messageHint} value={data.message} onChange={(e) => set("message", e.target.value)} error={err("message")} maxLength={1500} />
            </div>
          )}

          {step === 3 && (
            <div>
              <p className="t-body text-ink-950/70">{m.review}</p>
              <dl className="mt-6 divide-y divide-ink-950/10 border-y border-ink-950/10">
                {summary.map(([k, v]) => (
                  <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-3 sm:gap-6">
                    <dt className="t-label text-stone-600 sm:pt-1">{k}</dt>
                    <dd className="break-words sm:col-span-2">{v || "—"}</dd>
                  </div>
                ))}
              </dl>
              <Checkbox
                className="mt-10"
                name="consent"
                checked={data.consent}
                onChange={(v) => set("consent", v)}
                error={err("consent")}
                label={
                  <>
                    {m.consent}{" "}
                    <Link href={privacyHref} className="underline decoration-ink-950/30 underline-offset-4 hover:decoration-azure-700" target="_blank">
                      {privacyLabel}
                    </Link>
                  </>
                }
              />
            </div>
          )}
        </div>

        {result?.status === "error" && (
          <div role="alert" className="mt-10 flex gap-4 border border-crimson-500/40 bg-crimson-500/[0.05] p-5">
            <AlertIcon className="shrink-0 text-crimson-500" />
            <div>
              <p className="font-semibold">{labels.errorTitle}</p>
              <p className="mt-1 t-small text-ink-950/70">{labels.errorText}</p>
            </div>
          </div>
        )}

        <div className="mt-12 flex flex-col-reverse gap-3 border-t border-ink-950/10 pt-8 xs:flex-row xs:items-center xs:justify-between">
          {step > 0 ? (
            <Button type="button" variant="secondary" tone="light" onClick={() => goTo(step - 1)} disabled={pending}>
              {labels.back}
            </Button>
          ) : (
            <span />
          )}
          {step < total - 1 ? (
            <Button type="button" tone="light" arrow onClick={onNext}>
              {labels.next}
            </Button>
          ) : (
            <Button type="submit" tone="light" arrow={!pending} disabled={pending} aria-busy={pending}>
              {pending ? labels.sending : m.submit}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
