import { test, expect, type Page } from "@playwright/test";
import chapterData from "../lib/demo-chapters.json";
import {
  DEMO_QUESTIONS,
  layoutRadial,
  PROVIDERS,
  scoreQuiz,
  summarizeToolResult,
  TUTOR_SCENARIOS,
} from "../lib/demo-data";
import { wikipediaUrl } from "../lib/links";

// ---------- pure logic behind the demos ----------

test("quiz scoring counts only correct, answered questions", () => {
  const correct = DEMO_QUESTIONS.map((q) => q.correctIndex);
  expect(scoreQuiz(DEMO_QUESTIONS, correct)).toBe(DEMO_QUESTIONS.length);
  expect(scoreQuiz(DEMO_QUESTIONS, [null, null, null])).toBe(0);
  const wrongFirst = [...correct];
  wrongFirst[0] = (correct[0] + 1) % 4;
  expect(scoreQuiz(DEMO_QUESTIONS, wrongFirst)).toBe(DEMO_QUESTIONS.length - 1);
});

test("radial layout places every node on the ellipse, starting at the top", () => {
  const pts = layoutRadial(6, 320, 210, 240, 145);
  expect(pts).toHaveLength(6);
  expect(pts[0].x).toBeCloseTo(320, 5);
  expect(pts[0].y).toBeCloseTo(210 - 145, 5);
  for (const p of pts) {
    const k = ((p.x - 320) / 240) ** 2 + ((p.y - 210) / 145) ** 2;
    expect(k).toBeCloseTo(1, 5);
  }
});

test("tool summaries handle both success and error results", () => {
  expect(summarizeToolResult("calculator", { result: 45 })).toBe("45");
  expect(summarizeToolResult("calculator", { error: "invalid expression" })).toBe("invalid expression");
  expect(summarizeToolResult("search_knowledge_base", { results: [{}, {}] })).toBe("2 local resources");
  expect(summarizeToolResult("search_knowledge_base", { results: [{}] })).toBe("1 local resource");
});

test("chapters are in playback order and start inside the video", () => {
  const ats = chapterData.chapters.map((c) => c.at);
  expect(ats[0]).toBeGreaterThanOrEqual(0);
  expect([...ats].sort((a, b) => a - b)).toEqual(ats);
  expect(new Set(ats).size).toBe(ats.length);
});

// ---------- the page, as a visitor uses it ----------

async function gotoHome(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test("hero headline keeps its word spacing", async ({ page }) => {
  await gotoHome(page);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toContainText("A tutor that thinks out loud,");
  await expect(h1).toContainText("on your machine.");
});

test("nav links to the demo section and scrolls to it", async ({ page }) => {
  await page.goto("/tutor");
  await page.getByRole("link", { name: /Demo/ }).click();
  await expect(page).toHaveURL(/\/#video$/);
  await expect(page.locator("#video")).toBeInViewport({ ratio: 0.2 });
});

test("video loads, reports its length, and chapters seek to their marks", async ({ page }) => {
  await gotoHome(page);
  const video = page.locator("video");
  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.duration)).toBeGreaterThan(5);

  const target = chapterData.chapters[1];
  await page.getByRole("button", { name: new RegExp(target.label) }).click();
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 5_000 })
    .toBeGreaterThanOrEqual(target.at - 0.3);
  await expect(page.getByRole("button", { name: new RegExp(target.label) })).toHaveAttribute("aria-current", "true");
});

test("a missing video file shows the recovery message instead of a black box", async ({ page }) => {
  await page.route("**/demo/kelp-tour.webm", (route) => route.fulfill({ status: 404, body: "" }));
  await gotoHome(page);
  await expect(page.getByText("The demo video couldn’t load.")).toBeVisible({ timeout: 15_000 });
});

test("video pauses when it scrolls out of view, and resumes only on request", async ({ page }) => {
  await gotoHome(page);
  const video = page.locator("video");
  await video.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);

  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test("leaving the page mid-playback does not throw", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await gotoHome(page);
  await page.locator("video").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("link", { name: "Courses" }).click();
  await expect(page).toHaveURL(/\/courses$/);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test("tutor replay answers with the real tool result", async ({ page }) => {
  await gotoHome(page);
  const scenario = TUTOR_SCENARIOS[0];
  const section = page.locator("#tutor");
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByText("→ 45")).toBeVisible({ timeout: 20_000 });
  await expect(section.getByText("Worked in order")).toBeVisible({ timeout: 20_000 });
  await expect(section.locator(".rounded-tr-sm")).toHaveText(scenario.prompt);
});

test("switching scenarios mid-replay never leaves the old answer behind", async ({ page }) => {
  await gotoHome(page);
  const section = page.locator("#tutor");
  await section.scrollIntoViewIfNeeded();
  // switch while the calculator run is still mid-timeline
  await expect(section.getByText("→ 45")).toBeVisible({ timeout: 5_000 }).catch(() => {});
  await section.getByRole("button", { name: /Where can I get free tutoring/ }).click();
  await expect(section.getByText("UCSC Learning Support Services")).toBeVisible({ timeout: 20_000 });
  // give any stale calc timeline time to write over the new one (it must not)
  await page.waitForTimeout(4_000);
  await expect(section.getByText("Worked in order")).toHaveCount(0);
  await expect(section.getByText("→ 2 local resources")).toBeVisible();
});

test("replay restarts cleanly after a reload", async ({ page }) => {
  await gotoHome(page);
  const section = page.locator("#tutor");
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByText("Worked in order")).toBeVisible({ timeout: 20_000 });
  await page.reload();
  await page.locator("#tutor").scrollIntoViewIfNeeded();
  await expect(page.locator("#tutor").getByText("→ 45")).toHaveCount(0);
  await expect(page.locator("#tutor").getByText("→ 45")).toBeVisible({ timeout: 20_000 });
});

test("quiz: right and wrong answers are graded and the score adds up", async ({ page }) => {
  await gotoHome(page);
  const quiz = page.locator("#quiz");
  await quiz.scrollIntoViewIfNeeded();
  const q = DEMO_QUESTIONS;

  // question 1: wrong
  await quiz.getByRole("button", { name: q[0].choices[0] }).click();
  await expect(quiz.getByText("Not quite.")).toBeVisible();
  await expect(quiz.getByRole("button", { name: q[0].choices[1] })).toBeDisabled();
  await quiz.getByRole("button", { name: "Next" }).click();

  // question 2 and 3: right
  for (let i = 1; i < q.length; i++) {
    await quiz.getByRole("button", { name: q[i].choices[q[i].correctIndex] }).click();
    await expect(quiz.getByText("Correct.")).toBeVisible();
    await quiz.getByRole("button", { name: /Next|See my score/ }).click();
  }
  await expect(quiz.locator("p.text-7xl")).toContainText(`${q.length - 1} / ${q.length}`);

  // retake resets to question 1 with nothing picked
  await quiz.getByRole("button", { name: "Retake" }).click();
  await expect(quiz.getByText(`question 1 of ${q.length}`)).toBeVisible();
  await expect(quiz.getByRole("button", { name: q[0].choices[0] })).toBeEnabled();
});

test("concept map: hover then click keeps the node selected, and links are built from the name", async ({ page }) => {
  await gotoHome(page);
  const map = page.locator("#map");
  await map.scrollIntoViewIfNeeded();
  const node = map.getByRole("button", { name: "Chloroplast" });
  await node.hover();
  await node.click();
  await expect(map.getByRole("heading", { name: "Chloroplast" })).toBeVisible();
  await expect(map.getByRole("link", { name: /Wikipedia/ })).toHaveAttribute("href", wikipediaUrl("Chloroplast"));
});

test("concept map nodes work from the keyboard", async ({ page }) => {
  await gotoHome(page);
  const node = page.locator("#map").getByRole("button", { name: "Glucose" });
  await node.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#map").getByRole("heading", { name: "Glucose" })).toBeVisible();
});

test("architecture toggle swaps the provider copy and keeps the shared parts", async ({ page }) => {
  await gotoHome(page);
  const arch = page.locator("#architecture");
  await arch.scrollIntoViewIfNeeded();
  await arch.getByRole("tab", { name: /Hosted/ }).click();
  await expect(arch.getByRole("tab", { name: /Hosted/ })).toHaveAttribute("aria-selected", "true");
  await expect(arch.getByText(PROVIDERS.google.body)).toBeVisible();
  await expect(arch.getByText("Agent loop")).toBeVisible();
});

test("stats count up to the numbers the code defines", async ({ page }) => {
  await gotoHome(page);
  await page.getByText("agent tools, all called live").scrollIntoViewIfNeeded();
  await expect(page.getByText("vetted Santa Cruz support resources")).toBeVisible();
  // 3 tools, 5 resources, 6 lessons, 4 quiz sizes, 3 tracks
  await expect(page.locator("p.font-serif.text-gold").filter({ hasText: /^3$/ }).first()).toBeVisible();
  await expect(page.locator("p.font-serif.text-gold").filter({ hasText: /^5$/ })).toHaveCount(1, { timeout: 5_000 });
  await expect(page.locator("p.font-serif.text-gold").filter({ hasText: /^6$/ })).toHaveCount(1, { timeout: 5_000 });
});

test("nav marks the current route, and navigation keeps working both ways", async ({ page }) => {
  await page.goto("/pocket");
  await expect(page.getByRole("link", { name: "Pocket Tutor" })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Courses" }).click();
  await expect(page).toHaveURL(/\/courses$/);
  await page.getByRole("link", { name: "Kelp" }).first().click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("reduced motion: content is visible immediately, with no error", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await gotoHome(page);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("on your machine.");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
  await context.close();
});

test("phone width has no horizontal scroll", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await gotoHome(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await context.close();
});

test("existing app pages still render", async ({ page }) => {
  await page.goto("/courses");
  await expect(page.locator("main")).toBeVisible();
  await page.goto("/pocket");
  await expect(page.locator("main")).toBeVisible();
  await page.goto("/tutor");
  await expect(page.getByPlaceholder("Ask a question...")).toBeVisible();
});

// ---------- regressions from the write-up's open bugs ----------

test("pausing a video before playback starts keeps the player (no missing-file message)", async ({ page }) => {
  // Hold the file back so play() is still pending when the second click pauses it.
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/demo/kelp-tour.webm", async (route) => {
    await gate;
    await route.continue();
  });
  await gotoHome(page);
  await page.locator("video").scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Play"]') as HTMLButtonElement;
    btn.click();
    btn.click();
  });
  await page.waitForTimeout(300);
  release();
  await page.waitForTimeout(1_000);
  await expect(page.getByText("The demo video couldn’t load.")).toHaveCount(0);
  await expect(page.locator("video")).toBeVisible();
});

test("double-clicking Next in the landing quiz advances one question, not two", async ({ page }) => {
  await gotoHome(page);
  const quiz = page.locator("#quiz");
  await quiz.scrollIntoViewIfNeeded();
  const q = DEMO_QUESTIONS[0];
  await quiz.getByRole("button", { name: q.choices[q.correctIndex] }).click();
  await quiz.getByRole("button", { name: "Next" }).dblclick();
  await expect(quiz.getByText(`question 2 of ${DEMO_QUESTIONS.length}`)).toBeVisible();
  await page.waitForTimeout(800);
  await expect(quiz.getByText(`question 2 of ${DEMO_QUESTIONS.length}`)).toBeVisible();
  await expect(quiz.getByText(`question 3 of ${DEMO_QUESTIONS.length}`)).toHaveCount(0);
});

test("the course quiz modal opens inside the window, even from the bottom of a long page", async ({ page }) => {
  const course = {
    id: "long-course",
    title: "Biology",
    subject: "Science",
    grade_level: "College",
    description: "A course.",
    created_at: "2026-01-01",
    modules: Array.from({ length: 6 }, (_, m) => ({
      title: `Module ${m + 1}`,
      schedule: `Week ${m + 1}`,
      summary: "Summary",
      quiz_topic: `topic ${m + 1}`,
      lessons: Array.from({ length: 3 }, (_, l) => ({
        title: `Lesson ${l + 1}`,
        schedule: "Day",
        objective: "objective",
        content: "Some lesson text. ".repeat(40),
        youtube_query: "query",
      })),
    })),
  };
  await page.addInitScript((c) => localStorage.setItem("kelp:courses", JSON.stringify([c])), course);
  await page.goto(`/courses/${course.id}`);
  const takeQuiz = page.getByRole("button", { name: "Take quiz" });
  await takeQuiz.last().scrollIntoViewIfNeeded();
  await takeQuiz.last().click();

  const heading = page.getByRole("heading", { name: /Quiz —/ });
  await expect(heading).toBeVisible();
  const box = await heading.boundingBox();
  const vh = page.viewportSize()!.height;
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(vh);

  // the overlay covers the window, not the whole page
  const overlay = await page.locator(".fixed.inset-0").first().boundingBox();
  expect(overlay!.height).toBeCloseTo(vh, 0);
});
