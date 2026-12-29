"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, X as XIcon, RotateCcw, ArrowRight } from "lucide-react";
import { DEMO_QUESTIONS, scoreQuiz } from "@/lib/demo-data";

const CONFETTI = Array.from({ length: 14 }, (_, i) => ({
  angle: (i / 14) * Math.PI * 2,
  dist: 60 + ((i * 17) % 40),
  color: i % 3 === 0 ? "#c99a52" : i % 3 === 1 ? "#5e9088" : "#f3ecd9",
}));

export default function QuizPlayground() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(DEMO_QUESTIONS.map(() => null));
  const [burst, setBurst] = useState(0);

  const q = DEMO_QUESTIONS[index];
  const picked = picks[index];
  const finished = index >= DEMO_QUESTIONS.length;
  const score = scoreQuiz(DEMO_QUESTIONS, picks);

  const choose = (choice: number) => {
    if (picked !== null) return;
    setPicks((p) => p.map((v, i) => (i === index ? choice : v)));
    if (choice === q.correctIndex) setBurst((b) => b + 1);
  };
  // Advance only from the question this button belongs to. A second click on the same button (while
  // the old card is still fading out) then finds the index already moved on and does nothing.
  const next = () => setIndex((i) => (i === index ? i + 1 : i));
  const restart = () => {
    setIndex(0);
    setPicks(DEMO_QUESTIONS.map(() => null));
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[1fr_1.4fr] md:items-start">
      <div>
        <p className="label mb-4 text-gold-dim">quiz · 3 questions</p>
        <h3 className="font-serif text-4xl italic leading-tight text-cream-0">
          Turn any answer into a quiz that <span className="text-gold">grades you.</span>
        </h3>
        <p className="mt-4 leading-relaxed text-cream-1">
          Every question comes with an explanation, so a wrong answer teaches something. Pick one below.
        </p>
        <div className="mt-6 flex gap-1.5" aria-label="progress">
          {DEMO_QUESTIONS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                i < index ? "bg-gold" : i === index && !finished ? "bg-gold/50" : "bg-cream-0/10"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="relative min-h-[360px] rounded-2xl border border-cream-0/10 bg-ink-1 p-7">
        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={index}
              initial={reduce ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
            >
              <p className="label mb-3">question {index + 1} of {DEMO_QUESTIONS.length}</p>
              <p className="mb-6 font-serif text-2xl italic text-cream-0">{q.question}</p>
              <div className="flex flex-col gap-2.5">
                {q.choices.map((c, i) => {
                  const isCorrect = i === q.correctIndex;
                  const isPick = picked === i;
                  const state =
                    picked === null
                      ? "border-cream-0/15 hover:border-gold/50 hover:bg-gold/5"
                      : isCorrect
                        ? "border-tide bg-tide/15"
                        : isPick
                          ? "border-coral bg-coral/10"
                          : "border-cream-0/10 opacity-50";
                  return (
                    <motion.button
                      key={c}
                      whileTap={reduce || picked !== null ? undefined : { scale: 0.98 }}
                      onClick={() => choose(i)}
                      disabled={picked !== null}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-cream-0 transition-[border-color,background-color,opacity] duration-300 disabled:cursor-default ${state}`}
                    >
                      <span className="label w-5 text-cream-2">{String.fromCharCode(65 + i)}</span>
                      <span className="flex-1">{c}</span>
                      {picked !== null && isCorrect && <Check className="h-4 w-4 text-tide" />}
                      {picked !== null && isPick && !isCorrect && <XIcon className="h-4 w-4 text-coral" />}
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
                {picked !== null && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 flex flex-col gap-4 border-t border-cream-0/10 pt-5"
                  >
                    <p className="leading-relaxed text-cream-1">
                      <span className={picked === q.correctIndex ? "text-tide" : "text-coral"}>
                        {picked === q.correctIndex ? "Correct. " : "Not quite. "}
                      </span>
                      {q.explanation}
                    </p>
                    <button
                      onClick={next}
                      className="ml-auto flex items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-cream-0"
                    >
                      {index === DEMO_QUESTIONS.length - 1 ? "See my score" : "Next"} <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="done"
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex h-full flex-col items-center justify-center py-10 text-center"
            >
              <p className="label mb-3">final score</p>
              <p className="font-serif text-7xl italic text-gold">
                {score}
                <span className="text-3xl text-cream-2"> / {DEMO_QUESTIONS.length}</span>
              </p>
              <p className="mt-4 max-w-xs leading-relaxed text-cream-1">
                {score === DEMO_QUESTIONS.length ? "Perfect run." : "Review the explanations, then go again."}
              </p>
              <button
                onClick={restart}
                className="mt-7 flex items-center gap-2 rounded-full border border-cream-0/20 px-5 py-2 text-sm text-cream-0 transition-colors hover:border-gold/50 hover:text-gold"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Retake
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* confetti burst, keyed so every correct answer replays it */}
        {!reduce && burst > 0 && (
          <div key={burst} className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden>
            {CONFETTI.map((c, i) => (
              <motion.span
                key={i}
                className="absolute h-2 w-2 rounded-sm"
                style={{ background: c.color }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: Math.cos(c.angle) * c.dist, y: Math.sin(c.angle) * c.dist, opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
