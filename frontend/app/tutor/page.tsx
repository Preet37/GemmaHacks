"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Loader2, Mic as MicIcon } from "lucide-react";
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

type Panel =
  | { kind: "quiz"; topic: string; loading: true }
  | { kind: "quiz"; topic: string; loading: false; questions: QuizQuestion[] }
  | { kind: "map"; topic: string; loading: true }
  | { kind: "map"; topic: string; loading: false; center: string; nodes: ConceptNode[]; edges: ConceptEdge[] }
  | { kind: "plan"; topic: string; loading: true }
  | { kind: "plan"; topic: string; loading: false; steps: StudyStep[] };

export default function TutorPage() {
  const { turns, busy, sendText, sendVoice } = useTutorChat();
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

  const openQuiz = async (topic: string, context: string) => {
    setPanel({ kind: "quiz", topic, loading: true });
    const { questions } = await generateQuiz(topic, context);
    setPanel({ kind: "quiz", topic, loading: false, questions });
  };

  const openMap = async (topic: string, context: string) => {
    setPanel({ kind: "map", topic, loading: true });
    const { center, nodes, edges } = await generateConceptMap(topic, context);
    setPanel({ kind: "map", topic, loading: false, center, nodes, edges });
  };

  const openPlan = async (topic: string, context: string) => {
    setPanel({ kind: "plan", topic, loading: true });
    const { steps } = await generateStudyPlan(topic, context);
    setPanel({ kind: "plan", topic, loading: false, steps });
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6">
      <div className="flex-1 overflow-y-auto py-10">
        {turns.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center py-20">
            <p className="label text-gold-dim mb-3">
              gemma 4 · tool calling · {process.env.NEXT_PUBLIC_GEMMA_PROVIDER === "google" ? "google ai studio" : "native audio via ollama"}
            </p>
            <h2 className="font-serif text-3xl italic text-cream-0 mb-3">Ask Kelp anything.</h2>
            <p className="text-cream-2 max-w-sm text-sm leading-relaxed">
              Type a question or hold the mic to speak. After an answer, turn it into a quiz, a concept map, or a
              study plan — Kelp doesn&rsquo;t just answer, it teaches.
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
                    onQuiz={() => openQuiz(topicFor(i), contextFor(i))}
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
          title={
            panel.kind === "quiz" ? `Quiz — ${panel.topic}` : panel.kind === "map" ? `Concept map` : `Study plan — ${panel.topic}`
          }
          onClose={() => setPanel(null)}
        >
          {panel.loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Loader2 className="h-5 w-5 animate-spin text-gold" />
              <p className="text-sm text-cream-2">Gemma 4 is generating this now.</p>
            </div>
          ) : panel.kind === "quiz" ? (
            <QuizPanel questions={panel.questions} />
          ) : panel.kind === "map" ? (
            <ConceptMapView center={panel.center} nodes={panel.nodes} edges={panel.edges} />
          ) : (
            <StudyPlanView steps={panel.steps} />
          )}
        </Modal>
      )}
    </div>
  );
}
