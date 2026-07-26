// Same-origin by default — these hit this app's own Next.js API routes (app/api/**).
// Only set NEXT_PUBLIC_API_URL if you're pointing at a separately-hosted backend.
export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

export type AgentEvent =
  | { type: "thinking"; content: string }
  | { type: "tool_call"; name: string; arguments: Record<string, unknown> }
  | { type: "tool_result"; name: string; result: unknown }
  | { type: "text"; content: string }
  | { type: "done" }
  | { type: "error"; message: string };

export interface HistoryMessage {
  role: "user" | "assistant";
  content: string;
}

async function* parseSSE(res: Response): AsyncGenerator<AgentEvent> {
  const reader = res.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";
    for (const frame of frames) {
      const line = frame.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;
      yield JSON.parse(line.slice(6)) as AgentEvent;
    }
  }
}

export async function* sendMessageStream(history: HistoryMessage[]): AsyncGenerator<AgentEvent> {
  const res = await fetch(`${API_BASE}/api/tutor/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
  });
  yield* parseSSE(res);
}

export async function* sendVoiceStream(history: HistoryMessage[], audioBlob: Blob): AsyncGenerator<AgentEvent> {
  const form = new FormData();
  form.append("audio", audioBlob, "voice.webm");
  form.append("history", JSON.stringify(history));
  const res = await fetch(`${API_BASE}/api/tutor/voice`, { method: "POST", body: form });
  yield* parseSSE(res);
}

export interface QuizQuestion {
  question: string;
  choices: string[];
  correct_index: number;
  explanation: string;
}

export interface ConceptNode {
  id: string;
  label: string;
  summary: string;
}

export interface ConceptEdge {
  source: string;
  target: string;
  relation: string;
}

export interface StudyStep {
  title: string;
  description: string;
}

export async function generateQuiz(topic: string, context: string): Promise<{ questions: QuizQuestion[] }> {
  const res = await fetch(`${API_BASE}/api/tutor/quiz`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, context }),
  });
  if (!res.ok) throw new Error("quiz generation failed");
  return res.json();
}

export async function generateConceptMap(
  topic: string,
  context: string
): Promise<{ center: string; nodes: ConceptNode[]; edges: ConceptEdge[] }> {
  const res = await fetch(`${API_BASE}/api/tutor/concept-map`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, context }),
  });
  if (!res.ok) throw new Error("concept map generation failed");
  return res.json();
}

export async function generateStudyPlan(topic: string, context: string): Promise<{ steps: StudyStep[] }> {
  const res = await fetch(`${API_BASE}/api/tutor/study-plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, context }),
  });
  if (!res.ok) throw new Error("study plan generation failed");
  return res.json();
}

export interface Course {
  id: string;
  title: string;
  subject: string;
  grade_level: string;
  description: string;
  created_at: string;
}

export interface Lesson {
  order: number;
  title: string;
  objective: string;
  content: string;
}

const COURSES_KEY = "kelp:courses";
export type CourseRecord = { course: Course; lessons: Lesson[] };

let coursesCache: CourseRecord[] | null = null;

function readCourses(): CourseRecord[] {
  if (typeof window === "undefined") return [];
  if (coursesCache === null) {
    const parsed: CourseRecord[] = JSON.parse(localStorage.getItem(COURSES_KEY) || "[]");
    coursesCache = parsed;
  }
  return coursesCache;
}

// No native change event for same-tab localStorage writes — snapshot is refreshed by writers
// (generateCourse) rather than pushed, so a no-op subscribe is correct here.
export function subscribeCourses(): () => void {
  return () => {};
}

export function listCourses(): CourseRecord[] {
  return readCourses();
}

export function getCourse(id: string): CourseRecord | undefined {
  return readCourses().find((c) => c.course.id === id);
}

export async function generateCourse(input: {
  title: string;
  subject: string;
  grade_level: string;
}): Promise<CourseRecord> {
  const res = await fetch(`${API_BASE}/api/courses/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("course generation failed");
  const data = (await res.json()) as { course: Omit<Course, "created_at">; lessons: Lesson[] };
  const record = { course: { ...data.course, created_at: new Date().toISOString() }, lessons: data.lessons };

  coursesCache = [record, ...readCourses()];
  localStorage.setItem(COURSES_KEY, JSON.stringify(coursesCache));

  return record;
}
