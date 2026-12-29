const ITEMS = [
  "Native tool calling",
  "Native audio",
  "On-device WebGPU",
  "Grounded in Santa Cruz",
  "Quizzes that grade you",
  "Concept maps you can click",
  "Paced study plans",
  "Scheduled courses",
];

/** Endless ticker. The list is duplicated so the -50% loop lands seamlessly. */
export default function Ticker() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="ticker relative overflow-hidden border-y border-cream-0/10 bg-ink-1/60 py-5" aria-label="Kelp capabilities">
      <div className="ticker-track">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-10 px-5 font-serif text-2xl italic text-cream-1">
            {item}
            <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" aria-hidden />
          </span>
        ))}
      </div>
    </div>
  );
}
