"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Waves, MessageCircle, Cpu, BookOpen } from "lucide-react";

const links = [
  { href: "/tutor", label: "Tutor", icon: MessageCircle },
  { href: "/pocket", label: "Pocket Tutor", icon: Cpu },
  { href: "/courses", label: "Courses", icon: BookOpen },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-cream-0/10 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 group">
          <Waves className="h-5 w-5 text-gold animate-tide" strokeWidth={1.75} />
          <span className="font-serif text-2xl italic tracking-tight text-cream-0 group-hover:text-gold transition-colors">
            Kelp
          </span>
          <span className="label ml-2 rounded-full border border-gold-dim/50 px-2 py-0.5 text-gold-dim">
            gemma 4
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-cream-0/10 text-gold"
                    : "text-cream-1 hover:text-cream-0 hover:bg-cream-0/5"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
