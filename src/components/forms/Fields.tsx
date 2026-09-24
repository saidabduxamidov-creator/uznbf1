"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Accessible form controls for light surfaces.
 * Each control wires its label, hint and error through aria attributes.
 */

interface BaseProps {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  optionalLabel?: string;
  className?: string;
}

function useFieldIds(name: string) {
  const id = `${useId()}-${name}`;
  return { id, hintId: `${id}-hint`, errorId: `${id}-error` };
}

function describedBy(ids: ReturnType<typeof useFieldIds>, hint?: string, error?: string) {
  return [hint && ids.hintId, error && ids.errorId].filter(Boolean).join(" ") || undefined;
}

const control = (error?: string) =>
  cn(
    "block w-full border-0 border-b bg-transparent px-0 py-3 text-lg text-ink-950 placeholder:text-stone-500",
    "transition-colors duration-300 focus:outline-none focus:ring-0",
    error ? "border-crimson-500" : "border-ink-950/25 hover:border-ink-950/50 focus:border-azure-700",
  );

function Label({ id, label, required, optionalLabel }: { id: string; label: string; required?: boolean; optionalLabel?: string }) {
  return (
    <label htmlFor={id} className="block t-label text-stone-600">
      {label}
      {required ? (
        <span aria-hidden className="ml-1 text-azure-700">
          *
        </span>
      ) : (
        optionalLabel && <span className="ml-2 normal-case tracking-normal text-stone-500">({optionalLabel})</span>
      )}
    </label>
  );
}

function Messages({ ids, hint, error }: { ids: ReturnType<typeof useFieldIds>; hint?: string; error?: string }) {
  return (
    <>
      {hint && !error && (
        <p id={ids.hintId} className="mt-2 t-small text-stone-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={ids.errorId} role="alert" className="mt-2 t-small text-crimson-500">
          {error}
        </p>
      )}
    </>
  );
}

export function TextField({
  label,
  name,
  error,
  hint,
  required,
  optionalLabel,
  className,
  ...input
}: BaseProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">) {
  const ids = useFieldIds(name);
  return (
    <div className={className}>
      <Label id={ids.id} label={label} required={required} optionalLabel={optionalLabel} />
      <input
        id={ids.id}
        name={name}
        aria-invalid={!!error || undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy(ids, hint, error)}
        className={control(error)}
        {...input}
      />
      <Messages ids={ids} hint={hint} error={error} />
    </div>
  );
}

export function TextArea({
  label,
  name,
  error,
  hint,
  required,
  optionalLabel,
  className,
  ...input
}: BaseProps & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  const ids = useFieldIds(name);
  return (
    <div className={className}>
      <Label id={ids.id} label={label} required={required} optionalLabel={optionalLabel} />
      <textarea
        id={ids.id}
        name={name}
        rows={4}
        aria-invalid={!!error || undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy(ids, hint, error)}
        className={cn(control(error), "resize-y")}
        {...input}
      />
      <Messages ids={ids} hint={hint} error={error} />
    </div>
  );
}

export function SelectField({
  label,
  name,
  error,
  hint,
  required,
  optionalLabel,
  className,
  options,
  placeholder,
  ...input
}: BaseProps &
  Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name"> & {
    options: Array<{ value: string; label: string }>;
    placeholder?: string;
  }) {
  const ids = useFieldIds(name);
  return (
    <div className={className}>
      <Label id={ids.id} label={label} required={required} optionalLabel={optionalLabel} />
      <div className="relative">
        <select
          id={ids.id}
          name={name}
          aria-invalid={!!error || undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy(ids, hint, error)}
          className={cn(control(error), "cursor-pointer appearance-none pr-8", !input.value && "text-stone-500")}
          {...input}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value} className="text-ink-950">
              {o.label}
            </option>
          ))}
        </select>
        <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute right-0 top-1/2 size-4 -translate-y-1/2 text-ink-950/60" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      <Messages ids={ids} hint={hint} error={error} />
    </div>
  );
}

export function Checkbox({
  label,
  name,
  error,
  checked,
  onChange,
  className,
}: {
  label: React.ReactNode;
  name: string;
  error?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  className?: string;
}) {
  const ids = useFieldIds(name);
  return (
    <div className={className}>
      <label htmlFor={ids.id} className="group flex cursor-pointer items-start gap-4">
        <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
          <input
            id={ids.id}
            name={name}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? ids.errorId : undefined}
            className={cn(
              "peer size-5 cursor-pointer appearance-none border bg-transparent transition-colors checked:border-ink-950 checked:bg-ink-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azure-500",
              error ? "border-crimson-500" : "border-ink-950/40 group-hover:border-ink-950",
            )}
          />
          <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute size-3.5 text-bone-50 opacity-0 peer-checked:opacity-100" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="m5 12.5 4.5 4.5L19 7" />
          </svg>
        </span>
        <span className="t-small text-ink-950/80">{label}</span>
      </label>
      {error && (
        <p id={ids.errorId} role="alert" className="mt-2 pl-9 t-small text-crimson-500">
          {error}
        </p>
      )}
    </div>
  );
}

export function ChoiceCards({
  legend,
  name,
  value,
  onChange,
  options,
  error,
}: {
  legend: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; title: string; text: string }>;
  error?: string;
}) {
  return (
    <fieldset>
      <legend className="t-label text-stone-600">{legend}</legend>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {options.map((o, i) => {
          const selected = value === o.value;
          return (
            <label
              key={o.value}
              className={cn(
                "group relative flex cursor-pointer flex-col gap-10 border p-6 transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-azure-500",
                selected ? "border-ink-950 bg-ink-950 text-bone-50" : "border-ink-950/20 hover:border-ink-950/60",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={selected}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span className="flex items-center justify-between">
                <span className={cn("font-display text-sm font-bold tabular", selected ? "text-azure-400" : "text-stone-500")}>
                  0{i + 1}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-5 place-items-center rounded-full border",
                    selected ? "border-azure-400" : "border-ink-950/30",
                  )}
                >
                  {selected && <span className="size-2.5 rounded-full bg-azure-400" />}
                </span>
              </span>
              <span>
                <span className="block t-display-sm">{o.title}</span>
                <span className={cn("mt-2 block t-small", selected ? "text-bone-100/70" : "text-ink-950/60")}>{o.text}</span>
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-2 t-small text-crimson-500">
          {error}
        </p>
      )}
    </fieldset>
  );
}
