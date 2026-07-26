"use client";

import { useCallback, useState } from "react";
import { sendMessageStream, sendVoiceStream, type HistoryMessage } from "@/lib/api";

export interface ToolEvent {
  name: string;
  arguments?: Record<string, unknown>;
  result?: unknown;
}

export interface Turn {
  role: "user" | "assistant";
  content: string;
  thinking?: string;
  tools?: ToolEvent[];
  streaming?: boolean;
  voice?: boolean;
}

function toHistory(turns: Turn[]): HistoryMessage[] {
  return turns.filter((t) => t.content).map((t) => ({ role: t.role, content: t.content }));
}

export function useTutorChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);

  const consume = useCallback(async (stream: AsyncGenerator<import("@/lib/api").AgentEvent>) => {
    setTurns((t) => [...t, { role: "assistant", content: "", streaming: true, tools: [] }]);

    for await (const event of stream) {
      setTurns((prev) => {
        const next = [...prev];
        const last = { ...next[next.length - 1] };
        last.tools = [...(last.tools ?? [])];

        if (event.type === "thinking") {
          last.thinking = event.content;
        } else if (event.type === "tool_call") {
          last.tools.push({ name: event.name, arguments: event.arguments });
        } else if (event.type === "tool_result") {
          const idx = last.tools.findLastIndex((tl) => tl.name === event.name && tl.result === undefined);
          if (idx >= 0) last.tools[idx] = { ...last.tools[idx], result: event.result };
        } else if (event.type === "text") {
          last.content = event.content;
        } else if (event.type === "error") {
          last.content = `Something went wrong: ${event.message}`;
          last.streaming = false;
        } else if (event.type === "done") {
          last.streaming = false;
        }

        next[next.length - 1] = last;
        return next;
      });
    }
    setBusy(false);
  }, []);

  const sendText = useCallback(
    async (message: string) => {
      setBusy(true);
      const history = toHistory([...turns, { role: "user", content: message }]);
      setTurns((t) => [...t, { role: "user", content: message }]);
      await consume(sendMessageStream(history));
    },
    [turns, consume]
  );

  const sendVoice = useCallback(
    async (blob: Blob) => {
      setBusy(true);
      const history = toHistory(turns);
      setTurns((t) => [...t, { role: "user", content: "🎙️ Voice message", voice: true }]);
      await consume(sendVoiceStream(history, blob));
    },
    [turns, consume]
  );

  return { turns, busy, sendText, sendVoice };
}
