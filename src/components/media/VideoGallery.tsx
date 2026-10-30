"use client";

import Image from "next/image";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/i18n/config";
import type { VideoCategory } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { GirihPattern } from "@/components/ui/Motifs";
import { SnapRail } from "@/components/ui/SnapRail";
import { FilePlayer } from "./FilePlayer";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CloseIcon,
  FacebookIcon,
  InstagramIcon,
  PlayIcon,
  ShareIcon,
  TelegramIcon,
  YoutubeIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { platformName, type VideoPlatform } from "@/lib/video";
import type { MediaLabels, VideoItem } from "./items";

const CATEGORIES: VideoCategory[] = ["competitions", "memorandums", "podcasts", "interviews", "other"];
const EASE = [0.16, 1, 0.3, 1] as const;

const platformIcon: Record<VideoPlatform, typeof YoutubeIcon> = {
  youtube: YoutubeIcon,
  instagram: InstagramIcon,
  telegram: TelegramIcon,
  facebook: FacebookIcon,
  file: ArrowUpRight,
};

/**
 * Vertical (9:16) video cards in the style of Reels / Shorts: a horizontal
 * rail on the homepage, a grid on the Media page. A card opens the video in a
 * full-screen player; nothing is loaded from the video platform until then.
 */
export function VideoGallery({
  videos,
  labels,
  locale,
  layout,
}: {
  videos: VideoItem[];
  labels: MediaLabels;
  locale: Locale;
  layout: "rail" | "grid";
}) {
  const [filter, setFilter] = useState<VideoCategory | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const shown = filter === "all" ? videos : videos.filter((v) => v.category === filter);
  const present = CATEGORIES.filter((c) => videos.some((v) => v.category === c));

  // Media page: /media#slug opens that video (links shared from the cards).
  useEffect(() => {
    if (layout !== "grid") return;
    const slug = decodeURIComponent(window.location.hash.slice(1));
    const i = videos.findIndex((v) => v.slug === slug);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL once after hydration
    if (i >= 0) setOpen(i);
  }, [layout, videos]);

  const tabs = present.length > 1 && (
    <div role="group" aria-label={labels.filter} className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] sm:mx-0 sm:flex-wrap sm:px-0">
      {(["all", ...present] as const).map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={filter === c}
          onClick={() => {
            setFilter(c);
            setOpen(null);
          }}
          className={cn(
            "inline-flex h-10 shrink-0 items-center px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-300",
            filter === c ? "bg-bone-50 text-ink-950" : "text-bone-100/70 ring-1 ring-inset ring-bone-50/15 hover:text-bone-50 hover:ring-bone-50/40",
          )}
        >
          {c === "all" ? labels.all : labels.categories[c]}
        </button>
      ))}
    </div>
  );

  const cards = videos.length
    ? shown.map((v, i) => <VideoCard key={v.slug} video={v} labels={labels} locale={locale} onOpen={() => setOpen(i)} />)
    : CATEGORIES.map((c, i) => <PlaceholderCard key={c} category={c} index={i} labels={labels} />);

  return (
    <>
      {layout === "rail" ? (
        <Rail tabs={tabs} labels={labels}>
          {cards}
        </Rail>
      ) : (
        <div className="shell">
          {tabs && <div className="mb-10 lg:mb-14">{tabs}</div>}
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5">
            {cards.map((card, i) => (
              <li key={card.key}>
                <Reveal delay={(i % 5) * 0.06}>{card}</Reveal>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!videos.length && (
        <div className="shell">
          <p className="mt-12 border-t border-bone-50/10 pt-8 t-body text-bone-100/60 lg:mt-14">{labels.empty}</p>
        </div>
      )}

      <AnimatePresence>
        {open !== null && shown[open] && (
          <Player
            key="player"
            items={shown}
            index={open}
            labels={labels}
            onNavigate={setOpen}
            onClose={() => setOpen(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ Rail */

function Rail({ children, tabs, labels }: { children: React.ReactElement[]; tabs: React.ReactNode; labels: MediaLabels }) {
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure, children.length]);

  const scroll = (dir: 1 | -1) => list.current?.scrollBy({ left: dir * list.current.clientWidth * 0.8, behavior: "smooth" });
  const arrows = !(edges.start && edges.end);

  return (
    <>
      {(tabs || arrows) && (
        <div className="shell mb-8 flex items-center justify-between gap-6 lg:mb-10">
          <div className="min-w-0 flex-1">{tabs}</div>
          {arrows && (
            <div className="hidden shrink-0 gap-2 lg:flex">
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => scroll(dir)}
                  disabled={dir < 0 ? edges.start : edges.end}
                  aria-label={dir < 0 ? labels.prev : labels.next}
                  className="grid size-11 place-items-center text-bone-50 ring-1 ring-inset ring-bone-50/20 transition-colors duration-300 hover:bg-bone-50 hover:text-ink-950 disabled:pointer-events-none disabled:opacity-30"
                >
                  {dir < 0 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <SnapRail
        listRef={list}
        labels={{ previous: labels.prev, next: labels.next }}
        className="no-scrollbar shell flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto pb-2 sm:gap-5 lg:gap-6"
      >
        {children.map((card, i) => (
          <li
            key={card.key}
            className="w-[46%] shrink-0 snap-start xs:w-[40%] sm:w-[31%] md:w-[27%] lg:w-[calc((100%-3*1.5rem)/4)] xl:w-[calc((100%-4*1.5rem)/5)]"
          >
            <Reveal delay={Math.min(i, 4) * 0.07}>{card}</Reveal>
          </li>
        ))}
      </SnapRail>
    </>
  );
}

/* ------------------------------------------------------------------ Cards */

const frame = "relative aspect-[9/16] overflow-hidden bg-ink-850 ring-1 ring-inset ring-bone-50/10";
const railButton =
  "grid size-10 place-items-center rounded-full bg-ink-950/45 text-bone-50 ring-1 ring-bone-50/20 backdrop-blur-md transition-colors duration-300 hover:bg-bone-50 hover:text-ink-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azure-400";

function Cover({ video, sizes, className }: { video: VideoItem; sizes: string; className?: string }) {
  const [thumb, setThumb] = useState(video.thumbnail);
  const img = useRef<HTMLImageElement>(null);
  const fallback = useCallback(() => {
    // Not every YouTube video has the HD thumbnail.
    setThumb((t) => (t?.endsWith("/hq720.jpg") ? t.replace("/hq720.jpg", "/hqdefault.jpg") : null));
  }, []);
  // A thumbnail that failed before hydration never fires onError.
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth === 0) fallback();
  }, [fallback, thumb]);
  if (video.cover?.src.startsWith("/")) {
    return (
      <Image
        src={video.cover.src}
        alt=""
        fill
        sizes={sizes}
        className={cn("object-cover", className)}
        style={video.cover.focus ? { objectPosition: video.cover.focus } : undefined}
      />
    );
  }
  const src = video.cover?.src ?? thumb;
  if (!src) return <Pattern id={`video-${video.slug}`} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- external thumbnails (YouTube) are not routed through the image optimiser
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      ref={img}
      onError={fallback}
      className={cn("absolute inset-0 size-full object-cover", className)}
    />
  );
}

function Pattern({ id }: { id: string }) {
  return (
    <div aria-hidden className="absolute inset-0 text-bone-50">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(90% 60% at 80% 0%, rgba(243,240,234,0.10), transparent 60%), radial-gradient(70% 50% at 0% 100%, rgba(25,167,203,0.10), transparent 70%)",
        }}
      />
      <GirihPattern id={id} className="opacity-[0.06]" />
    </div>
  );
}

function VideoCard({ video, labels, locale, onOpen }: { video: VideoItem; labels: MediaLabels; locale: Locale; onOpen: () => void }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}/${locale}/media#${video.slug}`;
    if (navigator.share) {
      await navigator.share({ title: video.title, url }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const play = (
    <span className="grid size-14 place-items-center rounded-full bg-bone-50/15 text-bone-50 ring-1 ring-bone-50/50 backdrop-blur-md transition-all duration-500 ease-out-expo group-hover:scale-110 group-hover:bg-azure-500 group-hover:text-ink-950 group-hover:ring-azure-500 lg:size-16">
      <PlayIcon size={22} className="translate-x-px" />
    </span>
  );
  const hit = "absolute inset-0 grid place-items-center outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-azure-400";
  const label = labels.play.replace("{title}", video.title);

  return (
    <article id={video.slug} className="group relative scroll-mt-32">
      <div className={cn(frame, "transition-shadow duration-500 group-hover:ring-bone-50/30")}>
        <Cover
          video={video}
          sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 62vw"
          className="transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.04]"
        />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_60%,rgba(8,8,8,0.6))]" />

        {video.duration && (
          <span className="absolute right-3 top-3 inline-flex h-7 items-center bg-ink-950/55 px-2 text-[0.7rem] font-semibold text-bone-50 tabular backdrop-blur-md">
            {video.duration}
          </span>
        )}

        {video.coverText && (
          <p
            aria-hidden
            className="absolute inset-x-4 bottom-[calc(50%+2.75rem)] text-center font-display text-[clamp(1.35rem,4.6vw,2.1rem)] font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-bone-50 [overflow-wrap:anywhere] [text-shadow:0_2px_18px_rgba(0,0,0,0.6)] sm:text-[clamp(1.3rem,2.4vw,2rem)] xl:text-[clamp(1.2rem,1.6vw,1.9rem)]"
          >
            {video.coverText}
          </p>
        )}

        {/* The whole card opens the player. */}
        <button type="button" onClick={onOpen} aria-label={label} className={hit}>
          {play}
        </button>

        <button
          type="button"
          onClick={share}
          aria-label={copied ? labels.copied : labels.share}
          title={copied ? labels.copied : labels.share}
          className={cn(railButton, "absolute bottom-3.5 right-3.5 sm:bottom-4 sm:right-4")}
        >
          {copied ? <span className="text-[0.95rem] leading-none">✓</span> : <ShareIcon size={17} />}
        </button>
      </div>
    </article>
  );
}

function PlaceholderCard({ category, index, labels }: { category: VideoCategory; index: number; labels: MediaLabels }) {
  return (
    <div key={category} aria-hidden className={frame}>
      <Pattern id={`video-slot-${index}`} />
      <div className="absolute inset-x-0 top-0 p-3">
        <span className="inline-flex h-7 items-center bg-bone-50/[0.06] px-2.5 text-[0.62rem] font-semibold uppercase leading-none tracking-[0.14em] text-bone-100/70">
          {labels.categories[category]}
        </span>
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid size-14 place-items-center rounded-full text-bone-50/35 ring-1 ring-bone-50/20 lg:size-16">
          <PlayIcon size={22} className="translate-x-px" />
        </span>
      </div>
      <p className="absolute inset-x-0 bottom-0 p-4 t-label text-stone-500">{labels.soon}</p>
    </div>
  );
}

/* ----------------------------------------------------------------- Player */

function Player({
  items,
  index,
  labels,
  onNavigate,
  onClose,
}: {
  items: VideoItem[];
  index: number;
  labels: MediaLabels;
  onNavigate: (i: number) => void;
  onClose: () => void;
}) {
  const video = items[index];
  const closeButton = useRef<HTMLButtonElement>(null);
  const many = items.length > 1;
  // Sound choice carries over when switching videos.
  const [muted, setMuted] = useState(false);
  const go = useCallback((dir: 1 | -1) => onNavigate((index + dir + items.length) % items.length), [index, items.length, onNavigate]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Arrow keys on the progress bar move the video, not to another one.
      if ((e.target as HTMLElement | null)?.closest("input")) return;
      if (e.key === "Escape") onClose();
      else if (many && e.key === "ArrowRight") go(1);
      else if (many && e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, many, onClose]);

  const Platform = platformIcon[video.source.platform];
  const navButton =
    "grid size-11 place-items-center text-bone-50 ring-1 ring-inset ring-bone-50/20 transition-colors duration-300 hover:bg-bone-50 hover:text-ink-950";

  return createPortal(
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-[70] flex flex-col bg-ink-950/95 text-bone-50 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <p className="t-label text-stone-400 tabular">
          {many && `${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`}
        </p>
        <div className="flex gap-2">
          {many && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className={cn(navButton, "lg:hidden")}>
                <ChevronLeft size={18} />
              </button>
              <button type="button" onClick={() => go(1)} aria-label={labels.next} className={cn(navButton, "lg:hidden")}>
                <ChevronRight size={18} />
              </button>
            </>
          )}
          <button ref={closeButton} type="button" onClick={onClose} aria-label={labels.close} className={navButton}>
            <CloseIcon size={18} />
          </button>
        </div>
      </div>

      <div
        className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-4 pb-6 sm:px-6 lg:px-24 lg:pb-10"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          key={video.slug}
          className={cn(
            "relative shrink-0 overflow-hidden bg-black ring-1 ring-bone-50/10",
            // Height left for the video: screen minus the top bar and (with several videos) the strip below.
            many
              ? video.vertical
                ? "aspect-[9/16] w-[min(100%,calc((100svh-15rem)*9/16),30rem)]"
                : "aspect-video w-[min(100%,calc((100svh-15rem)*16/9),75rem)] lg:w-[min(calc(100vw-12rem),calc((100svh-15rem)*16/9),75rem)]"
              : video.vertical
                ? "aspect-[9/16] w-[min(100%,calc((100svh-10rem)*9/16),30rem)]"
                : "aspect-video w-[min(100%,calc((100svh-10rem)*16/9),75rem)] lg:w-[min(calc(100vw-12rem),calc((100svh-10rem)*16/9),75rem)]",
          )}
        >
          {video.source.platform === "file" ? (
            <FilePlayer
              key={video.slug}
              src={video.source.embed}
              poster={video.cover?.src}
              labels={labels.player}
              nextLabel={labels.next}
              muted={muted}
              onMutedChange={setMuted}
              onPrev={many ? () => go(-1) : undefined}
              onNext={many ? () => go(1) : undefined}
              onClose={onClose}
            />
          ) : video.source.platform === "instagram" ? (
            <InstagramFrame src={video.source.embed} title={video.title} vertical={video.vertical} />
          ) : (
            <iframe
              src={video.source.embed}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 size-full border-0"
            />
          )}
        </div>

        {/* Videos stored on the site have no other place to watch them. */}
        {video.source.platform !== "file" && (
          <a
            href={video.source.watch}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-stone-400 transition-colors hover:text-bone-50"
          >
            <Platform size={16} />
            {labels.watchOn.replace("{platform}", platformName[video.source.platform])}
            <ArrowUpRight size={14} />
          </a>
        )}

        {/* Every video as a small cover: jump straight to any of them. */}
        {many && (
          <nav aria-label={labels.player.upNext} className="no-scrollbar flex max-w-full shrink-0 gap-2 overflow-x-auto px-1 py-1">
            {items.map((it, i) => {
              const src = it.cover?.src ?? it.thumbnail;
              return (
                <button
                  key={it.slug}
                  type="button"
                  onClick={() => onNavigate(i)}
                  aria-label={labels.play.replace("{title}", it.title)}
                  aria-current={i === index ? "true" : undefined}
                  className={cn(
                    "relative h-16 w-11 shrink-0 overflow-hidden bg-ink-850 ring-1 ring-inset transition sm:h-20 sm:w-[3.4rem]",
                    i === index ? "ring-2 ring-azure-400" : "opacity-60 ring-bone-50/20 hover:opacity-100",
                  )}
                >
                  {src && (
                    // eslint-disable-next-line @next/next/no-img-element -- small covers, some external (YouTube)
                    <img src={src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className={cn(navButton, "absolute left-6 top-1/2 hidden -translate-y-1/2 lg:grid")}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={labels.next} className={cn(navButton, "absolute right-6 top-1/2 hidden -translate-y-1/2 lg:grid")}>
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </div>
    </m.div>,
    document.body,
  );
}

/**
 * Instagram's embed page shows the account header, the post and a likes /
 * comments box. Only the video is wanted here, so the embed is drawn at a
 * fixed width, then scaled and shifted until its video exactly fills the
 * frame: a vertical video sits centred in a 4:5 media box, a landscape one
 * fills the full width at 16:9; both start under a 54px header.
 */
const IG = { width: 400, header: 54 } as const;

function InstagramFrame({ src, title, vertical }: { src: string; title: string; vertical: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [frameW, setFrameW] = useState(0);
  const mediaH = vertical ? IG.width * 1.25 : (IG.width * 9) / 16;
  const videoW = vertical ? (mediaH * 9) / 16 : IG.width;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setFrameW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = frameW / videoW;
  // 3% overscan hides hairlines if Instagram's layout differs by a pixel or two.
  const z = scale * 1.03;
  const x = ((IG.width - videoW) / 2) * z + (videoW * (z - scale)) / 2;
  const y = IG.header * z + (mediaH * (z - scale)) / 2;
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      <iframe
        src={src}
        title={title}
        scrolling="no"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write; web-share"
        allowFullScreen
        className="absolute left-0 top-0 origin-top-left border-0"
        style={{
          width: IG.width,
          height: IG.header + mediaH + 320,
          transform: `translate(${-x}px, ${-y}px) scale(${z})`,
          visibility: frameW ? "visible" : "hidden",
        }}
      />
    </div>
  );
}
