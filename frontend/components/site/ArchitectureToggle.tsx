"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PROVIDERS, type ProviderId } from "@/lib/demo-data";

/** Flip between the two Gemma providers. The loop, tools and UI stay the same either way. */
export default function ArchitectureToggle() {
  const [provider, setProvider] = useState<ProviderId>("ollama");
  const reduce = useReducedMotion();
  const info = PROVIDERS[provider];

  return (
    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
      <div className="rounded-2xl border border-cream-0/10 bg-ink-1 p-7">
        <div role="tablist" aria-label="Gemma provider" className="mb-8 flex w-fit gap-1 rounded-full border border-cream-0/10 bg-ink p-1">
          {(Object.keys(PROVIDERS) as ProviderId[]).map((id) => (
            <button
              key={id}
              role="tab"
              aria-selected={provider === id}
              onClick={() => setProvider(id)}
              className="relative rounded-full px-4 py-2 text-sm text-cream-1 transition-colors aria-selected:text-ink"
            >
              {provider === id && (
                <motion.span
                  layoutId="provider-pill"
                  className="absolute inset-0 rounded-full bg-gold"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{PROVIDERS[id].name}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col items-stretch gap-3">
          <Box label="Agent loop" tone="cream" />
          <div className="flex items-center justify-center text-cream-2">↓</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Box label="Tools" tone="tide" />
            <AnimatePresence mode="wait">
              <motion.div
                key={provider}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3 }}
                className="rounded-xl border border-gold/50 bg-gold/10 px-4 py-4 text-center"
              >
                <p className="font-serif text-xl italic text-cream-0">Gemma 4</p>
                <p className="label mt-1 text-gold-dim">{info.where}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-center text-cream-2">↓</div>
          <Box label="Interface" tone="cream" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={provider}
          initial={reduce ? false : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? undefined : { opacity: 0, x: -16 }}
          transition={{ duration: 0.35 }}
        >
          <p className="label mb-3 text-gold-dim">{info.name}</p>
          <p className="font-serif text-3xl italic leading-snug text-cream-0">{info.where}</p>
          <p className="mt-5 leading-relaxed text-cream-1">{info.body}</p>
          <p className="mt-5 text-sm text-cream-2">
            Swapping providers is one environment variable. Nothing else in the code changes.
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Box({ label, tone }: { label: string; tone: "cream" | "tide" }) {
  const cls = tone === "tide" ? "border-tide/35 bg-tide/10 text-tide" : "border-cream-0/15 bg-ink-2 text-cream-0";
  return <div className={`rounded-xl border px-4 py-4 text-center font-serif text-xl italic ${cls}`}>{label}</div>;
}
