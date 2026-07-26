import { runAgent } from "@/lib/gemma/agent";
import { sseFromGenerator, SSE_HEADERS } from "@/lib/gemma/sse";
import type { ChatMessage } from "@/lib/gemma/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { messages } = (await req.json()) as { messages: { role: string; content: string }[] };
  const history: ChatMessage[] = messages.map((m) => ({ role: m.role as ChatMessage["role"], content: m.content }));

  return new Response(sseFromGenerator(runAgent(history)), { headers: SSE_HEADERS });
}
