"use client";

/* eslint-disable @next/next/no-img-element -- admin previews show raw uploads */
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { isRichEmpty, type RichDoc } from "@/lib/rich-text";
import type { ActionResult } from "../actions/result";
import { LOCALE_NAMES, LOCALES, type FieldDef, type FieldErrors, type Values } from "../fields";
import { useT } from "../i18n/client";
import type { T } from "../i18n/core";
import { MediaPicker } from "./MediaPicker";
import { RichTextEditor } from "./RichTextEditor";
import { button, inputClass } from "./ui";
import { useUpload } from "./upload";

type SaveFn = (values: Values) => Promise<ActionResult<Record<string, unknown>>>;

const LOCALIZED = new Set(["ltext", "ltextarea", "llist", "lparagraphs", "richtext"]);
const hasLocalized = (fields: FieldDef[]): boolean =>
  fields.some((f) => LOCALIZED.has(f.type) || f.type === "image" || (f.type === "repeater" && hasLocalized(f.fields)));

const filled = (v: unknown) => (typeof v === "string" ? !!v.trim() : !isRichEmpty(v as RichDoc | null));

/** Share of localized fields filled in for a language (for the tab indicator). */
function completeness(fields: FieldDef[], values: Values, locale: Locale) {
  let total = 0;
  let done = 0;
  for (const f of fields) {
    if (!LOCALIZED.has(f.type)) continue;
    const v = (values[f.name] ?? {}) as Record<string, unknown>;
    if (!LOCALES.some((l) => filled(v[l]))) continue;
    total++;
    if (filled(v[locale])) done++;
  }
  return total === 0 ? null : done / total;
}

export function Editor({
  fields,
  initial,
  save,
  redirectOnCreate,
  submitLabel,
  viewHref,
  previewHref,
}: {
  fields: FieldDef[];
  initial: Values;
  save: SaveFn;
  /** For "new" forms: build the edit URL from the saved id. */
  redirectOnCreate?: string;
  submitLabel?: string;
  /** Public page of a published record. */
  viewHref?: string | null;
  /** Draft preview on the real site (saved version). */
  previewHref?: string | null;
}) {
  const t = useT();
  const router = useRouter();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [locale, setLocale] = useState<Locale>("uz");
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const localized = useMemo(() => hasLocalized(fields), [fields]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Ctrl+S / Cmd+S saves the form.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const set = (name: string, v: unknown) => {
    setValues((prev) => ({ ...prev, [name]: v }));
    setDirty(true);
    setStatus(null);
    if (errors[name]) setErrors(({ [name]: _removed, ...rest }) => rest);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    start(async () => {
      let res: Awaited<ReturnType<SaveFn>>;
      try {
        res = await save(values);
      } catch {
        setStatus({ tone: "error", text: t("Saqlab boʻlmadi. Aloqani tekshirib, qayta urinib koʻring.") });
        return;
      }
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setStatus({ tone: "error", text: res.error });
        const first = Object.keys(res.fieldErrors ?? {})[0];
        requestAnimationFrame(() =>
          formRef.current
            ?.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] textarea, [data-field="${first}"] select, [data-field="${first}"] [contenteditable]`)
            ?.focus(),
        );
        return;
      }
      setDirty(false);
      setErrors({});
      setStatus({ tone: "ok", text: t("Saqlandi.") });
      if (redirectOnCreate && typeof res.id === "string") router.push(redirectOnCreate.replace("{id}", res.id));
      else router.refresh();
    });
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="pb-28">
      {localized && (
        <div className="sticky top-14 z-20 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-b border-ink-950/10 bg-[#f4f2ee]/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:top-0">
          <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-stone-600">{t("Til:")}</span>
          <div role="tablist" className="flex gap-1">
            {LOCALES.map((l) => {
              const c = completeness(fields, values, l);
              return (
                <button
                  key={l}
                  type="button"
                  role="tab"
                  aria-selected={locale === l}
                  onClick={() => setLocale(l)}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 border px-3 text-[13px] font-semibold",
                    locale === l ? "border-ink-950 bg-ink-950 text-white" : "border-ink-950/15 bg-white text-ink-950 hover:border-ink-950/40",
                  )}
                >
                  {LOCALE_NAMES[l]}
                  {c != null && (
                    <span
                      title={t("{p}% toʻldirilgan", { p: Math.round(c * 100) })}
                      className={cn("size-2 rounded-full", c === 1 ? "bg-verdant-500" : c > 0 ? "bg-[#f5b301]" : "bg-crimson-500")}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <span className="hidden text-[12px] text-stone-600 md:inline">{t("Tarjima kiritilmagan tilda oʻzbekcha matn koʻrsatiladi.")}</span>
        </div>
      )}

      <FieldGrid fields={fields} values={values} errors={errors} locale={locale} onChange={set} />

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-950/10 bg-white/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <p
            role="status"
            className={cn(
              "text-[13px] font-medium",
              status?.tone === "error" ? "text-crimson-500" : status?.tone === "ok" ? "text-verdant-700" : dirty ? "text-[#8a5a00]" : "text-stone-600",
            )}
          >
            {status?.text ?? (dirty ? t("Saqlanmagan oʻzgarishlar bor.") : t("Oʻzgarishlar yoʻq."))}
          </p>
          <div className="flex flex-wrap gap-2">
            {previewHref && (
              <a
                href={dirty ? undefined : previewHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={dirty}
                title={dirty ? t("Avval oʻzgarishlarni saqlang") : t("Saqlangan versiyani saytda koʻrish (qoralama boʻlsa ham)")}
                className={button("secondary", dirty ? "pointer-events-none opacity-50" : "")}
              >
                {t("Koʻrib chiqish")}
              </a>
            )}
            {viewHref && (
              <a href={viewHref} target="_blank" rel="noopener noreferrer" className={button("secondary")}>
                {t("Saytda koʻrish ↗")}
              </a>
            )}
            <button type="submit" disabled={pending} className={button("primary", "min-w-32")} title="Ctrl+S">
              {pending ? t("Saqlanmoqda…") : (submitLabel ?? t("Saqlash"))}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------- Fields */

function FieldGrid({
  fields,
  values,
  errors,
  locale,
  onChange,
  prefix = "",
}: {
  fields: FieldDef[];
  values: Values;
  errors: FieldErrors;
  locale: Locale;
  onChange: (name: string, v: unknown) => void;
  prefix?: string;
}) {
  const t = useT();
  return (
    <div className="grid grid-cols-12 gap-x-5 gap-y-6">
      {fields.map((f) => {
        if (f.type === "heading") {
          return (
            <h2 key={f.name} className="col-span-12 mt-4 border-b border-ink-950/10 pb-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-azure-700 first:mt-0">
              {t(f.label)}
            </h2>
          );
        }
        const span = f.width === "half" ? "sm:col-span-6" : f.width === "third" ? "sm:col-span-4" : "";
        return (
          <div key={f.name} data-field={prefix + f.name} className={cn("col-span-12", span)}>
            <Field def={f} value={values[f.name]} error={errors[prefix + f.name]} errors={errors} prefix={prefix} locale={locale} onChange={(v) => onChange(f.name, v)} />
          </div>
        );
      })}
    </div>
  );
}

function Label({ htmlFor, id, def, suffix, t }: { htmlFor?: string; id?: string; def: FieldDef; suffix?: string; t: T }) {
  return (
    <label id={id} htmlFor={htmlFor} className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold text-ink-950">
      {t(def.label)}
      {def.required && <span className="text-crimson-500">*</span>}
      {suffix && <span className="bg-ink-950/[0.06] px-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-stone-600">{suffix}</span>}
    </label>
  );
}

function Help({ def, error, t }: { def: FieldDef; error?: string; t: T }) {
  if (error) return <p className="mt-1.5 text-[13px] font-medium text-crimson-500">{error}</p>;
  if (def.help) return <p className="mt-1.5 text-[13px] text-stone-600">{t(def.help)}</p>;
  return null;
}

function Field({
  def,
  value,
  error,
  errors,
  prefix,
  locale,
  onChange,
}: {
  def: FieldDef;
  value: unknown;
  error?: string;
  errors: FieldErrors;
  prefix: string;
  locale: Locale;
  onChange: (v: unknown) => void;
}) {
  const t = useT();
  const id = useId();
  const invalid = error ? true : undefined;

  switch (def.type) {
    case "text":
    case "email":
    case "url":
    case "tel":
      return (
        <>
          <Label htmlFor={id} def={def} t={t} />
          <input
            id={id}
            type={def.type === "url" && def.allowSitePath ? "text" : def.type}
            inputMode={def.type === "url" ? "url" : undefined}
            value={(value as string) ?? ""}
            placeholder={def.placeholder ? t(def.placeholder) : undefined}
            aria-invalid={invalid}
            onChange={(e) => onChange(e.target.value)}
            className={inputClass}
          />
          <Help def={def} error={error} t={t} />
        </>
      );
    case "textarea":
      return (
        <>
          <Label htmlFor={id} def={def} t={t} />
          <textarea id={id} rows={def.rows ?? 4} value={(value as string) ?? ""} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} className={inputClass} />
          <Help def={def} error={error} t={t} />
        </>
      );
    case "number":
      return (
        <>
          <Label htmlFor={id} def={def} t={t} />
          <input id={id} type="number" inputMode="numeric" min={def.min} max={def.max} value={(value as string) ?? ""} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} className={inputClass} />
          <Help def={def} error={error} t={t} />
        </>
      );
    case "date":
      return (
        <>
          <Label htmlFor={id} def={def} t={t} />
          <input id={id} type="date" value={(value as string) ?? ""} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} className={inputClass} />
          <Help def={def} error={error} t={t} />
        </>
      );
    case "select":
      return (
        <>
          <Label htmlFor={id} def={def} t={t} />
          <select id={id} value={(value as string) ?? ""} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} className={inputClass}>
            <option value="">{def.allowEmpty || !def.required ? t("— tanlanmagan —") : t("— tanlang —")}</option>
            {def.options.map((o) => (
              <option key={o.value} value={o.value}>
                {t(o.label)}
              </option>
            ))}
          </select>
          <Help def={def} error={error} t={t} />
        </>
      );
    case "switch":
      return (
        <div className="flex items-start gap-3 border border-ink-950/10 bg-white p-4">
          <button
            id={id}
            type="button"
            role="switch"
            aria-checked={!!value}
            onClick={() => onChange(!value)}
            className={cn("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors", value ? "bg-verdant-500" : "bg-ink-950/20")}
          >
            <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", value ? "left-[1.375rem]" : "left-0.5")} />
          </button>
          <div>
            <label htmlFor={id} className="text-[14px] font-semibold text-ink-950">
              {t(def.label)}
            </label>
            <Help def={def} error={error} t={t} />
          </div>
        </div>
      );
    case "checkboxes": {
      const arr = (value as string[]) ?? [];
      return (
        <fieldset>
          <legend className="mb-2 text-[13px] font-semibold text-ink-950">{t(def.label)}</legend>
          <div className="flex flex-wrap gap-2">
            {def.options.map((o) => {
              const on = arr.includes(o.value);
              return (
                <label key={o.value} className={cn("inline-flex cursor-pointer items-center gap-2 border px-3 py-2 text-[14px]", on ? "border-ink-950 bg-ink-950 text-white" : "border-ink-950/15 bg-white")}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => onChange(on ? arr.filter((x) => x !== o.value) : [...arr, o.value])} />
                  {t(o.label)}
                </label>
              );
            })}
          </div>
          <Help def={def} error={error} t={t} />
        </fieldset>
      );
    }
    case "richtext": {
      const obj = (value ?? { uz: null, ru: null, en: null }) as Record<string, RichDoc | null>;
      const missing = LOCALES.filter((l) => l !== locale && isRichEmpty(obj[l]) && !isRichEmpty(obj[locale]));
      return (
        <>
          <Label id={id} def={def} suffix={locale} t={t} />
          <RichTextEditor key={locale} value={obj[locale] ?? null} onChange={(doc) => onChange({ ...obj, [locale]: doc })} labelledBy={id} invalid={!!error} />
          {!error && missing.length > 0 && (
            <p className="mt-1.5 text-[12px] text-[#8a5a00]">
              {t("Tarjima yoʻq:")} {missing.map((l) => l.toUpperCase()).join(", ")}
            </p>
          )}
          <Help def={def} error={error} t={t} />
        </>
      );
    }
    case "ltext":
    case "ltextarea":
    case "llist":
    case "lparagraphs": {
      const obj = (value ?? { uz: "", ru: "", en: "" }) as Record<string, string>;
      const multiline = def.type !== "ltext";
      const rows = "rows" in def && def.rows ? def.rows : def.type === "llist" ? 4 : 5;
      const missing = LOCALES.filter((l) => l !== locale && !(obj[l] ?? "").trim() && (obj[locale] ?? "").trim());
      return (
        <>
          <Label htmlFor={id} def={def} suffix={locale} t={t} />
          {multiline ? (
            <textarea
              id={id}
              rows={rows}
              value={obj[locale] ?? ""}
              aria-invalid={invalid}
              onChange={(e) => onChange({ ...obj, [locale]: e.target.value })}
              className={inputClass}
            />
          ) : (
            <input
              id={id}
              type="text"
              value={obj[locale] ?? ""}
              placeholder={def.type === "ltext" && def.placeholder ? t(def.placeholder) : undefined}
              aria-invalid={invalid}
              onChange={(e) => onChange({ ...obj, [locale]: e.target.value })}
              className={inputClass}
            />
          )}
          {!error && missing.length > 0 && (
            <p className="mt-1.5 text-[12px] text-[#8a5a00]">
              {t("Tarjima yoʻq:")} {missing.map((l) => l.toUpperCase()).join(", ")}
            </p>
          )}
          <Help def={def} error={error} t={t} />
        </>
      );
    }
    case "image":
      return <ImageField def={def} value={value as ImageValue | null} error={error} locale={locale} onChange={onChange} />;
    case "pdf":
      return <PdfField def={def} value={(value as string) ?? ""} error={error} onChange={onChange} />;
    case "repeater": {
      const rows = (value as Values[]) ?? [];
      const update = (i: number, name: string, v: unknown) => onChange(rows.map((r, j) => (j === i ? { ...r, [name]: v } : r)));
      return (
        <fieldset>
          <legend className="mb-2 text-[13px] font-semibold text-ink-950">{t(def.label)}</legend>
          <div className="space-y-3">
            {rows.map((row, i) => (
              <div key={i} className="border border-ink-950/10 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[12px] font-bold text-stone-600">#{i + 1}</span>
                  <div className="flex gap-1">
                    <button type="button" disabled={i === 0} className={button("ghost", "h-8 px-2")} onClick={() => { const r = [...rows]; [r[i - 1], r[i]] = [r[i], r[i - 1]]; onChange(r); }} aria-label={t("Yuqoriga")}>↑</button>
                    <button type="button" disabled={i === rows.length - 1} className={button("ghost", "h-8 px-2")} onClick={() => { const r = [...rows]; [r[i + 1], r[i]] = [r[i], r[i + 1]]; onChange(r); }} aria-label={t("Pastga")}>↓</button>
                    <button type="button" className={button("ghost", "h-8 px-2 text-crimson-500")} onClick={() => onChange(rows.filter((_, j) => j !== i))}>{t("Oʻchirish")}</button>
                  </div>
                </div>
                <FieldGrid fields={def.fields} values={row} errors={errors} locale={locale} prefix={`${prefix}${def.name}.${i}.`} onChange={(n, v) => update(i, n, v)} />
              </div>
            ))}
          </div>
          <button
            type="button"
            className={button("secondary", "mt-3")}
            onClick={() => onChange([...rows, Object.fromEntries(def.fields.map((f) => [f.name, LOCALIZED.has(f.type) ? { uz: "", ru: "", en: "" } : f.type === "image" ? null : ""]))])}
          >
            + {t(def.addLabel)}
          </button>
          <Help def={def} error={error} t={t} />
        </fieldset>
      );
    }
  }
  return null;
}

/* ------------------------------------------------------------ Uploads */

type ImageValue = { src: string; alt: Record<string, string>; focus?: string };

function ImageField({
  def,
  value,
  error,
  locale,
  onChange,
}: {
  def: Extract<FieldDef, { type: "image" }>;
  value: ImageValue | null;
  error?: string;
  locale: Locale;
  onChange: (v: unknown) => void;
}) {
  const t = useT();
  const inputId = useId();
  const { busy, err, upload } = useUpload("image");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [x, y] = (value?.focus ?? "50% 50%").split(" ").map((p) => parseInt(p, 10));
  const contain = def.fit === "contain";

  const choose = (src: string) => onChange({ src, alt: value?.alt ?? { uz: "", ru: "", en: "" }, focus: value?.src === src ? value?.focus : undefined });
  const pick = async (file: File | undefined) => {
    if (!file) return;
    const res = await upload(file);
    if (res) choose(res.src);
  };

  return (
    <div>
      <Label htmlFor={inputId} def={def} t={t} />
      <div className="grid gap-4 border border-ink-950/10 bg-white p-4 sm:grid-cols-[minmax(0,260px)_1fr]">
        <div>
          {value?.src && contain ? (
            <div className="relative overflow-hidden border border-ink-950/10 bg-white" style={{ aspectRatio: def.aspect ?? "4/3" }}>
              <img src={value.src} alt="" className="absolute inset-0 h-full w-full object-contain p-5" />
            </div>
          ) : value?.src ? (
            <div
              className="relative cursor-crosshair overflow-hidden bg-ink-950/5"
              style={{ aspectRatio: def.aspect ?? "4/3" }}
              title={t("Kadr markazini tanlash uchun rasm ustiga bosing")}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const fx = Math.round(((e.clientX - r.left) / r.width) * 100);
                const fy = Math.round(((e.clientY - r.top) / r.height) * 100);
                onChange({ ...value, focus: `${fx}% ${fy}%` });
              }}
            >
              <img src={value.src} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: value.focus ?? "50% 50%" }} />
              <span className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]" style={{ left: `${x}%`, top: `${y}%` }} />
            </div>
          ) : (
            <label
              htmlFor={inputId}
              className="grid cursor-pointer place-items-center border-2 border-dashed border-ink-950/15 bg-ink-950/[0.02] text-center text-[13px] text-stone-600 hover:border-azure-600"
              style={{ aspectRatio: def.aspect ?? "4/3" }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pick(e.dataTransfer.files[0]);
              }}
            >
              <span className="px-4">
                {busy ? t("Yuklanmoqda…") : t("Rasmni tanlang yoki shu yerga tashlang")}
                <span className="mt-1 block text-[11px]">JPG, PNG, WebP</span>
              </span>
            </label>
          )}
        </div>
        <div className="space-y-3">
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            onChange={(e) => {
              pick(e.target.files?.[0] ?? undefined);
              e.target.value = "";
            }}
          />
          <div className="flex flex-wrap gap-2">
            <label htmlFor={inputId} className={button("secondary", "cursor-pointer")}>
              {busy ? t("Yuklanmoqda…") : value?.src ? t("Rasmni almashtirish") : t("Rasm yuklash")}
            </label>
            <button type="button" className={button("secondary")} onClick={() => setPickerOpen(true)}>
              {t("Kutubxonadan tanlash")}
            </button>
            {value?.src && (
              <button type="button" className={button("danger")} onClick={() => onChange(null)}>
                {t("Olib tashlash")}
              </button>
            )}
          </div>
          {value?.src && (
            <>
              {!contain && (
                <p className="text-[12px] text-stone-600">{t("Kadr fokusi: {f} — rasm ustiga bosib oʻzgartiring.", { f: value.focus ?? "50% 50%" })}</p>
              )}
              <div>
                <label className="mb-1 flex items-center gap-2 text-[12px] font-semibold text-ink-950">
                  {t("Rasm tavsifi (alt)")}
                  <span className="bg-ink-950/[0.06] px-1.5 text-[10px] font-bold uppercase text-stone-600">{locale}</span>
                </label>
                <input
                  type="text"
                  value={value.alt?.[locale] ?? ""}
                  onChange={(e) => onChange({ ...value, alt: { ...value.alt, [locale]: e.target.value } })}
                  placeholder={t("Masalan: Federatsiya Prezidenti portreti")}
                  className={inputClass}
                />
              </div>
            </>
          )}
          {(err || error) && <p className="text-[13px] font-medium text-crimson-500">{err ?? error}</p>}
          {def.help && !err && !error && <p className="text-[13px] text-stone-600">{t(def.help)}</p>}
        </div>
      </div>
      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(m) => {
          setPickerOpen(false);
          choose(m.src);
        }}
      />
    </div>
  );
}

function PdfField({ def, value, error, onChange }: { def: FieldDef; value: string; error?: string; onChange: (v: unknown) => void }) {
  const t = useT();
  const inputId = useId();
  const { busy, err, upload } = useUpload("document");
  return (
    <div>
      <Label htmlFor={inputId} def={def} t={t} />
      <div className="flex flex-wrap items-center gap-3 border border-ink-950/10 bg-white p-4">
        <input
          id={inputId}
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            const res = await upload(f);
            if (res) onChange(res.src);
          }}
        />
        {value ? (
          <a href={value} target="_blank" rel="noopener noreferrer" className="text-[14px] font-semibold text-azure-700 underline">
            {t("Yuklangan faylni ochish")}
          </a>
        ) : (
          <span className="text-[14px] text-stone-600">{t("Fayl yuklanmagan")}</span>
        )}
        <label htmlFor={inputId} className={button("secondary", "cursor-pointer")}>
          {busy ? t("Yuklanmoqda…") : value ? t("Almashtirish") : t("PDF yuklash")}
        </label>
        {value && (
          <button type="button" className={button("danger")} onClick={() => onChange("")}>
            {t("Olib tashlash")}
          </button>
        )}
      </div>
      {(err || error) && <p className="mt-1.5 text-[13px] font-medium text-crimson-500">{err ?? error}</p>}
      {def.help && <p className="mt-1.5 text-[13px] text-stone-600">{t(def.help)}</p>}
    </div>
  );
}
