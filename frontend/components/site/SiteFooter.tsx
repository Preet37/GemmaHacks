"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";

export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden px-6 pb-16 pt-32">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-[radial-gradient(ellipse_at_bottom,rgba(201,154,82,0.2),transparent_65%)]" />
      <Reveal className="relative mx-auto max-w-4xl text-center">
        <p className="label mb-6 text-gold-dim">the tutor is open</p>
        <h2 className="font-serif text-6xl italic leading-[1.02] text-cream-0 sm:text-7xl">
          Ask it something <span className="text-gold">hard.</span>
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Magnetic>
            <Link href="/tutor" className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-cream-0">
              Start learning <ArrowRight className="h-4 w-4" />
            </Link>
          </Magnetic>
          <Link href="/courses" className="inline-flex items-center gap-2 rounded-full border border-cream-0/20 px-7 py-3.5 text-sm text-cream-0 transition-colors hover:border-gold/50 hover:text-gold">
            Build a course
          </Link>
          <Link href="/pocket" className="inline-flex items-center gap-2 rounded-full border border-cream-0/20 px-7 py-3.5 text-sm text-cream-0 transition-colors hover:border-gold/50 hover:text-gold">
            Run it offline
          </Link>
        </div>
        <p className="mt-16 text-xs text-cream-2">Kelp · built on Gemma 4 · CruzHacks 2026</p>
      </Reveal>
    </footer>
  );
}
