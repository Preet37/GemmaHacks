"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Loader2, Mic as MicIcon, RotateCcw } from "lucide-react";
import { useTutorChat } from "@/lib/useTutorChat";
import {
  generateQuiz,
  generateConceptMap,
  generateStudyPlan,
  type QuizQuestion,
  type ConceptNode,
  type ConceptEdge,
  type StudyStep,
} from "@/lib/api";
import AssistantTurn from "@/components/AssistantTurn";
import VoiceButton from "@/components/VoiceButton";
import ExploreChips from "@/components/ExploreChips";
import Modal from "@/components/Modal";
import QuizPanel from "@/components/QuizPanel";
import ConceptMapView from "@/components/ConceptMapView";
import StudyPlanView from "@/components/StudyPlanView";
import GeneratingIndicator from "@/components/GeneratingIndicator";

type PanelData =
  | { kind: "quiz"; questions: QuizQuestion[] }
  | { kind: "map"; center: string; nodes: ConceptNode[]; edges: ConceptEdge[] }
  | { kind: "plan"; steps: StudyStep[] };

interface Panel {
  kind: "quiz" | "map" | "plan";
  topic: string;
  context: string;
  stage: "config" | "loading" | "done" | "error";
  quizCount: number;
  data?: PanelData;
  errorMessage?: string;
}

const PANEL_TITLES: Record<Panel["kind"], string> = { quiz: "Quiz", map: "Concept map", plan: "Study plan" };

export default function TutorPage() {
  const { turns, busy, sendText, sendVoice, clear } = useTutorChat();
  const [input, setInput] = useState("");
  const [panel, setPanel] = useState<Panel | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || busy) return;
    setInput("");
    sendText(trimmed);
  };

  const topicFor = (assistantIdx: number) => {
    for (let i = assistantIdx - 1; i >= 0; i--) {
      if (turns[i].role === "user") return turns[i].content;
    }
    return "this topic";
  };

  const contextFor = (assistantIdx: number) =>
    turns
      .slice(Math.max(0, assistantIdx - 4), assistantIdx + 1)
      .map((t) => `${t.role}: ${t.content}`)
      .join("\n");

  const runQuiz = async (topic: string, context: string, count: number) => {
    setPanel({ kind: "quiz", topic, context, stage: "loading", quizCount: count });
    try {
      const { questions } = await generateQuiz(topic, context, count);
      setPanel((p) => (p ? { ...p, stage: "done", data: { kind: "quiz", questions } } : p));
    } catch (e) {
      setPanel((p) => (p ? { ...p, stage: "error", errorMessage: e instanceof Error ? e.message : String(e) } : p));
    }
  };

  const openMap = async (topic: string, context: string) => {
    setPanel({ kind: "map", topic, context, stage: "loading", quizCount: 0 });
    try {
      const data = await generateConceptMap(topic, context);
      setPanel((p) => (p ? { ...p, stage: "done", data: { kind: "map", ...data } } : p));
    } catch (e) {
      setPanel((p) => (p ? { ...p, stage: "error", errorMessage: e instanceof Error ? e.message : String(e) } : p));
    }
  };

  const openPlan = async (topic: string, context: string) => {
    setPanel({ kind: "plan", topic, context, stage: "loading", quizCount: 0 });
    try {
      const { steps } = await generateStudyPlan(topic, context);
      setPanel((p) => (p ? { ...p, stage: "done", data: { kind: "plan", steps } } : p));
    } catch (e) {
      setPanel((p) => (p ? { ...p, stage: "error", errorMessage: e instanceof Error ? e.message : String(e) } : p));
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6">
      <div className="flex-1 overflow-y-auto py-10">
        <div className="mb-6 flex items-center justify-between">
          <p className="label text-gold-dim">
            gemma 4 · tool calling · {process.env.NEXT_PUBLIC_GEMMA_PROVIDER === "google" ? "google ai studio" : "native audio via ollama"}
          </p>
          {turns.length > 0 && (
            <button
              onClick={clear}
              className="flex items-center gap-1.5 text-xs text-cream-2 hover:text-coral transition-colors"
            >
              <RotateCcw className="h-3 w-3" /> New conversation
            </button>
          )}
        </div>

        {turns.length === 0 && (
          <div className="flex flex-col items-center justify-center text-center py-20">
            <h2 className="font-serif text-3xl italic text-cream-0 mb-3">Ask Kelp anything.</h2>
            <p className="text-cream-2 max-w-sm text-sm leading-relaxed">
              Type a question or hold the mic to speak. After an answer, turn it into a quiz, a concept map, or a
              study plan — Kelp doesn&rsquo;t just answer, it teaches. Your conversation is saved in this browser.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-8">
          {turns.map((turn, i) =>
            turn.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-lg rounded-2xl rounded-tr-sm bg-gold/12 border border-gold/25 px-4 py-2.5 text-cream-0">
                  {turn.voice && <MicIcon className="inline h-3.5 w-3.5 mr-1.5 -mt-0.5 text-gold" />}
                  {turn.content}
                </div>
              </div>
            ) : (
              <div key={i} className="flex flex-col gap-3 items-start">
                <AssistantTurn turn={turn} />
                {!turn.streaming && turn.content && (
                  <ExploreChips
                    onQuiz={() => setPanel({ kind: "quiz", topic: topicFor(i), context: contextFor(i), stage: "config", quizCount: 5 })}
                    onMap={() => openMap(topicFor(i), contextFor(i))}
                    onPlan={() => openPlan(topicFor(i), contextFor(i))}
                  />
                )}
              </div>
            )
          )}
        </div>
        <div ref={scrollRef} />
      </div>

      <div className="sticky bottom-0 bg-gradient-to-t from-ink via-ink to-transparent pb-6 pt-4">
        <div className="flex items-end gap-2 rounded-2xl border border-cream-0/12 bg-ink-1 px-3 py-2 focus-within:border-gold/40 transition-colors">
          <VoiceButton disabled={busy} onRecorded={sendVoice} onTranscribed={sendText} />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask a question..."
            rows={1}
            disabled={busy}
            className="flex-1 resize-none bg-transparent py-2.5 text-cream-0 placeholder:text-cream-2 focus:outline-none disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={busy || !input.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink transition-colors disabled:bg-ink-3 disabled:text-cream-2"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {panel && (
        <Modal
          title={panel.kind === "map" ? "Concept map" : `${PANEL_TITLES[panel.kind]} — ${panel.topic}`}
          onClose={() => setPanel(null)}
        >
          {panel.stage === "config" && panel.kind === "quiz" ? (
            <div className="flex flex-col items-center gap-6 py-8 text-center">
              <p className="text-sm text-cream-1">How many questions?</p>
              <div className="flex gap-2">
                {[3, 5, 8, 12].map((n) => (
                  <button
                    key={n}
                    onClick={() => setPanel((p) => (p ? { ...p, quizCount: n } : p))}
                    className={`h-11 w-11 rounded-full border text-sm transition-colors ${
                      panel.quizCount === n
                        ? "border-gold bg-gold/15 text-gold"
                        : "border-cream-0/15 text-cream-1 hover:border-gold/40"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <button
                onClick={() => runQuiz(panel.topic, panel.context, panel.quizCount)}
                className="rounded-full bg-gold px-6 py-2.5 text-sm font-medium text-ink hover:bg-cream-0 transition-colors"
              >
                Generate quiz
              </button>
            </div>
          ) : panel.stage === "loading" ? (
            <GeneratingIndicator />
          ) : panel.stage === "error" ? (
            <p className="text-sm text-coral py-8 text-center">{panel.errorMessage || "Something went wrong."}</p>
          ) : panel.data?.kind === "quiz" ? (
            <QuizPanel questions={panel.data.questions} />
          ) : panel.data?.kind === "map" ? (
            <ConceptMapView center={panel.data.center} nodes={panel.data.nodes} edges={panel.data.edges} />
          ) : panel.data?.kind === "plan" ? (
            <StudyPlanView steps={panel.data.steps} />
          ) : null}
        </Modal>
      )}
    </div>
  );
}
