"use client";

import type { MLCEngine, InitProgressReport, ChatCompletionMessageParam } from "@mlc-ai/web-llm";

export const ON_DEVICE_MODELS = [
  { id: "gemma3-1b-it-q4f16_1-MLC", label: "Gemma 3 · 1B", size: "~800MB", speed: "fastest" },
  { id: "gemma-2-2b-it-q4f16_1-MLC", label: "Gemma 2 · 2B", size: "~1.6GB", speed: "balanced" },
  { id: "gemma-2-9b-it-q4f16_1-MLC", label: "Gemma 2 · 9B", size: "~6GB", speed: "most capable" },
];

let engine: MLCEngine | null = null;
let loadedModelId: string | null = null;

export async function isWebGPUAvailable(): Promise<boolean> {
  if (typeof navigator === "undefined" || !("gpu" in navigator)) return false;
  try {
    const adapter = await (navigator as unknown as { gpu: { requestAdapter(): Promise<unknown> } }).gpu.requestAdapter();
    return !!adapter;
  } catch {
    return false;
  }
}

export async function loadEngine(
  modelId: string,
  onProgress: (report: InitProgressReport) => void
): Promise<MLCEngine> {
  const webllm = await import("@mlc-ai/web-llm");

  if (engine && loadedModelId !== modelId) {
    await engine.unload();
    engine = null;
  }
  if (!engine) {
    // Some MLC Gemma configs ship both context_window_size and sliding_window_size positive,
    // which web-llm rejects as ambiguous — force sliding window off, use the fixed context window.
    engine = await webllm.CreateMLCEngine(
      modelId,
      { initProgressCallback: onProgress },
      { sliding_window_size: -1 }
    );
    loadedModelId = modelId;
  }
  return engine;
}

export async function generate(
  messages: ChatCompletionMessageParam[],
  onToken: (delta: string) => void,
  signal?: AbortSignal
): Promise<{ tokensPerSec: number; latencyMs: number }> {
  if (!engine) throw new Error("engine not loaded");

  const start = performance.now();
  let tokenCount = 0;

  const stream = await engine.chat.completions.create({
    messages,
    stream: true,
    temperature: 0.6,
    max_tokens: 512,
  });

  for await (const chunk of stream) {
    if (signal?.aborted) break;
    const delta = chunk.choices?.[0]?.delta?.content ?? "";
    if (delta) {
      tokenCount += 1;
      onToken(delta);
    }
  }

  const latencyMs = performance.now() - start;
  return { tokensPerSec: tokenCount / (latencyMs / 1000), latencyMs };
}
