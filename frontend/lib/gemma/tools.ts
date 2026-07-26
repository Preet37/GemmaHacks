/**
 * Tools for the Autonomous Agent track. Every tool is self-contained (local data or pure
 * computation) — no third-party API keys required beyond Gemma 4 itself.
 */
import type { ToolSchema } from "./types";

export const SANTA_CRUZ_RESOURCES: Record<string, { name: string; summary: string; url: string }> = {
  "cabrillo tutoring": {
    name: "Cabrillo College Learning Support Services",
    summary: "Free peer tutoring in math, writing, and sciences for Cabrillo students, Aptos campus.",
    url: "https://www.cabrillo.edu/services/tutoring/",
  },
  "ucsc learning support": {
    name: "UCSC Learning Support Services (LSS)",
    summary: "Free drop-in and small-group tutoring for UCSC undergrads in STEM, writing, and languages.",
    url: "https://lss.ucsc.edu/",
  },
  "santa cruz public libraries": {
    name: "Santa Cruz Public Libraries — Homework Help",
    summary: "Free after-school homework help and Brainfuse online tutoring at branches county-wide.",
    url: "https://www.santacruzpl.org/",
  },
  "school to career": {
    name: "Santa Cruz County Office of Education — School to Career",
    summary: "Career pathway and internship programs connecting local students with Santa Cruz employers.",
    url: "https://www.santacruzcoe.org/",
  },
  "financial aid": {
    name: "Santa Cruz County College Access Support",
    summary: "FAFSA workshops and college-access counseling run through local high schools and Cabrillo.",
    url: "https://www.cabrillo.edu/services/financialaid/",
  },
};

function searchKnowledgeBase(query: string) {
  const q = query.toLowerCase();
  const words = q.split(/\s+/);
  let matches = Object.entries(SANTA_CRUZ_RESOURCES)
    .filter(([k]) => q.includes(k) || words.some((w) => k.includes(w)))
    .map(([, v]) => v);
  if (matches.length === 0) matches = Object.values(SANTA_CRUZ_RESOURCES).slice(0, 2);
  return { results: matches };
}

const SAFE_EXPRESSION = /^[\d+\-*/%().\s]+$/;

function calculator(expression: string) {
  if (!SAFE_EXPRESSION.test(expression)) return { error: "expression contains characters other than digits and + - * / % ( )" };
  try {
    const result = new Function(`"use strict"; return (${expression});`)();
    return typeof result === "number" && Number.isFinite(result) ? { result } : { error: "expression did not evaluate to a number" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "invalid expression" };
  }
}

export const PURE_HANDLERS: Record<string, (args: Record<string, unknown>) => unknown> = {
  search_knowledge_base: (args) => searchKnowledgeBase(args.query as string),
  calculator: (args) => calculator(args.expression as string),
};

export const TOOL_SCHEMAS: ToolSchema[] = [
  {
    name: "search_knowledge_base",
    description:
      "Search a curated list of real Santa Cruz County educational support resources (tutoring centers, " +
      "libraries, financial aid) to ground a recommendation in something real.",
    properties: { query: { type: "string", description: "What kind of help the student needs" } },
    required: ["query"],
  },
  {
    name: "calculator",
    description: "Evaluate an arithmetic expression precisely instead of guessing at the answer.",
    properties: { expression: { type: "string", description: "e.g. '12 * (3 + 4)'" } },
    required: ["expression"],
  },
  {
    name: "save_note",
    description: "Save a short study note for the student to revisit later in this conversation.",
    properties: {
      topic: { type: "string" },
      content: { type: "string", description: "The note content, 1-3 sentences" },
    },
    required: ["topic", "content"],
  },
];
