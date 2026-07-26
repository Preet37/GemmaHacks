/**
 * Provider-agnostic Gemma 4 client. Two backends, one interface:
 * - "ollama": a local Ollama install serving gemma4 (http://localhost:11434) — genuine native
 *   audio understanding (raw bytes in, no separate STT), full offline/on-device story.
 * - "google": Google AI Studio's hosted Gemma 4 (gemma-4-31b-it) — fast, no local install,
 *   what powers the deployed demo. Audio input is not exposed on this hosted endpoint (verified
 *   directly against the API), so voice on the cloud path falls back to browser speech
 *   recognition client-side — see components/VoiceButton.tsx.
 *
 * No other model provider is used anywhere in this app.
 */
import type { ChatMessage, ChatOptions, ChatResult, ToolCall, ToolSchema } from "./types";

const PROVIDER = (process.env.GEMMA_PROVIDER || "ollama") as "ollama" | "google";
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "gemma4";
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || "";
const GOOGLE_MODEL = process.env.GOOGLE_GEMMA_MODEL || "gemma-4-31b-it";

export async function chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<ChatResult> {
  return PROVIDER === "google" ? chatGoogle(messages, options) : chatOllama(messages, options);
}

// ---------------------------------------------------------------------------
// Ollama
// ---------------------------------------------------------------------------

async function chatOllama(messages: ChatMessage[], { tools, jsonMode, mediaBase64 }: ChatOptions): Promise<ChatResult> {
  const ollamaMessages = messages.map((m, i) => {
    const isLast = i === messages.length - 1;
    const base: Record<string, unknown> = { role: m.role, content: m.content };
    if (m.toolCalls?.length) {
      base.tool_calls = m.toolCalls.map((tc) => ({ function: { name: tc.name, arguments: tc.args } }));
    }
    if (isLast && mediaBase64?.length) base.images = mediaBase64;
    return base;
  });

  const payload: Record<string, unknown> = { model: OLLAMA_MODEL, messages: ollamaMessages, stream: false };
  if (tools?.length) payload.tools = tools.map(toOllamaTool);
  if (jsonMode) payload.format = "json";

  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Ollama error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  const message = data.message;

  const toolCalls: ToolCall[] = (message.tool_calls || []).map((tc: { id?: string; function: { name: string; arguments: unknown } }, i: number) => ({
    id: tc.id || `call_${i}`,
    name: tc.function.name,
    args: typeof tc.function.arguments === "string" ? JSON.parse(tc.function.arguments || "{}") : tc.function.arguments,
  }));

  return { content: message.content || "", thinking: message.thinking || undefined, toolCalls };
}

function toOllamaTool(t: ToolSchema) {
  return {
    type: "function",
    function: {
      name: t.name,
      description: t.description,
      parameters: { type: "object", properties: t.properties, required: t.required },
    },
  };
}

// ---------------------------------------------------------------------------
// Google AI Studio
// ---------------------------------------------------------------------------

async function chatGoogle(messages: ChatMessage[], { tools, jsonMode, mediaBase64, mediaMimeType }: ChatOptions): Promise<ChatResult> {
  const systemText = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const turns = messages.filter((m) => m.role !== "system");

  const contents = turns.map((m, i) => {
    const isLast = i === turns.length - 1;

    if (m.role === "assistant") {
      if (m.toolCalls?.length) {
        return {
          role: "model",
          parts: m.toolCalls.map((tc) => ({
            functionCall: { name: tc.name, args: tc.args, id: tc.id },
            ...(tc.thoughtSignature ? { thoughtSignature: tc.thoughtSignature } : {}),
          })),
        };
      }
      return { role: "model", parts: [{ text: m.content }] };
    }

    if (m.role === "tool") {
      return {
        role: "user",
        parts: [{ functionResponse: { name: m.toolName, id: m.toolCallId, response: JSON.parse(m.content || "{}") } }],
      };
    }

    // user
    const parts: Record<string, unknown>[] = [{ text: m.content }];
    if (isLast && mediaBase64?.length) {
      for (const data of mediaBase64) parts.push({ inline_data: { mime_type: mediaMimeType || "audio/wav", data } });
    }
    return { role: "user", parts };
  });

  const payload: Record<string, unknown> = { contents };
  if (systemText) payload.systemInstruction = { parts: [{ text: systemText }] };
  if (tools?.length) payload.tools = [{ functionDeclarations: tools.map(toGoogleTool) }];
  if (jsonMode) payload.generationConfig = { responseMimeType: "application/json" };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GOOGLE_MODEL}:generateContent?key=${GOOGLE_API_KEY}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }
  );
  if (!res.ok) throw new Error(`Google API error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  const parts: Array<Record<string, unknown>> = data.candidates?.[0]?.content?.parts || [];

  const thinking = parts.filter((p) => p.thought).map((p) => p.text as string).filter(Boolean).join("\n") || undefined;
  const toolCalls: ToolCall[] = parts
    .filter((p) => p.functionCall)
    .map((p, i) => {
      const fc = p.functionCall as { name: string; args: Record<string, unknown>; id?: string };
      return { id: fc.id || `call_${i}`, name: fc.name, args: fc.args, thoughtSignature: p.thoughtSignature as string | undefined };
    });
  const content = parts
    .filter((p) => !p.thought && !p.functionCall)
    .map((p) => (p.text as string) || "")
    .join("");

  return { content, thinking, toolCalls };
}

function toGoogleTool(t: ToolSchema) {
  const properties: Record<string, { type: string; description?: string }> = {};
  for (const [key, param] of Object.entries(t.properties)) {
    properties[key] = { type: param.type.toUpperCase(), description: param.description };
  }
  return { name: t.name, description: t.description, parameters: { type: "OBJECT", properties, required: t.required } };
}

export const provider: "ollama" | "google" = PROVIDER;
