"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Wrench, Check, Brain } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { TUTOR_SCENARIOS, runReplayTool, summarizeToolResult, type ReplayStep } from "@/lib/demo-data";

interface Shown {
  prompt: string;
  typed: number;
  thinking: string | null;
  tool: { name: string; args: Record<string, unknown>; summary: string | null } | null;
  answer: string;
  done: boolean;
}

const EMPTY: Shown = { prompt: "", typed: 0, thinking: null, tool: null, answer: "", done: false };

/**
 * Plays one scripted tutor exchange. Each run is tied to a run id; changing scenario or pressing
 * replay cancels the old timeline, and unmounting cancels it too, so no stale timer writes state.
 */
export default function TutorReplay() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState<Shown>(EMPTY);
  const reduce = useReducedMotion();
  const scenario = TUTOR_SCENARIOS[scenarioIdx];

  useEffect(() => {
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduce ? 0 : ms));
    const sleep = async (ms: number) => {
      await wait(ms);
      return !cancelled;
    };

    const play = async () => {
      setShown({ ...EMPTY, typed: 0 });
      for (let i = 1; i <= scenario.prompt.length; i++) {
        if (!(await sleep(reduce ? 0 : 38))) return;
        setShown((s) => ({ ...s, prompt: scenario.prompt, typed: i }));
      }
      if (!(await sleep(450))) return;

      for (const step of scenario.steps as ReplayStep[]) {
        if (step.kind === "thinking") {
          setShown((s) => ({ ...s, thinking: step.text }));
          if (!(await sleep(step.ms))) return;
        } else if (step.kind === "tool") {
          setShown((s) => ({ ...s, tool: { name: step.name, args: step.args, summary: null } }));
          if (!(await sleep(step.ms))) return;
          const result = runReplayTool(step.name, step.args);
          setShown((s) => ({
            ...s,
            tool: s.tool && { ...s.tool, summary: summarizeToolResult(step.name, result) },
          }));
          if (!(await sleep(500))) return;
        } else {
          const words = step.text.split(/(\s+)/);
          let acc = "";
          for (const w of words) {
            acc += w;
            if (!(await sleep(reduce ? 0 : 22))) return;
            setShown((s) => ({ ...s, answer: acc }));
          }
          if (cancelled) return;
          setShown((s) => ({ ...s, done: true }));
        }
      }
    };

    play();
    return () => {
      cancelled = true;
    };
  }, [scenario, run, reduce]);

  const pick = (i: number) => {
    setScenarioIdx(i);
    setRun((r) => r + 1);
  };
  const replay = () => setRun((r) => r + 1);

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="flex flex-col gap-3">
        <p className="label mb-2 text-gold-dim">pick a question</p>
        {TUTOR_SCENARIOS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => pick(i)}
            aria-pressed={i === scenarioIdx}
            className={`rounded-xl border p-5 text-left transition-colors ${
              i === scenarioIdx
                ? "border-gold/50 bg-gold/8 text-cream-0"
                : "border-cream-0/10 bg-ink-1 text-cream-1 hover:border-cream-0/25"
            }`}
          >
            <span className="font-serif text-xl italic">{s.prompt}</span>
          </button>
        ))}
        <p className="mt-2 text-xs leading-relaxed text-cream-2">
          A scripted replay of a real exchange. The tool results come from the same handlers the agent runs. The
          wording of the answer is recorded.
        </p>
      </div>

      <div className="flex min-h-[420px] flex-col rounded-2xl border border-cream-0/10 bg-ink-1 p-6">
        <div className="mb-5 flex items-center justify-between">
          <span className="label text-gold-dim">gemma 4 · replayed trace</span>
          <button
            onClick={replay}
            className="flex items-center gap-1.5 text-xs text-cream-2 transition-colors hover:text-gold"
          >
            <RotateCcw className="h-3 w-3" /> replay
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4" aria-live="polite">
          <div className="flex justify-end">
            <div className="max-w-md rounded-2xl rounded-tr-sm border border-gold/25 bg-gold/12 px-4 py-2.5 text-cream-0">
              {shown.prompt.slice(0, shown.typed)}
              {shown.typed < scenario.prompt.length && <span className="ml-0.5 inline-block w-[2px] animate-pulse bg-gold align-middle">&nbsp;</span>}
            </div>
          </div>

          <AnimatePresence>
            {shown.thinking && (
              <motion.div
                key="thinking"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2 rounded-lg border border-cream-0/10 px-3 py-2 text-xs text-cream-2"
              >
                <Brain className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span className="leading-relaxed">{shown.thinking}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {shown.tool && (
              <motion.div
                key={`tool-${run}-${shown.tool.name}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 rounded-lg border border-tide/25 bg-tide/5 px-3 py-2 text-xs"
              >
                {shown.tool.summary ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-tide" />
                ) : (
                  <motion.span animate={reduce ? {} : { rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                    <Wrench className="h-3.5 w-3.5 shrink-0 text-tide" />
                  </motion.span>
                )}
                <span className="font-mono text-tide">{shown.tool.name}</span>
                <span className="truncate text-cream-2">{JSON.stringify(shown.tool.args)}</span>
                {shown.tool.summary && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="ml-auto shrink-0 text-cream-1"
                  >
                    → {shown.tool.summary}
                  </motion.span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {shown.answer && (
            <div className="prose-tutor max-w-xl text-[1.05rem]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{shown.answer}</ReactMarkdown>
            </div>
          )}
          {!shown.answer && shown.tool?.summary && <span className="sr-only">Waiting for the answer</span>}
        </div>
      </div>
    </div>
  );
}
