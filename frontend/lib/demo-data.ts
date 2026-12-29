/**
 * Content and pure logic behind the landing-page demos. Nothing in here calls the network.
 *
 * The tutor replay runs the real agent tool handlers (PURE_HANDLERS) so tool results shown on the
 * page are what the app actually computes; only the model's prose is recorded/scripted.
 */
import { PURE_HANDLERS, SANTA_CRUZ_RESOURCES, TOOL_SCHEMAS } from "@/lib/gemma/tools";
import { wikipediaUrl, youtubeSearchUrl } from "@/lib/links";

// ---------- Tutor replay ----------

export type ReplayStep =
  | { kind: "thinking"; text: string; ms: number }
  | { kind: "tool"; name: string; args: Record<string, unknown>; ms: number }
  | { kind: "answer"; text: string };

export interface TutorScenario {
  id: string;
  prompt: string;
  steps: ReplayStep[];
}

export const TUTOR_SCENARIOS: TutorScenario[] = [
  {
    id: "calc",
    prompt: "What's (48 + 12) × 3 ÷ 4?",
    steps: [
      {
        kind: "thinking",
        text: "The student wants an exact value. Multi-step arithmetic is what the calculator is for, so I'll evaluate it rather than estimate.",
        ms: 900,
      },
      { kind: "tool", name: "calculator", args: { expression: "(48 + 12) * 3 / 4" }, ms: 700 },
      {
        kind: "answer",
        text: "**(48 + 12) × 3 ÷ 4 = 45.**\n\nWorked in order: 48 + 12 = 60, then 60 × 3 = 180, then 180 ÷ 4 = 45. Want a quick quiz on order of operations?",
      },
    ],
  },
  {
    id: "tutoring",
    prompt: "Where can I get free tutoring near UCSC?",
    steps: [
      {
        kind: "thinking",
        text: "Location-specific help. I should check the local directory instead of answering from memory, so the resources are real.",
        ms: 900,
      },
      { kind: "tool", name: "search_knowledge_base", args: { query: "ucsc tutoring" }, ms: 800 },
      {
        kind: "answer",
        text: "Two free options, both verified in the local directory:\n\n- **UCSC Learning Support Services**: drop-in and small-group tutoring for undergrads in STEM, writing, and languages.\n- **Cabrillo College Learning Support Services**: free peer tutoring in math, writing, and sciences.\n\nCheck each site for current hours before you go.",
      },
    ],
  },
];

/** Runs a scripted tool through the same pure handler the agent uses. */
export function runReplayTool(name: string, args: Record<string, unknown>): unknown {
  const handler = PURE_HANDLERS[name];
  return handler ? handler(args) : { error: `no pure handler for ${name}` };
}

/** One-line human summary of a tool result, for the compact badge. */
export function summarizeToolResult(name: string, result: unknown): string {
  const r = result as Record<string, unknown>;
  if (name === "calculator") {
    return "error" in r ? String(r.error) : String(r.result);
  }
  if (name === "search_knowledge_base") {
    const count = Array.isArray(r.results) ? r.results.length : 0;
    return `${count} local ${count === 1 ? "resource" : "resources"}`;
  }
  return "done";
}

// ---------- Quiz playground ----------

export interface DemoQuestion {
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    question: "Which organelle carries out photosynthesis?",
    choices: ["Mitochondrion", "Chloroplast", "Nucleus", "Ribosome"],
    correctIndex: 1,
    explanation: "Chloroplasts hold chlorophyll, which captures light energy and turns it into sugar.",
  },
  {
    question: "What is 3/4 written as a percentage?",
    choices: ["25%", "34%", "75%", "80%"],
    correctIndex: 2,
    explanation: "3 ÷ 4 = 0.75, and multiplying by 100 gives 75%.",
  },
  {
    question: "In a tool-calling agent, what happens after a tool returns a result?",
    choices: [
      "The loop ends immediately",
      "The model reasons over the result before it answers",
      "The result is thrown away",
      "The same tool is called again, forever",
    ],
    correctIndex: 1,
    explanation: "Kelp feeds the tool result back to Gemma 4, which then reasons over it into a final answer.",
  },
];

/** Score a set of picks: picks[i] is the chosen index for question i, or null if unanswered. */
export function scoreQuiz(questions: DemoQuestion[], picks: (number | null)[]): number {
  return questions.reduce((n, q, i) => (picks[i] === q.correctIndex ? n + 1 : n), 0);
}

// ---------- Concept map ----------

export interface MapNode {
  id: string;
  label: string;
  summary: string;
  relation: string;
}

export const CONCEPT_CENTER = "Photosynthesis";

export const CONCEPT_NODES: MapNode[] = [
  { id: "chloroplast", label: "Chloroplast", summary: "The organelle where photosynthesis happens.", relation: "happens in" },
  { id: "chlorophyll", label: "Chlorophyll", summary: "The pigment that absorbs light, mostly red and blue.", relation: "absorbs with" },
  { id: "light", label: "Light energy", summary: "The input that drives the light-dependent reactions.", relation: "powered by" },
  { id: "co2", label: "Carbon dioxide", summary: "Taken in from the air through the leaf's pores.", relation: "consumes" },
  { id: "glucose", label: "Glucose", summary: "The sugar the plant builds and stores as fuel.", relation: "produces" },
  { id: "oxygen", label: "Oxygen", summary: "The by-product released back into the air.", relation: "releases" },
];

export interface Point {
  x: number;
  y: number;
}

/** Evenly spaced points on an ellipse, starting at the top and going clockwise. */
export function layoutRadial(count: number, cx: number, cy: number, rx: number, ry: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) };
  });
}

export function conceptLinks(label: string) {
  return { wikipedia: wikipediaUrl(label), youtube: youtubeSearchUrl(`${label} explained`) };
}

// ---------- Numbers (derived from the code, not typed in by hand) ----------

/** The agent's tools, as declared in the schema list (lib/gemma/tools.ts). */
export const AGENT_TOOL_NAMES = TOOL_SCHEMAS.map((t) => t.name);

export const PROJECT_STATS = [
  { value: 3, label: "Gemma 4 tracks in one app" },
  { value: AGENT_TOOL_NAMES.length, label: "agent tools, all called live" },
  { value: Object.keys(SANTA_CRUZ_RESOURCES).length, label: "vetted Santa Cruz support resources" },
  { value: 4, label: "quiz sizes, from 3 to 12 questions" },
  { value: 6, label: "lessons across a generated course" },
];

// ---------- Architecture ----------

export type ProviderId = "ollama" | "google";

export const PROVIDERS: Record<ProviderId, { name: string; where: string; body: string }> = {
  ollama: {
    name: "Local · Ollama",
    where: "Gemma 4 on your machine",
    body: "Runs a local Ollama install. This is the path with genuine native audio: raw recorded audio goes to Gemma 4 and comes back transcribed and answered in one pass. Fully offline, no API key.",
  },
  google: {
    name: "Hosted · Google AI Studio",
    where: "gemma-4-31b-it, hosted",
    body: "Calls Gemma 4 hosted on Google AI Studio. This powers the deployed demo, so nothing needs to be installed. Voice falls back to browser speech recognition, because the hosted endpoint doesn't expose audio yet.",
  },
};

// ---------- Video chapters ----------

export interface Chapter {
  label: string;
  /** seconds from the start of the video */
  at: number;
}
