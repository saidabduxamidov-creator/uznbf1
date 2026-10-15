import "server-only";

/**
 * Reads the public embed page of an Instagram post (the same page Instagram
 * serves to websites that embed a post) to get the cover image and caption.
 * Instagram can change this page or refuse a request at any time, so every
 * failure simply returns null and the admin can upload a cover by hand.
 */
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

const decode = (s: string) =>
  s
    .replace(/\\u0026/g, "&")
    .replace(/\\\//g, "/")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

function findImage(html: string): string | null {
  for (const tag of html.match(/<img[^>]+>/g) ?? []) {
    if (!/EmbeddedMediaImage/.test(tag)) continue;
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    if (src) return decode(src);
  }
  const json = html.match(/"display_url"\s*:\s*"([^"]+)"/)?.[1];
  return json ? decode(json) : null;
}

function findCaption(html: string): string | null {
  const block = html.match(/class="Caption"[^>]*>([\s\S]*?)<div class="CaptionComments"/)?.[1];
  if (!block) return null;
  const text = decode(
    block
      .replace(/<a[^>]*class="CaptionUsername"[^>]*>[\s\S]*?<\/a>/, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  ).trim();
  return text || null;
}

async function get(url: string, timeoutMs: number) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });
  return res.ok ? res : null;
}

export async function fetchInstagramPreview(watchUrl: string): Promise<{ image: Buffer | null; caption: string | null } | null> {
  try {
    const page = await get(`${watchUrl.replace(/\/?$/, "/")}embed/captioned/`, 8000);
    if (!page) return null;
    const html = await page.text();
    const imageUrl = findImage(html);
    const caption = findCaption(html);
    let image: Buffer | null = null;
    if (imageUrl) {
      const img = await get(imageUrl, 10000);
      if (img && (img.headers.get("content-type") ?? "").startsWith("image/")) image = Buffer.from(await img.arrayBuffer());
    }
    return image || caption ? { image, caption } : null;
  } catch {
    return null;
  }
}

/** First line of a caption, shortened at a word boundary. */
export function captionTitle(caption: string, max = 80): string {
  const line = caption.split("\n").map((l) => l.trim()).find((l) => l.replace(/[#@]\S+/g, "").trim().length > 3) ?? caption;
  const clean = line.replace(/\s+#\S+/g, "").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 40 ? cut.lastIndexOf(" ") : max).trimEnd()}…`;
}

/** Best-guess category from caption words (uz / ru / en). */
export function captionCategory(caption: string) {
  const c = caption.toLowerCase();
  if (/memorandum|меморандум|kelishuv|imzola|соглашени/.test(c)) return "memorandums";
  if (/podkast|podcast|подкаст/.test(c)) return "podcasts";
  if (/intervyu|interview|интервью|suhbat/.test(c)) return "interviews";
  if (/musobaqa|chempionat|championship|competition|соревнован|чемпионат|turnir|kubok|cup\b/.test(c)) return "competitions";
  return "other";
}
