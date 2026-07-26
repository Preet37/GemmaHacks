"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Loader2, WifiOff, Zap, AlertTriangle } from "lucide-react";
import type { InitProgressReport, ChatCompletionMessageParam } from "@mlc-ai/web-llm";
import { ON_DEVICE_MODELS, isWebGPUAvailable, loadEngine, generate } from "@/lib/webllm";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

export default function PocketPage() {
  const [webgpu, setWebgpu] = useState<boolean | null>(null);
  const [modelId, setModelId] = useState<string | null>(null);
  const [progress, setProgress] = useState<InitProgressReport | null>(null);
  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<{ tokensPerSec: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    isWebGPUAvailable().then(setWebgpu);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleLoad = async (id: string) => {
    setModelId(id);
    setReady(false);
    setProgress(null);
    await loadEngine(id, setProgress);
    setReady(true);
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || busy || !ready) return;
    setInput("");
    setBusy(true);

    const history: ChatCompletionMessageParam[] = [
      {
        role: "system",
        content:
          "You are Kelp Pocket Tutor, a small Gemma model running entirely on-device in the browser. Be concise and helpful.",
      },
      ...messages.map((m) => ({ role: m.role, content: m.content }) as ChatCompletionMessageParam),
      { role: "user", content: trimmed },
    ];

    setMessages((m) => [...m, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);

    const result = await generate(history, (delta) => {
      setMessages((m) => {
        const next = [...m];
        next[next.length - 1] = { ...next[next.length - 1], content: next[next.length - 1].content + delta };
        return next;
      });
    });

    setStats({ tokensPerSec: result.tokensPerSec });
    setBusy(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="label text-gold-dim mb-2">edge / on-device track</p>
          <h1 className="font-serif text-3xl italic text-cream-0">Pocket Tutor</h1>
          <p className="mt-1 text-sm text-cream-2">
            Gemma runs entirely in your browser via WebGPU. Zero tokens ever leave your machine.
          </p>
        </div>
        <div
          suppressHydrationWarning
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs ${
            typeof navigator !== "undefined" && !navigator.onLine
              ? "border-kelp/40 text-kelp"
              : "border-cream-0/15 text-cream-2"
          }`}
        >
          <WifiOff className="h-3.5 w-3.5" /> works offline
        </div>
      </div>

      {webgpu === false && (
        <div className="mb-8 flex items-center gap-3 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Your browser doesn&rsquo;t expose WebGPU. Try the latest Chrome or Edge to run Gemma on-device.
        </div>
      )}

      {!modelId && (
        <div className="grid gap-4 sm:grid-cols-3">
          {ON_DEVICE_MODELS.map((m) => (
            <button
              key={m.id}
              disabled={webgpu === false}
              onClick={() => handleLoad(m.id)}
              className="flex flex-col rounded-2xl border border-cream-0/10 bg-ink-1 p-5 text-left hover:border-gold/40 hover:bg-ink-2 transition-colors disabled:opacity-40"
            >
              <span className="font-serif text-xl italic text-cream-0">{m.label}</span>
              <span className="mt-2 text-xs text-cream-2">{m.size} download</span>
              <span className="mt-1 label text-gold-dim">{m.speed}</span>
            </button>
          ))}
        </div>
      )}

      {modelId && !ready && (
        <div className="rounded-2xl border border-cream-0/10 bg-ink-1 p-6">
          <div className="mb-3 flex items-center gap-2 text-sm text-cream-1">
            <Loader2 className="h-4 w-4 animate-spin text-gold" />
            Loading {ON_DEVICE_MODELS.find((m) => m.id === modelId)?.label}…
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-3">
            <div
              className="h-full bg-gold transition-all duration-300"
              style={{ width: `${(progress?.progress ?? 0) * 100}%` }}
            />
          </div>
          <p className="mt-2 font-mono text-[0.7rem] text-cream-2">{progress?.text}</p>
        </div>
      )}

      {ready && (
        <div className="flex flex-1 flex-col">
          <div className="flex-1 overflow-y-auto py-6">
            {messages.length === 0 && (
              <p className="text-center text-sm text-cream-2 py-10">
                Ask anything — this runs fully offline on {ON_DEVICE_MODELS.find((m) => m.id === modelId)?.label}.
              </p>
            )}
            <div className="flex flex-col gap-5">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-lg rounded-2xl px-4 py-2.5 ${
                      m.role === "user"
                        ? "rounded-tr-sm bg-gold/12 border border-gold/25 text-cream-0"
                        : "prose-tutor rounded-tl-sm bg-ink-1 border border-cream-0/10"
                    }`}
                  >
                    {m.content || <Loader2 className="h-3.5 w-3.5 animate-spin text-cream-2" />}
                  </div>
                </div>
              ))}
            </div>
            <div ref={scrollRef} />
          </div>

          {stats && (
            <div className="mb-3 flex items-center gap-1.5 text-xs text-kelp">
              <Zap className="h-3 w-3" /> {stats.tokensPerSec.toFixed(1)} tok/s · on-device
            </div>
          )}

          <div className="flex items-end gap-2 rounded-2xl border border-cream-0/12 bg-ink-1 px-3 py-2 focus-within:border-gold/40 transition-colors">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask the on-device model..."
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
      )}
    </div>
  );
}
