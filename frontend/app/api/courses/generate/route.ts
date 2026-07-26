import { chat } from "@/lib/gemma/client";
import { extractJson } from "@/lib/gemma/json";
import { COURSE_SYSTEM_PROMPT } from "@/lib/gemma/system-prompts";

export const maxDuration = 60;

interface CoursePlan {
  description: string;
  lessons: { title: string; objective: string; content: string }[];
}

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

  const plan = extractJson<CoursePlan>(result.content);

  return Response.json({
    course: { id: crypto.randomUUID(), title, subject, grade_level, description: plan.description || "" },
    lessons: (plan.lessons || []).map((l, i) => ({ order: i, title: l.title, objective: l.objective, content: l.content })),
  });
}
