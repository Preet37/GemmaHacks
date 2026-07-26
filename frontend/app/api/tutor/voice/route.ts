import { runAgent } from "@/lib/gemma/agent";
import { sseFromGenerator, SSE_HEADERS } from "@/lib/gemma/sse";
import { provider } from "@/lib/gemma/client";
import type { ChatMessage } from "@/lib/gemma/types";

export const maxDuration = 60;

const VOICE_INSTRUCTION =
  'The user sent a voice message (attached audio). Transcribe it, then answer naturally as their tutor. ' +
  'Start your reply with \'You said: "..."\' followed by your answer.';

export async function POST(req: Request) {
  if (provider !== "ollama") {
    return Response.json(
      { error: "Native audio requires the local Ollama provider — this deployment uses browser speech recognition instead." },
      { status: 501 }
    );
  }

  const form = await req.formData();
  const audio = form.get("audio") as File | null;
  const priorRaw = form.get("history");
  const prior: { role: string; content: string }[] = priorRaw ? JSON.parse(priorRaw as string) : [];

  if (!audio) return Response.json({ error: "missing audio" }, { status: 400 });

  const bytes = new Uint8Array(await audio.arrayBuffer());
  const mediaBase64 = Buffer.from(bytes).toString("base64");

  const history: ChatMessage[] = [
    ...prior.map((m) => ({ role: m.role as ChatMessage["role"], content: m.content })),
    { role: "user", content: VOICE_INSTRUCTION },
  ];

  return new Response(sseFromGenerator(runAgent(history, [mediaBase64], audio.type || "audio/webm")), {
    headers: SSE_HEADERS,
  });
}
