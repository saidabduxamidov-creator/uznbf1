"use client";

import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor as TiptapEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { safeHref, type RichDoc } from "@/lib/rich-text";
import { useT } from "../i18n/client";
import { MediaPicker } from "./MediaPicker";
import { button, inputClass } from "./ui";

/**
 * Formatted text editor (Tiptap). Produces the JSON document format that
 * lib/rich-text.ts validates on save and components/ui/RichText renders.
 */
export function RichTextEditor({
  value,
  onChange,
  labelledBy,
  invalid,
}: {
  value: RichDoc | null;
  onChange: (doc: RichDoc | null) => void;
  labelledBy: string;
  invalid?: boolean;
}) {
  const t = useT();
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", protocols: ["mailto", "tel"] },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder: t("Matnni shu yerga yozing yoki joylashtiring…") }),
    ],
    content: value ?? "",
    // ProseMirror builds attrs with null prototypes; a JSON round-trip gives
    // plain objects that server actions can serialise.
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? null : (JSON.parse(JSON.stringify(editor.getJSON())) as RichDoc)),
    editorProps: {
      attributes: {
        class: "rich-text admin-rte min-h-72 px-4 py-4 text-[15px] leading-[1.75] text-ink-950/85 outline-none",
        "aria-labelledby": labelledBy,
        "aria-multiline": "true",
        role: "textbox",
      },
    },
  });

  return (
    <div className={cn("border bg-white focus-within:border-azure-600 focus-within:ring-2 focus-within:ring-azure-500/20", invalid ? "border-crimson-500" : "border-ink-950/15")}>
      {editor ? <Toolbar editor={editor} /> : <div className="h-11 border-b border-ink-950/10 bg-ink-950/[0.02]" />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: TiptapEditor }) {
  const t = useT();
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const altId = useId();
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      p: e.isActive("paragraph"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      image: e.isActive("image"),
      imageAlt: e.isActive("image") ? String(e.getAttributes("image").alt ?? "") : "",
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();

  const openLink = () => {
    setLinkValue(String(editor.getAttributes("link").href ?? ""));
    setLinkOpen(true);
  };
  const applyLink = () => {
    let v = linkValue.trim();
    if (v && !/^([a-z]+:|\/|#)/i.test(v)) v = v.includes("@") && !v.includes("/") ? `mailto:${v}` : `https://${v}`;
    if (!v) chain().extendMarkRange("link").unsetLink().run();
    else if (safeHref(v)) chain().extendMarkRange("link").setLink({ href: v }).run();
    else return;
    setLinkOpen(false);
  };

  return (
    <div className="sticky top-[117px] z-10 border-b border-ink-950/10 bg-[#fbfaf8] lg:top-[61px]">
      <div role="toolbar" aria-label={t("Matn formati")} className="flex flex-wrap items-center gap-0.5 p-1.5">
        <Btn on={s.p && !s.h2 && !s.h3} label={t("Oddiy matn")} onClick={() => chain().setParagraph().run()}>
          <span className="text-[13px] font-semibold">{t("Matn")}</span>
        </Btn>
        <Btn on={s.h2} label={t("Sarlavha")} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
          <span className="text-[13px] font-bold">H2</span>
        </Btn>
        <Btn on={s.h3} label={t("Kichik sarlavha")} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
          <span className="text-[12px] font-bold">H3</span>
        </Btn>
        <Sep />
        <Btn on={s.bold} label={t("Qalin")} shortcut="Ctrl+B" onClick={() => chain().toggleBold().run()}>
          <Icon d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" bold />
        </Btn>
        <Btn on={s.italic} label={t("Kursiv")} shortcut="Ctrl+I" onClick={() => chain().toggleItalic().run()}>
          <Icon d="M14 5h-4M14 19h-4M13 5l-2 14" />
        </Btn>
        <Btn on={s.underline} label={t("Tagiga chizilgan")} shortcut="Ctrl+U" onClick={() => chain().toggleUnderline().run()}>
          <Icon d="M7 5v6a5 5 0 0 0 10 0V5M6 20h12" />
        </Btn>
        <Btn on={s.strike} label={t("Ustidan chizilgan")} onClick={() => chain().toggleStrike().run()}>
          <Icon d="M5 12h14M16 7.5C15.4 6 13.9 5 12 5c-2.5 0-4 1.3-4 3 0 1.4.9 2.3 2.5 3M8 16.5c.6 1.5 2.1 2.5 4 2.5 2.5 0 4-1.3 4-3 0-.6-.2-1.2-.5-1.6" />
        </Btn>
        <Sep />
        <Btn on={s.bullet} label={t("Roʻyxat")} onClick={() => chain().toggleBulletList().run()}>
          <Icon d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
        </Btn>
        <Btn on={s.ordered} label={t("Raqamli roʻyxat")} onClick={() => chain().toggleOrderedList().run()}>
          <Icon d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M3.5 14.5a1.5 1.5 0 1 1 2.5 1L3.5 19H6" />
        </Btn>
        <Btn on={s.quote} label={t("Iqtibos")} onClick={() => chain().toggleBlockquote().run()}>
          <Icon d="M6 17c-1.5 0-2.5-1.2-2.5-3 0-3.5 2-6 5-7M16 17c-1.5 0-2.5-1.2-2.5-3 0-3.5 2-6 5-7M4 13h4v4H4zM14 13h4v4h-4z" />
        </Btn>
        <Btn label={t("Ajratuvchi chiziq")} onClick={() => chain().setHorizontalRule().run()}>
          <Icon d="M4 12h16" />
        </Btn>
        <Sep />
        <Btn on={s.link || linkOpen} label={t("Havola")} onClick={openLink}>
          <Icon d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </Btn>
        <Btn label={t("Rasm qoʻshish")} onClick={() => setPickerOpen(true)}>
          <Icon d="M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9.5h.01" />
        </Btn>
        <Sep />
        <Btn label={t("Bekor qilish")} shortcut="Ctrl+Z" disabled={!s.canUndo} onClick={() => chain().undo().run()}>
          <Icon d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
        </Btn>
        <Btn label={t("Qayta bajarish")} shortcut="Ctrl+Shift+Z" disabled={!s.canRedo} onClick={() => chain().redo().run()}>
          <Icon d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />
        </Btn>
      </div>

      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-t border-ink-950/10 p-2">
          <input
            autoFocus
            value={linkValue}
            onChange={(e) => setLinkValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") setLinkOpen(false);
            }}
            placeholder="https://…"
            aria-label={t("Havola manzili")}
            className={cn(inputClass, "h-9 max-w-md flex-1 py-0 text-[14px]")}
          />
          <button type="button" className={button("primary", "h-9")} onClick={applyLink}>
            {t("Qoʻllash")}
          </button>
          {s.link && (
            <button
              type="button"
              className={button("ghost", "h-9")}
              onClick={() => {
                chain().extendMarkRange("link").unsetLink().run();
                setLinkOpen(false);
              }}
            >
              {t("Havolani olib tashlash")}
            </button>
          )}
          <button type="button" className={button("ghost", "h-9")} onClick={() => setLinkOpen(false)}>
            {t("Bekor")}
          </button>
          <span className="w-full text-[12px] text-stone-600">{t("Avval matnni belgilang, soʻng havolani kiriting.")}</span>
        </div>
      )}

      {s.image && (
        <div className="flex flex-wrap items-center gap-2 border-t border-ink-950/10 p-2">
          <label className="text-[12px] font-semibold text-ink-950" htmlFor={altId}>
            {t("Rasm izohi")}
          </label>
          <input
            id={altId}
            value={s.imageAlt}
            onChange={(e) => editor.chain().updateAttributes("image", { alt: e.target.value }).run()}
            placeholder={t("Rasm ostida koʻrinadi (ixtiyoriy)")}
            className={cn(inputClass, "h-9 max-w-md flex-1 py-0 text-[14px]")}
          />
          <button type="button" className={button("ghost", "h-9 text-crimson-500")} onClick={() => chain().deleteSelection().run()}>
            {t("Rasmni olib tashlash")}
          </button>
        </div>
      )}

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(m) => {
          setPickerOpen(false);
          chain().setImage({ src: m.src, alt: "" }).run();
        }}
      />
    </div>
  );
}

function Btn({
  on,
  label,
  shortcut,
  disabled,
  onClick,
  children,
}: {
  on?: boolean;
  label: string;
  shortcut?: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center px-1.5 text-ink-950/75 transition-colors hover:bg-ink-950/[0.07] hover:text-ink-950 disabled:opacity-30",
        on && "bg-ink-950 text-white hover:bg-ink-950 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}

const Sep = () => <span aria-hidden className="mx-1 h-5 w-px bg-ink-950/15" />;

function Icon({ d, bold }: { d: string; bold?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={bold ? 2.6 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
