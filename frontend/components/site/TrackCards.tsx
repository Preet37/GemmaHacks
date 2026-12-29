"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Mic, WifiOff, Wrench } from "lucide-react";
import Reveal from "./Reveal";

const TRACKS = [
  {
    id: "agent",
    icon: Wrench,
    title: "Autonomous Agent",
    copy: "Gemma 4 calls real tools mid-conversation: a calculator, a local Santa Cruz directory, a note-saver. You watch it decide, live.",
    href: "/tutor",
    cta: "Talk to the tutor",
  },
  {
    id: "audio",
    icon: Mic,
    title: "Native Audio",
    copy: "Record a question out loud. Gemma 4 hears the raw audio directly, with no speech-to-text step in between.",
    href: "/tutor",
    cta: "Try voice mode",
  },
  {
    id: "edge",
    icon: WifiOff,
    title: "Edge / On-Device",
    copy: "A smaller Gemma model runs entirely in your browser over WebGPU. After the download, your questions never leave the machine.",
    href: "/pocket",
    cta: "Open Pocket Tutor",
  },
] as const;

function TiltCard({ children, href }: { children: React.ReactNode; href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(px, [0, 1], [-7, 7]), { stiffness: 200, damping: 20 });

  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    px.set(x);
    py.set(y);
    ref.current.style.setProperty("--mx", `${x * 100}%`);
    ref.current.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} className="h-full">
      <Link
        ref={ref}
        href={href}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="spotlight group flex h-full flex-col rounded-2xl border border-cream-0/10 bg-ink-1 p-7 transition-[border-color,background-color] duration-500 hover:border-gold/40 hover:bg-ink-2"
      >
        {children}
      </Link>
    </motion.div>
  );
}

function Visual({ id }: { id: string }) {
  if (id === "agent") {
    return (
      <div className="mb-6 flex flex-wrap gap-2">
        {["calculator", "search_knowledge_base", "save_note"].map((t, i) => (
          <motion.span
            key={t}
            className="rounded-md border border-tide/30 bg-tide/10 px-2 py-1 font-mono text-[0.65rem] text-tide"
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.5 }}
          >
            {t}
          </motion.span>
        ))}
      </div>
    );
  }
  if (id === "audio") {
    return (
      <div className="mb-6 flex h-9 items-end gap-[3px]" aria-hidden>
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className="wave-bar w-[3px] rounded-full bg-gold/70"
            style={{ height: "100%", animationDelay: `${(i * 37) % 11 * -0.1}s` }}
          />
        ))}
      </div>
    );
  }
  return (
    <div className="mb-6 h-9 w-full overflow-hidden rounded-full border border-kelp/30 bg-kelp/10" aria-hidden>
      <motion.div
        className="h-full bg-kelp/50"
        initial={{ width: "0%" }}
        whileInView={{ width: "100%" }}
        viewport={{ once: true }}
        transition={{ duration: 2.2, ease: "easeOut" }}
      />
    </div>
  );
}

export default function TrackCards() {
  return (
    <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
      {TRACKS.map((t, i) => {
        const Icon = t.icon;
        return (
          <Reveal key={t.id} delay={i * 0.12} className="h-full">
            <TiltCard href={t.href}>
              <Visual id={t.id} />
              <Icon className="mb-5 h-6 w-6 text-gold" strokeWidth={1.5} />
              <h3 className="mb-3 font-serif text-3xl italic text-cream-0">{t.title}</h3>
              <p className="flex-1 leading-relaxed text-cream-1">{t.copy}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm text-gold-dim transition-colors group-hover:text-gold">
                {t.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </TiltCard>
          </Reveal>
        );
      })}
    </div>
  );
}
