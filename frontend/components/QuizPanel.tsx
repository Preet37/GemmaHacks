"use client";

import { useState } from "react";
import { Check, X as XIcon } from "lucide-react";
import type { QuizQuestion } from "@/lib/api";

export default function QuizPanel({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(questions.map(() => null));
  const [revealed, setRevealed] = useState<boolean[]>(questions.map(() => false));

  const select = (qIdx: number, choiceIdx: number) => {
    if (revealed[qIdx]) return;
    setAnswers((a) => a.map((v, i) => (i === qIdx ? choiceIdx : v)));
    setRevealed((r) => r.map((v, i) => (i === qIdx ? true : v)));
  };

  const scored = revealed.filter(Boolean).length;
  const correct = questions.filter((q, i) => answers[i] === q.correct_index).length;

  return (
    <div className="flex flex-col gap-6">
      {scored > 0 && (
        <div className="label text-gold-dim">
          {correct}/{scored} correct{scored === questions.length ? " · quiz complete" : ""}
        </div>
      )}

      {questions.map((q, qIdx) => (
        <div key={qIdx} className="flex flex-col gap-2.5">
          <p className="text-sm text-cream-0">
            <span className="text-gold-dim mr-1.5">{qIdx + 1}.</span>
            {q.question}
          </p>
          <div className="flex flex-col gap-1.5">
            {q.choices.map((choice, cIdx) => {
              const isSelected = answers[qIdx] === cIdx;
              const isCorrect = cIdx === q.correct_index;
              const show = revealed[qIdx];

              let style = "border-cream-0/12 hover:border-gold/30 text-cream-1";
              if (show && isCorrect) style = "border-kelp/50 bg-kelp/10 text-cream-0";
              else if (show && isSelected && !isCorrect) style = "border-coral/50 bg-coral/10 text-cream-0";

              return (
                <button
                  key={cIdx}
                  onClick={() => select(qIdx, cIdx)}
                  disabled={show}
                  className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${style}`}
                >
                  {choice}
                  {show && isCorrect && <Check className="h-4 w-4 shrink-0 text-kelp" />}
                  {show && isSelected && !isCorrect && <XIcon className="h-4 w-4 shrink-0 text-coral" />}
                </button>
              );
            })}
          </div>
          {revealed[qIdx] && <p className="text-xs text-cream-2 italic pl-1">{q.explanation}</p>}
        </div>
      ))}
    </div>
  );
}
