"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { PROJECT_STATS } from "@/lib/demo-data";

function CountUp({ to, run }: { to: number; run: boolean }) {
  // Reduced motion is applied through a zero-length animation, not by branching the render, so the
  // server and the first client render always agree (a render-time branch caused a hydration mismatch).
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!run) return;
    const controls = animate(0, to, {
      duration: reduce ? 0 : 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [run, to, reduce]);

  return <>{n}</>;
}

export default function StatsBand() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <div ref={ref} className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-5">
      {PROJECT_STATS.map((s) => (
        <div key={s.label} className="border-t border-gold/30 pt-5">
          <p className="font-serif text-6xl italic leading-none text-gold tabular-nums">
            <CountUp to={s.value} run={inView} />
          </p>
          <p className="mt-3 text-sm leading-snug text-cream-1">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
