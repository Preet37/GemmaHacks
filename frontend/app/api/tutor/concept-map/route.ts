import { chat } from "@/lib/gemma/client";
import { extractJson } from "@/lib/gemma/json";
import { CONCEPT_MAP_SYSTEM_PROMPT } from "@/lib/gemma/system-prompts";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { topic, context } = (await req.json()) as { topic: string; context?: string };

  const result = await chat(
    [
      { role: "system", content: CONCEPT_MAP_SYSTEM_PROMPT },
      { role: "user", content: `Topic: ${topic}\n\nRecent conversation for context:\n${context || ""}` },
    ],
    { jsonMode: true }
  );

  return Response.json(extractJson(result.content));
}
