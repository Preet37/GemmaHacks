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

async function* parseSSE<T>(res: Response): AsyncGenerator<T> {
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
      yield JSON.parse(line.slice(6)) as T;
    }
  }
}

export async function* sendMessageStream(history: HistoryMessage[]): AsyncGenerator<AgentEvent> {
  const res = await fetch(`${API_BASE}/api/tutor/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
  });
  yield* parseSSE<AgentEvent>(res);
}

export async function* sendVoiceStream(history: HistoryMessage[], audioBlob: Blob): AsyncGenerator<AgentEvent> {
  const form = new FormData();
  form.append("audio", audioBlob, "voice.webm");
  form.append("history", JSON.stringify(history));
  const res = await fetch(`${API_BASE}/api/tutor/voice`, { method: "POST", body: form });
  yield* parseSSE<AgentEvent>(res);
}

// --- Structured (JSON-mode) generation: quiz, concept map, study plan, course ---
// Gemma 4's thinking models genuinely take 20-50s for these. A long-lived streamed connection
// through Next's dev/serverless layer proved unreliable (drops mid-generation), so these are
// plain request/response — the loading UI covers the wait with an elapsed timer instead.

async function postStructured<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`request failed: ${res.status}`);
  return res.json();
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
  estimated_time: string;
  search_query: string;
}

export function generateQuiz(topic: string, context: string, count: number) {
  return postStructured<{ questions: QuizQuestion[] }>("/api/tutor/quiz", { topic, context, count });
}

export function generateConceptMap(topic: string, context: string) {
  return postStructured<{ center: string; nodes: ConceptNode[]; edges: ConceptEdge[] }>("/api/tutor/concept-map", { topic, context });
}

export function generateStudyPlan(topic: string, context: string) {
  return postStructured<{ steps: StudyStep[] }>("/api/tutor/study-plan", { topic, context });
}

export interface Lesson {
  title: string;
  schedule: string;
  objective: string;
  content: string;
  youtube_query: string;
}

export interface Module {
  title: string;
  schedule: string;
  summary: string;
  quiz_topic: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  subject: string;
  grade_level: string;
  description: string;
  created_at: string;
  modules: Module[];
}

export function generateCourse(input: { title: string; subject: string; grade_level: string }) {
  return postStructured<{ description: string; modules: Module[] }>("/api/courses/generate", input);
}

const COURSES_KEY = "kelp:courses";

let coursesCache: Course[] | null = null;

function readCourses(): Course[] {
  if (typeof window === "undefined") return [];
  if (coursesCache === null) {
    let parsed: unknown[];
    try {
      parsed = JSON.parse(localStorage.getItem(COURSES_KEY) || "[]");
    } catch {
      parsed = [];
    }
    // Drop anything saved under an older schema (e.g. pre-modules flat lesson list) instead of
    // crashing the page when it doesn't match the current Course shape.
    const valid = parsed.filter((c): c is Course => !!c && Array.isArray((c as Course).modules));
    if (valid.length !== parsed.length) localStorage.setItem(COURSES_KEY, JSON.stringify(valid));
    coursesCache = valid;
  }
  return coursesCache;
}

// No native change event for same-tab localStorage writes — snapshot is refreshed by writers
// (saveCourse) rather than pushed, so a no-op subscribe is correct here.
export function subscribeCourses(): () => void {
  return () => {};
}

export function listCourses(): Course[] {
  return readCourses();
}

export function getCourse(id: string): Course | undefined {
  return readCourses().find((c) => c.id === id);
}

export function saveCourse(course: Course): void {
  coursesCache = [course, ...readCourses().filter((c) => c.id !== course.id)];
  localStorage.setItem(COURSES_KEY, JSON.stringify(coursesCache));
}
