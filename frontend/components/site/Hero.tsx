"use client";

import Link from "next/link";
import { Fragment, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronDown, PlayCircle } from "lucide-react";
import KelpCanvas from "./KelpCanvas";
import Magnetic from "./Magnetic";

const HEADLINE = ["A", "tutor", "that", "thinks", "out", "loud,"];
const HEADLINE_2 = ["on", "your", "machine."];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const wordIn = (i: number) => ({
    initial: reduce ? false : { y: "110%", rotate: 4, opacity: 0 },
    animate: { y: "0%", rotate: 0, opacity: 1 },
    transition: { duration: 0.9, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden px-6">
      <KelpCanvas />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_20%,rgba(201,154,82,0.18),transparent_55%),radial-gradient(ellipse_at_80%_80%,rgba(94,144,136,0.16),transparent_50%)]" />

      <motion.div style={{ y: copyY, opacity: copyOpacity }} className="mx-auto w-full max-w-6xl text-center">
        <motion.p
          initial={reduce ? false : { opacity: 0, letterSpacing: "0.4em" }}
          animate={{ opacity: 1, letterSpacing: "0.16em" }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="label mb-8 text-gold-dim"
        >
          built for the santa cruz community · cruzhacks 2026
        </motion.p>

        <h1 className="font-serif text-[clamp(3rem,7vw,6.5rem)] italic leading-[0.98] tracking-tight text-cream-0">
          <span className="block">
            {HEADLINE.map((w, i) => (
              <Fragment key={w}>
                <span className="inline-block overflow-hidden pb-[0.08em] align-top">
                  <motion.span className="inline-block" {...wordIn(i)}>
                    {w}
                  </motion.span>
                </span>
                {i < HEADLINE.length - 1 ? " " : null}
              </Fragment>
            ))}
          </span>
          <span className="block text-gold">
            {HEADLINE_2.map((w, i) => (
              <Fragment key={w}>
                <span className="inline-block overflow-hidden pb-[0.08em] align-top">
                  <motion.span className="inline-block" {...wordIn(HEADLINE.length + i)}>
                    {w}
                  </motion.span>
                </span>
                {i < HEADLINE_2.length - 1 ? " " : null}
              </Fragment>
            ))}
          </span>
        </h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.1 }}
          className="mx-auto mt-9 max-w-xl text-lg leading-relaxed text-cream-1"
        >
          Kelp is an AI tutor for Santa Cruz students and educators, built entirely on Google&rsquo;s Gemma 4.
          It reasons, calls real tools, hears you, and can run fully offline. Nothing else in between.
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.3 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Magnetic>
            <Link
              href="/tutor"
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-ink shadow-[0_0_40px_-6px_rgba(201,154,82,0.6)] transition-colors hover:bg-cream-0"
            >
              Start learning
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Magnetic>
          <Magnetic>
            <a
              href="#video"
              className="inline-flex items-center gap-2 rounded-full border border-cream-0/20 px-7 py-3.5 text-sm text-cream-0 transition-colors hover:border-gold/60 hover:text-gold"
            >
              <PlayCircle className="h-4 w-4" />
              Watch the demo
            </a>
          </Magnetic>
        </motion.div>
      </motion.div>

      <motion.a
        href="#tracks"
        aria-label="Scroll to the tracks"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-cream-2 hover:text-gold"
      >
        <span className="label">scroll</span>
        <motion.span animate={reduce ? {} : { y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </motion.a>
    </section>
  );
}
