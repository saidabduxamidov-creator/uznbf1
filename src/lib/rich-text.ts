/**
 * Rich text for articles and event descriptions.
 *
 * Stored as a small JSON document tree (the ProseMirror / Tiptap format),
 * never as HTML: the public site renders it with React, so stored content
 * cannot inject markup or scripts. `sanitizeRichDoc` keeps only the node
 * types, marks and attributes listed below and is applied on every save.
 *
 * Older content stored as an array of paragraphs is still supported.
 */

export type RichMark =
  | { type: "bold" | "italic" | "underline" | "strike" }
  | { type: "link"; attrs: { href: string } };

export interface RichNode {
  type: string;
  attrs?: Record<string, string | number | null>;
  content?: RichNode[];
  text?: string;
  marks?: RichMark[];
}

export interface RichDoc {
  type: "doc";
  content: RichNode[];
}

/** Rich document, or legacy plain paragraphs. */
export type RichBody = RichDoc | string[];

const BLOCKS = new Set(["paragraph", "heading", "bulletList", "orderedList", "listItem", "blockquote", "horizontalRule", "image", "hardBreak", "text"]);
const SIMPLE_MARKS = new Set(["bold", "italic", "underline", "strike"]);
const MAX_NODES = 5000;
const MAX_DEPTH = 12;

/** Only site-relative paths and http(s) / mailto / tel links are allowed. */
export function safeHref(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const href = v.trim();
  if (href.length > 2000) return null;
  if (/^\/(?!\/)/.test(href) || /^#[\w-]+$/.test(href)) return href;
  if (/^(https?:\/\/|mailto:|tel:)[^\s<>"]+$/i.test(href)) return href;
  return null;
}

/** Images must be uploaded files (or the site's own brand assets). */
export function safeImageSrc(v: unknown): string | null {
  if (typeof v !== "string") return null;
  return /^\/files\/[0-9a-f-]{36}$/i.test(v) || /^\/brand\/[\w.-]+$/.test(v) ? v : null;
}

/** Returns a clean copy of an editor document, or null when it is empty or invalid. */
export function sanitizeRichDoc(input: unknown): RichDoc | null {
  if (!input || typeof input !== "object" || (input as RichNode).type !== "doc") return null;
  let budget = MAX_NODES;

  const clean = (node: unknown, depth: number): RichNode | null => {
    if (!node || typeof node !== "object" || budget-- <= 0 || depth > MAX_DEPTH) return null;
    const n = node as RichNode;
    if (!BLOCKS.has(n.type)) return null;

    if (n.type === "text") {
      if (typeof n.text !== "string" || !n.text) return null;
      const marks: RichMark[] = [];
      for (const m of Array.isArray(n.marks) ? n.marks : []) {
        if (m && SIMPLE_MARKS.has(m.type)) marks.push({ type: m.type as "bold" });
        else if (m?.type === "link") {
          const href = safeHref((m as { attrs?: { href?: unknown } }).attrs?.href);
          if (href) marks.push({ type: "link", attrs: { href } });
        }
      }
      return { type: "text", text: n.text.slice(0, 20000), ...(marks.length ? { marks } : {}) };
    }
    if (n.type === "image") {
      const src = safeImageSrc(n.attrs?.src);
      if (!src) return null;
      const alt = typeof n.attrs?.alt === "string" ? n.attrs.alt.slice(0, 300) : "";
      return { type: "image", attrs: { src, alt } };
    }
    if (n.type === "horizontalRule" || n.type === "hardBreak") return { type: n.type };

    const content = (Array.isArray(n.content) ? n.content : []).map((c) => clean(c, depth + 1)).filter((c): c is RichNode => !!c);
    if (n.type === "heading") {
      const level = n.attrs?.level === 3 ? 3 : 2;
      return { type: "heading", attrs: { level }, content };
    }
    if (n.type === "orderedList") {
      const start = Number(n.attrs?.start);
      return { type: "orderedList", attrs: { start: Number.isInteger(start) && start > 0 && start < 10000 ? start : 1 }, content };
    }
    if ((n.type === "bulletList" || n.type === "orderedList" || n.type === "listItem" || n.type === "blockquote") && !content.length) return null;
    return { type: n.type, content };
  };

  const content = (Array.isArray((input as RichDoc).content) ? (input as RichDoc).content : [])
    .map((c) => clean(c, 1))
    .filter((c): c is RichNode => !!c);
  const doc: RichDoc = { type: "doc", content };
  return isRichEmpty(doc) ? null : doc;
}

/** True when a document has no visible content. */
export function isRichEmpty(body: RichBody | null | undefined): boolean {
  if (!body) return true;
  if (Array.isArray(body)) return body.every((p) => !p.trim());
  const visible = (n: RichNode): boolean =>
    n.type === "image" || n.type === "horizontalRule" || (n.type === "text" && !!n.text?.trim()) || (n.content ?? []).some(visible);
  return !body.content.some(visible);
}

/** Converts legacy paragraphs into a document (used when editing old content). */
export function paragraphsToDoc(paragraphs: string[]): RichDoc {
  return {
    type: "doc",
    content: paragraphs.map((p) => ({ type: "paragraph", content: p ? [{ type: "text", text: p }] : [] })),
  };
}

/** Plain text of a body (search, previews, meta descriptions). */
export function richToText(body: RichBody | null | undefined): string {
  if (!body) return "";
  if (Array.isArray(body)) return body.join("\n\n");
  const walk = (n: RichNode): string =>
    n.type === "text" ? (n.text ?? "") : n.type === "hardBreak" ? "\n" : (n.content ?? []).map(walk).join(n.type.endsWith("List") ? "\n" : "");
  return body.content.map(walk).filter(Boolean).join("\n\n");
}
