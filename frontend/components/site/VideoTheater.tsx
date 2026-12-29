"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play, Volume2, VolumeX, Maximize, RotateCcw, AlertTriangle } from "lucide-react";
import chapterData from "@/lib/demo-chapters.json";
import type { Chapter } from "@/lib/demo-data";

const CHAPTERS: Chapter[] = chapterData.chapters;
export const DEMO_VIDEO_SRC = "/demo/kelp-tour.webm";
export const DEMO_POSTER_SRC = "/demo/kelp-tour-poster.jpg";
// The recorded clip is video-only (ffprobe lists a single video stream), so sound controls are hidden.
// Set this to true if the clip is re-recorded with an audio track.
const DEMO_HAS_AUDIO = false;

function fmt(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

export default function VideoTheater() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(true);
  const [error, setError] = useState(false);

  const activeChapter = CHAPTERS.reduce((best, c, i) => (time >= c.at ? i : best), 0);
  const pct = duration ? (time / duration) * 100 : 0;

  // The media events can fire before React hydrates this element, so they'd be missed. Read the
  // element's current state once after mount (on the next frame, so it isn't a sync state write).
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const frame = requestAnimationFrame(() => {
      if (v.error) setError(true);
      if (v.readyState >= 1 && Number.isFinite(v.duration)) setDuration(v.duration);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Pause when the player scrolls away, so the demo never plays unseen.
  useEffect(() => {
    const el = frameRef.current;
    const v = videoRef.current;
    if (!el || !v) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !v.paused) v.pause();
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // play() rejects with AbortError when a pause lands before playback starts. That is a user action,
  // not a missing file, so only a real media error (v.error) should switch to the recovery message.
  const play = (v: HTMLVideoElement) => {
    v.play().catch(() => {
      if (v.error) setError(true);
    });
  };

  const toggle = () => {
    const v = videoRef.current;
    if (!v || error) return;
    if (v.paused) {
      if (v.ended) v.currentTime = 0;
      play(v);
    } else {
      v.pause();
    }
  };

  const seek = (t: number) => {
    const v = videoRef.current;
    if (!v) return;
    // clamp against the element's own duration, which is right even if the state hasn't caught up
    const end = Number.isFinite(v.duration) ? v.duration : 0;
    v.currentTime = Math.min(Math.max(t, 0), end);
    setTime(v.currentTime);
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      toggle();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seek(time + 5);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seek(time - 5);
    } else if (e.key === "m" && DEMO_HAS_AUDIO) {
      setMuted((m) => !m);
    }
  };

  const fullscreen = () => {
    const el = frameRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_260px]">
      <motion.div
        ref={frameRef}
        tabIndex={0}
        onKeyDown={onKey}
        aria-label={
          DEMO_HAS_AUDIO
            ? "Kelp demo video. Space plays or pauses, arrow keys seek five seconds, M toggles sound."
            : "Kelp demo video. Space plays or pauses, arrow keys seek five seconds."
        }
        initial={reduce ? false : { clipPath: "inset(12% 8% 12% 8% round 24px)", opacity: 0.4 }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)", opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="group relative overflow-hidden rounded-3xl border border-cream-0/10 bg-black shadow-[0_40px_120px_-30px_rgba(201,154,82,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        {error ? (
          <div className="flex aspect-video flex-col items-center justify-center gap-3 px-6 text-center">
            <AlertTriangle className="h-8 w-8 text-coral" />
            <p className="font-serif text-2xl italic text-cream-0">The demo video couldn&rsquo;t load.</p>
            <p className="max-w-sm text-sm text-cream-2">The tutor is still a click away while the file is restored.</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={DEMO_VIDEO_SRC}
            poster={DEMO_POSTER_SRC}
            muted={muted}
            playsInline
            preload="metadata"
            className="block aspect-video w-full cursor-pointer bg-black"
            onClick={toggle}
            onPlay={() => {
              setPlaying(true);
              setEnded(false);
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              setEnded(true);
            }}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onError={() => setError(true)}
          />
        )}

        {!error && (
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-5 pb-4 pt-12 opacity-100 transition-opacity duration-300 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.01}
              value={time}
              aria-label="Seek"
              onChange={(e) => seek(Number(e.target.value))}
              className="scrubber"
              style={{ ["--pct" as string]: `${pct}%` }}
            />
            <div className="flex items-center gap-4 text-cream-0">
              <button onClick={toggle} aria-label={playing ? "Pause" : ended ? "Replay" : "Play"} className="transition-colors hover:text-gold">
                {ended ? <RotateCcw className="h-5 w-5" /> : playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <span className="font-mono text-xs text-cream-1">
                {fmt(time)} / {fmt(duration)}
              </span>
              <span className="ml-auto flex items-center gap-4">
                {DEMO_HAS_AUDIO && (
                  <button onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute" : "Mute"} className="transition-colors hover:text-gold">
                    {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </button>
                )}
                <button onClick={fullscreen} aria-label="Full screen" className="transition-colors hover:text-gold">
                  <Maximize className="h-5 w-5" />
                </button>
              </span>
            </div>
          </div>
        )}
      </motion.div>

      <ol className="flex flex-col gap-2" aria-label="Chapters">
        <p className="label mb-2 text-gold-dim">chapters</p>
        {CHAPTERS.map((c, i) => (
          <li key={c.label}>
            <button
              onClick={() => {
                seek(c.at);
                const v = videoRef.current;
                if (v) play(v);
              }}
              aria-current={i === activeChapter ? "true" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                i === activeChapter
                  ? "border-gold/50 bg-gold/10 text-cream-0"
                  : "border-cream-0/10 text-cream-1 hover:border-cream-0/25"
              }`}
            >
              <span className="font-mono text-xs text-gold-dim">{fmt(c.at)}</span>
              <span className="font-serif text-lg italic">{c.label}</span>
            </button>
          </li>
        ))}
        <p className="mt-3 text-xs leading-relaxed text-cream-2">
          Recorded from the real interface with canned responses, so it doesn&rsquo;t need a live model key to run.
        </p>
      </ol>
    </div>
  );
}
