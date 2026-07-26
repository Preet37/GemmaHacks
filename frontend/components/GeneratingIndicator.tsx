"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const MESSAGES = [
  "Gemma 4 is reasoning through this...",
  "Thinking about what actually matters here...",
  "Checking the details before committing...",
  "Structuring the response...",
  "Almost there...",
];

export default function GeneratingIndicator({ label }: { label?: string }) {
  const [elapsed, setElapsed] = useState(0);
  const [messageIdx, setMessageIdx] = useState(0);

  useEffect(() => {
    const tick = setInterval(() => setElapsed((s) => s + 1), 1000);
    const rotate = setInterval(() => setMessageIdx((i) => (i + 1) % MESSAGES.length), 4000);
    return () => {
      clearInterval(tick);
      clearInterval(rotate);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <Loader2 className="h-5 w-5 animate-spin text-gold" />
      <p className="text-sm text-cream-2">{label || MESSAGES[messageIdx]}</p>
      <p className="font-mono text-xs text-cream-2/60">
        {elapsed}s — Gemma 4&rsquo;s thinking models genuinely take a while, this isn&rsquo;t stuck
      </p>
    </div>
  );
}
