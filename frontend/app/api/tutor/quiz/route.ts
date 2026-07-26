import { chat } from "@/lib/gemma/client";
import { extractJson } from "@/lib/gemma/json";
import { quizPrompt } from "@/lib/gemma/system-prompts";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { topic, context, count } = (await req.json()) as { topic: string; context?: string; count?: number };
  const n = Math.min(Math.max(count ?? 5, 3), 12);

  const result = await chat(
    [
      { role: "system", content: quizPrompt(n) },
      { role: "user", content: `Topic: ${topic}\n\nRecent conversation for context:\n${context || ""}` },
    ],
    { jsonMode: true }
  );

  return Response.json(extractJson(result.content));
}
