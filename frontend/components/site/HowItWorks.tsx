"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";

const STEPS = [
  { n: "01", title: "You ask", body: "A question, typed or spoken. Kelp keeps the conversation in your browser, so a reload picks up where you left off." },
  { n: "02", title: "Gemma 4 reasons", body: "The model writes out its reasoning before it answers. You can open the trace and see how it got there." },
  { n: "03", title: "It calls a tool", body: "Arithmetic goes to a real calculator. Local help questions go to a curated directory of Santa Cruz resources. Each call and result appears in the UI." },
  { n: "04", title: "It teaches", body: "The answer becomes a graded quiz, a clickable concept map, or a paced study plan. Each one is generated on demand." },
];

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const lineScale = useTransform(scrollYProgress, [0.15, 0.85], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(((p - 0.1) / 0.8) * STEPS.length)));
    setActive((cur) => (cur === next ? cur : next));
  });

  return (
    <div ref={ref} className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr]">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <p className="label mb-4 text-gold-dim">how it works</p>
        <h2 className="font-serif text-5xl italic leading-[1.05] text-cream-0">
          One loop. <span className="text-gold">Four moves.</span>
        </h2>
        <div className="relative mt-10 h-px w-full bg-cream-0/10" aria-hidden>
          <motion.div
            className="absolute inset-y-0 left-0 w-full origin-left bg-gold"
            style={{ scaleX: reduce ? 1 : lineScale }}
          />
        </div>
        <div className="mt-4 flex gap-2" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s.n} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-gold" : "bg-cream-0/10"}`} />
          ))}
        </div>
      </div>

      <ol className="flex flex-col gap-10 py-6">
        {STEPS.map((s, i) => {
          const on = i === active;
          return (
            <motion.li
              key={s.n}
              animate={{ opacity: on || reduce ? 1 : 0.35, x: on || reduce ? 0 : 8 }}
              transition={{ duration: 0.5 }}
              className="flex gap-6"
            >
              <span className={`font-serif text-5xl italic transition-colors duration-500 ${on ? "text-gold" : "text-cream-2"}`}>{s.n}</span>
              <div>
                <h3 className="font-serif text-3xl italic text-cream-0">{s.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-cream-1">{s.body}</p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
