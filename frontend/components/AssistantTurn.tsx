"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Brain, ChevronDown, Wrench, Loader2 } from "lucide-react";
import type { Turn } from "@/lib/useTutorChat";

function ToolBadge({ name, arguments: args, result }: NonNullable<Turn["tools"]>[number]) {
  const [open, setOpen] = useState(false);
  const done = result !== undefined;

  return (
    <div className="rounded-lg border border-tide/25 bg-tide/5 text-xs overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-tide/10 transition-colors"
      >
        {done ? (
          <Wrench className="h-3.5 w-3.5 text-tide shrink-0" />
        ) : (
          <Loader2 className="h-3.5 w-3.5 text-tide shrink-0 animate-spin" />
        )}
        <span className="font-mono text-tide">{name}</span>
        <span className="text-cream-2">
          {args && Object.values(args).length > 0 ? JSON.stringify(args) : ""}
        </span>
        <ChevronDown className={`ml-auto h-3 w-3 text-cream-2 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && done && (
        <pre className="border-t border-tide/20 px-3 py-2 text-cream-1 whitespace-pre-wrap font-mono text-[0.7rem]">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}

export default function AssistantTurn({ turn }: { turn: Turn }) {
  const [showThinking, setShowThinking] = useState(false);

  return (
    <div className="flex flex-col gap-2 max-w-2xl">
      {turn.thinking && (
        <div className="rounded-lg border border-cream-0/10 bg-ink-1 text-xs">
          <button
            onClick={() => setShowThinking((s) => !s)}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-cream-2 hover:text-cream-1 transition-colors"
          >
            <Brain className="h-3.5 w-3.5" />
            reasoning
            <ChevronDown className={`ml-auto h-3 w-3 transition-transform ${showThinking ? "rotate-180" : ""}`} />
          </button>
          {showThinking && (
            <p className="border-t border-cream-0/10 px-3 py-2 text-cream-2 whitespace-pre-wrap leading-relaxed">
              {turn.thinking}
            </p>
          )}
        </div>
      )}

      {turn.tools?.map((tool, i) => (
        <ToolBadge key={i} {...tool} />
      ))}

      {turn.content ? (
        <div className="prose-tutor">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{turn.content}</ReactMarkdown>
        </div>
      ) : turn.streaming ? (
        <div className="flex gap-1 py-1">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="h-1.5 w-1.5 rounded-full bg-gold-dim animate-bounce"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
