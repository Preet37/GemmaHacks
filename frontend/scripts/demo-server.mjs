// Canned backend for recording the demo video. It speaks the same SSE and JSON contract as the
// Next.js API routes, with realistic pauses, so the real UI can be filmed without a model key.
// Usage: node scripts/demo-server.mjs [port]   (default 4555)
import { createServer } from "node:http";

const PORT = Number(process.argv[2] ?? 4555);

// Mirrors lib/gemma/tools.ts results for the two demo questions.
const CALC_RESULT = { result: 45 };
const CALC_ANSWER =
  "**(48 + 12) × 3 ÷ 4 = 45.**\n\nWorked in order: 48 + 12 = 60, then 60 × 3 = 180, then 180 ÷ 4 = 45. Want a quick quiz on order of operations?";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

function sse(res, event) {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

const QUIZ = {
  questions: [
    {
      question: "What does the order of operations tell you to do first in 48 + 12 × 3?",
      choices: ["Add 48 and 12", "Multiply 12 by 3", "Divide by 4", "Subtract 3"],
      correct_index: 1,
      explanation: "Multiplication binds tighter than addition, so 12 × 3 = 36 comes first.",
    },
    {
      question: "What is 180 ÷ 4?",
      choices: ["40", "45", "50", "36"],
      correct_index: 1,
      explanation: "180 ÷ 4 = 45.",
    },
    {
      question: "Which symbol is the same as ÷?",
      choices: ["×", "/", "%", "^"],
      correct_index: 1,
      explanation: "In a text expression, / means divide, as in (48 + 12) * 3 / 4.",
    },
  ],
};

const CONCEPT_MAP = {
  center: "Order of operations",
  nodes: [
    { id: "parens", label: "Parentheses", summary: "Evaluated first, from the inside out." },
    { id: "mult", label: "Multiplication", summary: "Done before addition and subtraction." },
    { id: "div", label: "Division", summary: "Same precedence as multiplication, left to right." },
    { id: "add", label: "Addition", summary: "Done last, after the products and quotients." },
  ],
  edges: [
    { source: "parens", target: "mult", relation: "groups" },
    { source: "mult", target: "div", relation: "same level as" },
    { source: "div", target: "add", relation: "comes before" },
  ],
};

const server = createServer(async (req, res) => {
  cors(res);
  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }
  const url = req.url ?? "";
  try {
    if (req.method === "POST" && url === "/api/tutor/chat") {
      const { messages = [] } = await readBody(req);
      const last = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
      if (/\d/.test(last)) {
        sse(res, { type: "thinking", content: "The student wants an exact value. Multi-step arithmetic is what the calculator is for, so I'll evaluate it rather than estimate." });
        await sleep(1100);
        sse(res, { type: "tool_call", name: "calculator", arguments: { expression: "(48 + 12) * 3 / 4" } });
        await sleep(1000);
        sse(res, { type: "tool_result", name: "calculator", result: CALC_RESULT });
        await sleep(800);
        sse(res, { type: "text", content: CALC_ANSWER });
      } else {
        sse(res, { type: "text", content: "Ask me a maths question and I'll work it through with you." });
      }
      sse(res, { type: "done" });
      res.end();
      return;
    }
    if (req.method === "POST" && url === "/api/tutor/quiz") {
      await readBody(req);
      await sleep(1600);
      res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(QUIZ));
      return;
    }
    if (req.method === "POST" && url === "/api/tutor/concept-map") {
      await readBody(req);
      await sleep(1300);
      res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(CONCEPT_MAP));
      return;
    }
    res.writeHead(404).end(JSON.stringify({ error: "not mocked" }));
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
});

server.listen(PORT, "127.0.0.1", () => console.log(`demo backend on http://127.0.0.1:${PORT}`));
