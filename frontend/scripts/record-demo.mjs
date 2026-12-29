// Records the walkthrough video used on the landing page (public/demo/kelp-tour.webm) and writes
// the chapter timestamps (lib/demo-chapters.json) from the moments it actually reached.
//
// Run it against a dev server whose backend is the canned demo server:
//   node scripts/demo-server.mjs 4555
//   NEXT_PUBLIC_API_URL=http://127.0.0.1:4555 npx next dev -p 3100
//   node scripts/record-demo.mjs            (BASE defaults to http://localhost:3100)
import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
const { chromium } = require("@playwright/test");

const BASE = process.env.BASE ?? "http://localhost:3100";
const PROMPT = "What's (48 + 12) × 3 ÷ 4?";
const outDir = join(root, "public", "demo");
const chaptersPath = join(root, "lib", "demo-chapters.json");
mkdirSync(outDir, { recursive: true });
const rawDir = mkdtempSync(join(tmpdir(), "kelp-rec-"));

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: { dir: rawDir, size: { width: 1280, height: 720 } },
  reducedMotion: "no-preference",
});
const page = await context.newPage();
const t0 = Date.now();
const mark = () => Math.max(0, (Date.now() - t0) / 1000);
const marks = {};

await page.goto(`${BASE}/tutor`, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
marks.ask = mark();
const box = page.locator("textarea");
await box.click();
await box.pressSequentially(PROMPT, { delay: 70 });
await page.waitForTimeout(450);
await page.keyboard.press("Enter");

await page.getByText("calculator", { exact: true }).first().waitFor({ timeout: 20000 });
marks.tools = mark();
await page.getByText("Worked in order").waitFor({ timeout: 20000 });
await page.waitForTimeout(400);
await page.screenshot({ path: join(outDir, "kelp-tour-poster.jpg"), type: "jpeg", quality: 88 });
await page.waitForTimeout(1800);

marks.quiz = mark();
await page.getByRole("button", { name: "Quiz me" }).first().click();
await page.getByRole("button", { name: "Generate quiz" }).click();
await page.getByText("Which", { exact: false }).first().waitFor({ timeout: 20000 });
await page.waitForTimeout(1600);
await page.getByRole("button", { name: /Multiply 12 by 3/ }).first().click();
await page.waitForTimeout(2600);

await context.close();
await browser.close();

const recorded = readdirSync(rawDir).find((f) => f.endsWith(".webm"));
if (!recorded) throw new Error("Playwright produced no video");
renameSync(join(rawDir, recorded), join(outDir, "kelp-tour.webm"));

const chapters = {
  chapters: [
    { label: "Ask a question", at: round(marks.ask) },
    { label: "Tools called live", at: round(marks.tools) },
    { label: "Quiz from the answer", at: round(marks.quiz) },
  ],
};
writeFileSync(chaptersPath, JSON.stringify(chapters, null, 2) + "\n");
console.log("wrote public/demo/kelp-tour.webm and lib/demo-chapters.json", JSON.stringify(chapters));

function round(s) {
  return Math.round(s * 10) / 10;
}
