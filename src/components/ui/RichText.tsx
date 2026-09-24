/* eslint-disable @next/next/no-img-element -- inline article images keep their natural size */
import { Fragment } from "react";
import { cn } from "@/lib/cn";
import { safeHref, safeImageSrc, type RichBody, type RichMark, type RichNode } from "@/lib/rich-text";

/**
 * Renders a rich text body (or legacy paragraphs) with React elements only.
 * Typography comes from the `.rich-text` rules in globals.css; the parent
 * sets font size and colour.
 */
export function RichText({ body, className, tone = "light" }: { body: RichBody | null | undefined; className?: string; tone?: "light" | "dark" }) {
  if (!body) return null;
  return (
    <div className={cn("rich-text", tone === "dark" && "rich-text-dark", className)}>
      {Array.isArray(body) ? body.map((p, i) => <p key={i}>{p}</p>) : body.content.map((n, i) => <Node key={i} node={n} />)}
    </div>
  );
}

function Children({ nodes }: { nodes?: RichNode[] }) {
  return <>{(nodes ?? []).map((n, i) => <Node key={i} node={n} />)}</>;
}

function Node({ node }: { node: RichNode }) {
  switch (node.type) {
    case "paragraph":
      return node.content?.length ? <p><Children nodes={node.content} /></p> : null;
    case "heading":
      return node.attrs?.level === 3 ? <h3><Children nodes={node.content} /></h3> : <h2><Children nodes={node.content} /></h2>;
    case "bulletList":
      return <ul><Children nodes={node.content} /></ul>;
    case "orderedList":
      return <ol start={Number(node.attrs?.start) || undefined}><Children nodes={node.content} /></ol>;
    case "listItem":
      return <li><Children nodes={node.content} /></li>;
    case "blockquote":
      return <blockquote><Children nodes={node.content} /></blockquote>;
    case "horizontalRule":
      return <hr />;
    case "hardBreak":
      return <br />;
    case "image": {
      const src = safeImageSrc(node.attrs?.src);
      if (!src) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      return (
        <figure>
          <img src={src} alt={alt} loading="lazy" decoding="async" />
          {alt && <figcaption>{alt}</figcaption>}
        </figure>
      );
    }
    case "text":
      return <Marked text={node.text ?? ""} marks={node.marks ?? []} />;
    default:
      return null;
  }
}

function Marked({ text, marks }: { text: string; marks: RichMark[] }) {
  let out: React.ReactNode = text;
  for (const m of marks) {
    if (m.type === "bold") out = <strong>{out}</strong>;
    else if (m.type === "italic") out = <em>{out}</em>;
    else if (m.type === "underline") out = <u>{out}</u>;
    else if (m.type === "strike") out = <s>{out}</s>;
    else if (m.type === "link") {
      const href = safeHref(m.attrs?.href);
      if (!href) continue;
      const external = /^https?:\/\//i.test(href);
      out = (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {out}
        </a>
      );
    }
  }
  return <Fragment>{out}</Fragment>;
}
