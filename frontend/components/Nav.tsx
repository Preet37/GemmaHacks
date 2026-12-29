"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Waves, MessageCircle, Cpu, BookOpen, PlayCircle } from "lucide-react";

const links = [
  { href: "/#video", label: "Demo", icon: PlayCircle, match: null },
  { href: "/tutor", label: "Tutor", icon: MessageCircle, match: "/tutor" },
  { href: "/pocket", label: "Pocket Tutor", icon: Cpu, match: "/pocket" },
  { href: "/courses", label: "Courses", icon: BookOpen, match: "/courses" },
];

export default function Nav() {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  return (
    <header className="sticky top-0 z-50 border-b border-cream-0/10 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="group flex items-center gap-2">
          <Waves className="h-5 w-5 text-gold animate-tide" strokeWidth={1.75} />
          <span className="font-serif text-2xl italic tracking-tight text-cream-0 transition-colors group-hover:text-gold">
            Kelp
          </span>
          <span className="label ml-2 hidden rounded-full border border-gold-dim/50 px-2 py-0.5 text-gold-dim sm:inline">
            gemma 4
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon, match }) => {
            const active = match !== null && !!pathname?.startsWith(match);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${
                  active ? "text-gold" : "text-cream-1 hover:text-cream-0"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-cream-0/10"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <Icon className="relative h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="relative hidden md:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
