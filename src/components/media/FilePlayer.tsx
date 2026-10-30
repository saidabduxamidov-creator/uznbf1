"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BackIcon,
  ChevronRight,
  ExpandIcon,
  ForwardIcon,
  MutedIcon,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  ShrinkIcon,
  VolumeIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { MediaLabels } from "./items";

type PlayerLabels = MediaLabels["player"];

const SKIP = 10;
const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/**
 * Player for videos stored on the site: large controls that behave the same
 * on every phone and browser. Tap = play / pause, double-tap a side = 10 s
 * back / forward, swipe sideways = previous / next video, swipe down = close.
 * Keys: Space / K play, J / L 10 s, M sound, F full screen.
 */
export function FilePlayer({
  src,
  poster,
  labels,
  nextLabel,
  muted,
  onMutedChange,
  onPrev,
  onNext,
  onClose,
}: {
  src: string;
  poster?: string;
  labels: PlayerLabels;
  nextLabel: string;
  /** Sound choice, kept by the parent while switching videos. */
  muted: boolean;
  onMutedChange: (muted: boolean) => void;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [full, setFull] = useState(false);
  const [chrome, setChrome] = useState(true);
  const [flash, setFlash] = useState<{ key: number; kind: "play" | "pause" | "back" | "forward" } | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTap = useRef(0);
  const pointer = useRef<{ x: number; y: number } | null>(null);

  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const showFlash = (kind: "play" | "pause" | "back" | "forward") => {
    setFlash({ key: Date.now(), kind });
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 600);
  };

  // Controls fade while the video plays and come back on any movement.
  const wake = useCallback(() => {
    setChrome(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (video.current && !video.current.paused) setChrome(false);
    }, 2600);
  }, []);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused || v.ended) {
      void v.play().catch(() => {});
      showFlash("play");
    } else {
      v.pause();
      showFlash("pause");
    }
    wake();
  }, [wake]);

  const seek = useCallback(
    (delta: number) => {
      const v = video.current;
      if (!v) return;
      v.currentTime = Math.min(Math.max(0, v.currentTime + delta), v.duration || 0);
      showFlash(delta < 0 ? "back" : "forward");
      wake();
    },
    [wake],
  );

  const toggleMute = useCallback(() => {
    onMutedChange(!muted);
    wake();
  }, [muted, onMutedChange, wake]);

  const toggleFull = useCallback(() => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (wrap.current?.requestFullscreen) void wrap.current.requestFullscreen().catch(() => v?.webkitEnterFullscreen?.());
    // iPhone Safari only allows the video element itself to go full screen.
    else v?.webkitEnterFullscreen?.();
    wake();
  }, [wake]);

  // Each video gets its own player (keyed by the parent), so this runs once:
  // start with sound if the browser allows it, otherwise muted.
  useEffect(() => {
    const v = video.current;
    v?.play().catch(() => {
      if (!v.muted) {
        onMutedChange(true);
        v.muted = true;
        void v.play().catch(() => {});
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the video opens
  }, []);

  const replay = () => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    void v.play().catch(() => {});
  };

  useEffect(() => {
    const onFull = () => setFull(document.fullscreenElement === wrap.current);
    document.addEventListener("fullscreenchange", onFull);
    return () => {
      document.removeEventListener("fullscreenchange", onFull);
      clearTimeout(hideTimer.current);
      clearTimeout(tapTimer.current);
      clearTimeout(flashTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === " " || key === "k") {
        if (key === " " && el?.closest("button")) return; // Space presses the focused button
        e.preventDefault();
        toggle();
      } else if (key === "j") seek(-SKIP);
      else if (key === "l") seek(SKIP);
      else if (key === "m") toggleMute();
      else if (key === "f") toggleFull();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [seek, toggle, toggleFull, toggleMute]);

  // Gestures on the picture (the control bar handles its own taps).
  const onPointerDown = (e: React.PointerEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = pointer.current;
    pointer.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      (dx < 0 ? onNext : onPrev)?.();
      return;
    }
    if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) {
      onClose();
      return;
    }
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
    const now = Date.now();
    const box = e.currentTarget.getBoundingClientRect();
    const side = (e.clientX - box.left) / box.width;
    if (now - lastTap.current < 280) {
      // Double tap: sides skip, the middle toggles full screen.
      clearTimeout(tapTimer.current);
      lastTap.current = 0;
      if (side < 0.35) seek(-SKIP);
      else if (side > 0.65) seek(SKIP);
      else toggleFull();
      return;
    }
    lastTap.current = now;
    clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(toggle, 260);
  };

  const iconButton =
    "grid size-11 shrink-0 place-items-center rounded-full text-bone-50 transition-colors duration-200 hover:bg-bone-50/15 focus-visible:outline-2 focus-visible:outline-azure-400";
  const visible = chrome || !playing || ended;

  return (
    <div ref={wrap} className="absolute inset-0 select-none bg-black" onPointerMove={wake}>
      <video
        ref={video}
        src={src}
        poster={poster}
        muted={muted}
        playsInline
        autoPlay
        preload="auto"
        className="absolute inset-0 size-full object-contain"
        onPlay={() => {
          setPlaying(true);
          setEnded(false);
          wake();
        }}
        onPause={() => {
          setPlaying(false);
          setChrome(true);
        }}
        onWaiting={() => setWaiting(true)}
        onCanPlay={() => setWaiting(false)}
        onPlaying={() => setWaiting(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setEnded(true);
          setChrome(true);
        }}
      />

      {/* Picture: tap, double-tap and swipe */}
      <div
        className="absolute inset-x-0 top-0 bottom-24 touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (pointer.current = null)}
        aria-hidden
      />

      {waiting && !ended && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center" role="status" aria-label={labels.loading}>
          <span className="size-12 animate-spin rounded-full border-[3px] border-bone-50/25 border-t-bone-50 motion-reduce:animate-none" />
        </div>
      )}

      {flash && !waiting && !ended && (
        <span
          key={flash.key}
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-1/2 grid size-16 -translate-y-1/2 place-items-center rounded-full bg-ink-950/55 text-bone-50 backdrop-blur-sm animate-fade-in [animation-duration:150ms]",
            flash.kind === "back" ? "left-[12%]" : flash.kind === "forward" ? "right-[12%]" : "left-1/2 -translate-x-1/2",
          )}
        >
          {flash.kind === "play" ? <PlayIcon size={28} className="translate-x-0.5" /> : flash.kind === "pause" ? <PauseIcon size={28} /> : flash.kind === "back" ? <BackIcon size={28} /> : <ForwardIcon size={28} />}
        </span>
      )}

      {ended && (
        <div className="absolute inset-0 grid place-items-center bg-ink-950/70 backdrop-blur-sm">
          <div className="flex flex-col items-stretch gap-3">
            <button type="button" onClick={replay} className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-bone-50 px-6 text-sm font-semibold text-ink-950">
              <ReplayIcon size={18} />
              {labels.replay}
            </button>
            {onNext && (
              <button type="button" onClick={onNext} className="inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-bone-50 ring-1 ring-inset ring-bone-50/40 hover:bg-bone-50/10">
                {nextLabel}
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Control bar */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgba(8,8,8,0.85),transparent)] px-2 pb-2 pt-10 transition-opacity duration-300",
          visible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onPointerDown={wake}
      >
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={time}
          aria-label={labels.position}
          aria-valuetext={`${fmt(time)} / ${fmt(duration)}`}
          onChange={(e) => {
            if (video.current) video.current.currentTime = Number(e.target.value);
            setTime(Number(e.target.value));
            wake();
          }}
          className="mx-2 block h-6 w-[calc(100%-1rem)] cursor-pointer accent-azure-500"
        />
        <div className="flex items-center gap-1">
          <button type="button" onClick={toggle} aria-label={playing ? labels.pause : labels.play} className={iconButton}>
            {playing ? <PauseIcon size={22} /> : <PlayIcon size={22} className="translate-x-px" />}
          </button>
          <button type="button" onClick={() => seek(-SKIP)} aria-label={labels.back} className={iconButton}>
            <BackIcon size={20} />
          </button>
          <button type="button" onClick={() => seek(SKIP)} aria-label={labels.forward} className={iconButton}>
            <ForwardIcon size={20} />
          </button>
          <p className="ml-1 text-[0.8rem] font-medium text-bone-50/85 tabular">
            {fmt(time)} <span className="text-bone-50/50">/ {fmt(duration)}</span>
          </p>
          <span className="flex-1" />
          <button type="button" onClick={toggleMute} aria-label={muted ? labels.unmute : labels.mute} className={iconButton}>
            {muted ? <MutedIcon size={21} /> : <VolumeIcon size={21} />}
          </button>
          <button type="button" onClick={toggleFull} aria-label={full ? labels.exitFullscreen : labels.fullscreen} className={iconButton}>
            {full ? <ShrinkIcon size={20} /> : <ExpandIcon size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
}
