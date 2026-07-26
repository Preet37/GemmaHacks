import Link from "next/link";
import { ArrowRight, MessageCircle, Cpu, BookOpen, Mic, Wrench, WifiOff } from "lucide-react";

const tracks = [
  {
    icon: Wrench,
    title: "Autonomous Agent",
    copy: "Gemma 4 calls real tools mid-conversation — a calculator, a local Santa Cruz resource directory, a note-saver — and you can watch it reason and decide, live.",
    href: "/tutor",
    cta: "Talk to the tutor",
  },
  {
    icon: Mic,
    title: "Native Audio",
    copy: "Record a question out loud. Gemma 4 hears the raw audio directly — no separate speech-to-text step — and answers like it was listening the whole time.",
    href: "/tutor",
    cta: "Try voice mode",
  },
  {
    icon: WifiOff,
    title: "Edge / On-Device",
    copy: "A second, smaller Gemma model runs entirely inside your browser via WebGPU. No network calls, no server — your questions never leave your machine.",
    href: "/pocket",
    cta: "Open Pocket Tutor",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden px-6 pt-24 pb-20">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gold/10 via-transparent to-transparent" />
        <div className="mx-auto max-w-3xl text-center">
          <p className="label text-gold-dim mb-6">built for the santa cruz community · cruzhacks 2026</p>
          <h1 className="font-serif text-6xl sm:text-7xl italic leading-[1.05] text-cream-0">
            A tutor that thinks
            <br />
            out loud, <span className="text-gold">on your machine.</span>
          </h1>
          <p className="mt-8 text-lg text-cream-1 leading-relaxed max-w-xl mx-auto">
            Kelp is an AI tutor for Santa Cruz students and educators, built entirely on Google&rsquo;s Gemma 4 —
            reasoning, hearing, and running fully offline, with nothing else in between.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/tutor"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink hover:bg-cream-0 transition-colors"
            >
              Start learning <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-full border border-cream-0/15 px-6 py-3 text-sm text-cream-0 hover:border-gold/50 hover:text-gold transition-colors"
            >
              Build a course
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-6xl grid gap-5 sm:grid-cols-3">
          {tracks.map(({ icon: Icon, title, copy, href, cta }) => (
            <Link
              key={title}
              href={href}
              className="group flex flex-col rounded-2xl border border-cream-0/10 bg-ink-1 p-7 hover:border-gold/40 hover:bg-ink-2 transition-colors"
            >
              <Icon className="h-6 w-6 text-gold mb-5" strokeWidth={1.5} />
              <h3 className="font-serif text-2xl italic text-cream-0 mb-3">{title}</h3>
              <p className="text-sm text-cream-1 leading-relaxed flex-1">{copy}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm text-gold-dim group-hover:text-gold transition-colors">
                {cta} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-6 pb-28">
        <div className="mx-auto max-w-6xl rounded-2xl border border-cream-0/10 bg-ink-1 px-8 py-10 sm:flex sm:items-center sm:justify-between">
          <div className="max-w-lg">
            <p className="label text-gold-dim mb-3">why santa cruz</p>
            <h3 className="font-serif text-2xl italic text-cream-0">
              Grounded in real local resources, not generic web search.
            </h3>
            <p className="mt-3 text-sm text-cream-1 leading-relaxed">
              When a student asks about tutoring, financial aid, or after-school help, Kelp&rsquo;s agent looks it
              up in a curated directory of actual Cabrillo College, UCSC, and Santa Cruz Public Library programs
              instead of guessing.
            </p>
          </div>
          <div className="mt-8 sm:mt-0 flex gap-3">
            <Link
              href="/tutor"
              className="flex items-center gap-2 rounded-full border border-cream-0/15 px-5 py-2.5 text-sm hover:border-gold/50 hover:text-gold transition-colors"
            >
              <MessageCircle className="h-4 w-4" /> Tutor
            </Link>
            <Link
              href="/pocket"
              className="flex items-center gap-2 rounded-full border border-cream-0/15 px-5 py-2.5 text-sm hover:border-gold/50 hover:text-gold transition-colors"
            >
              <Cpu className="h-4 w-4" /> Pocket
            </Link>
            <Link
              href="/courses"
              className="flex items-center gap-2 rounded-full border border-cream-0/15 px-5 py-2.5 text-sm hover:border-gold/50 hover:text-gold transition-colors"
            >
              <BookOpen className="h-4 w-4" /> Courses
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
