import { chat } from "@/lib/gemma/client";
import { extractJson } from "@/lib/gemma/json";
import { COURSE_SYSTEM_PROMPT } from "@/lib/gemma/system-prompts";

export const maxDuration = 120;

export async function POST(req: Request) {
  const { title, subject, grade_level } = (await req.json()) as {
    title: string;
    subject: string;
    grade_level: string;
  };

  const result = await chat(
    [
      { role: "system", content: COURSE_SYSTEM_PROMPT },
      { role: "user", content: `Course title: ${title}\nSubject: ${subject}\nGrade level: ${grade_level}` },
    ],
    { jsonMode: true }
  );

  return Response.json(extractJson(result.content));
}
