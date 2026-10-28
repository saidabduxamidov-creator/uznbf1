/**
 * Turns a public video link into an embeddable player. Shared by the Admin
 * panel (validation) and the site (cards and player), so it stays pure.
 */
export type VideoPlatform = "youtube" | "instagram" | "telegram" | "facebook" | "file";

export interface VideoSource {
  platform: VideoPlatform;
  /** iframe src, or the file URL for platform "file". */
  embed: string;
  /** Link to watch on the original platform. */
  watch: string;
  /** Vertical by nature (Shorts, Reels, Telegram / Instagram posts). */
  vertical: boolean;
  /** Ready-made thumbnail (YouTube only). */
  thumbnail: string | null;
}

const YT_ID = /^[\w-]{11}$/;

const VIDEO_FILE = /\.(mp4|webm|mov|m4v)$/i;

export function parseVideoUrl(raw: string | null | undefined): VideoSource | null {
  if (!raw) return null;
  // A video file stored on this site, e.g. /media/videos/opening.mp4
  const path = raw.trim();
  if (/^\/[\w-]/.test(path) && !/\s/.test(path) && VIDEO_FILE.test(path)) {
    return { platform: "file", embed: path, watch: path, vertical: false, thumbnail: null };
  }
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.replace(/^(www|m)\./, "");
  const parts = u.pathname.split("/").filter(Boolean);

  // YouTube: watch?v=, youtu.be/, /shorts/, /live/, /embed/
  if (host === "youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
    let id: string | null = null;
    let short = false;
    if (host === "youtu.be") id = parts[0] ?? null;
    else if (parts[0] === "watch") id = u.searchParams.get("v");
    else if (parts[0] === "shorts") {
      id = parts[1] ?? null;
      short = true;
    } else if (parts[0] === "live" || parts[0] === "embed") id = parts[1] ?? null;
    if (!id || !YT_ID.test(id)) return null;
    const start = Number.parseInt(u.searchParams.get("t") ?? u.searchParams.get("start") ?? "", 10);
    const params = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1", modestbranding: "1" });
    if (start > 0) params.set("start", String(start));
    return {
      platform: "youtube",
      embed: `https://www.youtube-nocookie.com/embed/${id}?${params}`,
      watch: short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
      vertical: short,
      thumbnail: `https://i.ytimg.com/vi/${id}/hq720.jpg`,
    };
  }

  // Instagram: /reel/CODE, /reels/CODE, /p/CODE, /tv/CODE
  if (host === "instagram.com") {
    const kind = parts[0] === "reels" ? "reel" : parts[0];
    const code = parts[1];
    if (!["reel", "p", "tv"].includes(kind) || !code || !/^[\w-]+$/.test(code)) return null;
    return {
      platform: "instagram",
      embed: `https://www.instagram.com/${kind}/${code}/embed/`,
      watch: `https://www.instagram.com/${kind}/${code}/`,
      vertical: true,
      thumbnail: null,
    };
  }

  // Telegram public channel post: t.me/channel/123 (or t.me/s/channel/123)
  if (host === "t.me" || host === "telegram.me") {
    const p = parts[0] === "s" ? parts.slice(1) : parts;
    if (p.length < 2 || !/^\w{4,}$/.test(p[0]) || !/^\d+$/.test(p[1])) return null;
    return {
      platform: "telegram",
      embed: `https://t.me/${p[0]}/${p[1]}?embed=1&mode=tme`,
      watch: `https://t.me/${p[0]}/${p[1]}`,
      vertical: true,
      thumbnail: null,
    };
  }

  // Facebook video / reel
  if (host === "facebook.com" || host === "fb.watch") {
    const watch = u.toString();
    return {
      platform: "facebook",
      embed: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(watch)}&show_text=false&autoplay=true`,
      watch,
      vertical: parts[0] === "reel" || parts[0] === "reels",
      thumbnail: null,
    };
  }

  // Direct video file
  if (VIDEO_FILE.test(u.pathname)) {
    return { platform: "file", embed: u.toString(), watch: u.toString(), vertical: false, thumbnail: null };
  }

  return null;
}

export const platformName: Record<VideoPlatform, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  telegram: "Telegram",
  facebook: "Facebook",
  file: "Video",
};
