import { chat } from "./client";
import { TUTOR_SYSTEM_PROMPT } from "./system-prompts";
import { PURE_HANDLERS, TOOL_SCHEMAS } from "./tools";
import type { ChatMessage } from "./types";

const MAX_STEPS = 4;

export type AgentEvent =
  | { type: "thinking"; content: string }
  | { type: "tool_call"; name: string; arguments: Record<string, unknown> }
  | { type: "tool_result"; name: string; result: unknown }
  | { type: "text"; content: string }
  | { type: "done" };

export async function* runAgent(
  history: ChatMessage[],
  mediaBase64?: string[],
  mediaMimeType?: string
): AsyncGenerator<AgentEvent> {
  const messages: ChatMessage[] = [{ role: "system", content: TUTOR_SYSTEM_PROMPT }, ...history];

  for (let step = 0; step < MAX_STEPS; step++) {
    const result = await chat(messages, {
      tools: TOOL_SCHEMAS,
      mediaBase64: step === 0 ? mediaBase64 : undefined,
      mediaMimeType,
    });

    if (result.thinking) yield { type: "thinking", content: result.thinking };

    if (result.toolCalls.length === 0) {
      yield { type: "text", content: result.content };
      yield { type: "done" };
      return;
    }

    messages.push({ role: "assistant", content: result.content, toolCalls: result.toolCalls });

    for (const call of result.toolCalls) {
      yield { type: "tool_call", name: call.name, arguments: call.args };

      let toolResult: unknown;
      if (call.name === "save_note") {
        toolResult = { saved: true };
      } else if (PURE_HANDLERS[call.name]) {
        toolResult = PURE_HANDLERS[call.name](call.args);
      } else {
        toolResult = { error: `unknown tool ${call.name}` };
      }

      yield { type: "tool_result", name: call.name, result: toolResult };
      messages.push({
        role: "tool",
        content: JSON.stringify(toolResult),
        toolCallId: call.id,
        toolName: call.name,
      });
    }
  }

  yield { type: "text", content: "I went through a few steps but couldn't settle on a final answer — could you rephrase?" };
  yield { type: "done" };
}
