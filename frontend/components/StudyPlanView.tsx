"use client";

import { useState } from "react";
import { Check, Clock, Search } from "lucide-react";
import type { StudyStep } from "@/lib/api";
import { youtubeSearchUrl } from "@/lib/links";

export default function StudyPlanView({ steps }: { steps: StudyStep[] }) {
  const [done, setDone] = useState<boolean[]>(steps.map(() => false));

  const toggle = (i: number) => setDone((d) => d.map((v, idx) => (idx === i ? !v : v)));
  const completedCount = done.filter(Boolean).length;

  return (
    <div className="flex flex-col gap-1">
      <div className="label text-gold-dim mb-4">
        {completedCount}/{steps.length} complete
      </div>
      {steps.map((step, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <button
              onClick={() => toggle(i)}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                done[i] ? "border-kelp bg-kelp/20 text-kelp" : "border-cream-0/20 text-cream-2 hover:border-gold/40"
              }`}
            >
              {done[i] ? <Check className="h-3.5 w-3.5" /> : <span className="text-xs font-mono">{i + 1}</span>}
            </button>
            {i < steps.length - 1 && <div className="w-px flex-1 bg-cream-0/10 my-1" />}
          </div>
          <div className={`pb-6 ${done[i] ? "opacity-50" : ""}`}>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-medium text-cream-0">{step.title}</p>
              {step.estimated_time && (
                <span className="inline-flex items-center gap-1 text-xs text-gold-dim">
                  <Clock className="h-3 w-3" /> {step.estimated_time}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-cream-2 leading-relaxed">{step.description}</p>
            {step.search_query && (
              <a
                href={youtubeSearchUrl(step.search_query)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-cream-0/15 px-3 py-1 text-xs text-cream-1 hover:border-gold/40 hover:text-gold transition-colors"
              >
                <Search className="h-3 w-3" /> Find resources
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
