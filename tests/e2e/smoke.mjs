// Browser smoke test. Usage: BASE_URL=... SMOKE_STUDENT=... SMOKE_ADMIN=... SMOKE_PASSWORD=... node tests/e2e/smoke.mjs
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? "playwright");
const base = process.env.BASE_URL ?? "http://localhost:3100";
const pw = process.env.SMOKE_PASSWORD;
const results = []; const errors = [];
const ok = (n, c, d = "") => { results.push(`${c ? "PASS" : "FAIL"} ${n}${d ? " - " + d : ""}`); };
const browser = await chromium.launch();

async function login(ctx, email) {
  const p = await ctx.newPage();
  p.on("console", (m) => { if (m.type() === "error") errors.push(`${email}: ${m.text()}`); });
  p.on("pageerror", (e) => errors.push(`${email}: ${e.message}`));
  await p.goto(base + "/login");
  await p.fill("#email", email); await p.fill("#password", pw);
  await p.click("button:has-text('Sign in')");
  return p;
}

// Student on a phone-sized screen
const land = await (await browser.newContext({ viewport: { width: 1100, height: 760 } })).newPage();
await land.goto(base + "/"); await land.waitForLoadState("networkidle"); await land.screenshot({ path: "shots/landing.png" });
ok("landing page shows mascot", await land.locator("img[alt*='Xenia Bee']").count() > 0);
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const s = await login(mobile, process.env.SMOKE_STUDENT);
await s.waitForURL(/onboarding/, { timeout: 20000 });
ok("login redirects new student to onboarding", true);
await s.fill("#code", "smoke-test"); await s.click("button:has-text('Join my class')");
await s.waitForSelector("#name", { timeout: 20000 });
ok("invite code joins cohort", true);
await s.fill("#name", "Demo Scholar");
await s.check("input[name=courses] >> nth=0"); await s.check("input[name=courses] >> nth=1");
await s.screenshot({ path: "shots/onboarding.png" });
await s.click("button:has-text('Start learning')");
await s.waitForURL(/\/home/, { timeout: 20000 });
ok("onboarding completes to Home", await s.locator("h1:has-text('Demo Scholar')").count() > 0);
await s.screenshot({ path: "shots/home-mobile.png" });
await s.goto(base + "/learn");
await s.click("a:has-text('Open') >> nth=0");
await s.waitForURL(/\/learn\//);
await s.screenshot({ path: "shots/path-mobile.png" });
await s.click("a[aria-label*='up next']");
await s.waitForURL(/\/lesson\//);
ok("lesson page loads with quiz", await s.locator("text=Practice quiz").count() > 0);
// answer the first option of every question (some will be wrong), submit
const groups = await s.locator("[role=group][aria-labelledby^=q-]").count();
for (let i = 0; i < groups; i++) await s.locator("[role=group][aria-labelledby^=q-]").nth(i).locator("input[type=radio]").first().check();
await s.click("button:has-text('Check answers')");
await s.waitForSelector("button:has-text('Try again')", { timeout: 20000 });
ok("quiz shows feedback and explanations", await s.locator("text=Correct.").count() + await s.locator("text=Not quite.").count() > 0);
await s.screenshot({ path: "shots/quiz-result-mobile.png", fullPage: true });
const xpText = await s.locator("[role=status]:has-text('correct')").first().innerText();
await s.reload();
await s.click("button:has-text('Check answers'), button:has-text('Try again')").catch(() => {});
await s.goto(base + "/profile");
const prof = await s.innerText("main");
ok("XP persisted after reload and shows in ledger", /lesson complete|quiz complete|correct answer/.test(prof), xpText.replace(/\n/g, " | "));
await s.goto(base + "/compete");
ok("leaderboard lists the student by display name only", (await s.innerText("main")).includes("Demo Scholar") && !(await s.innerText("main")).includes("@"));
await s.screenshot({ path: "shots/compete-mobile.png" });
await s.goto(base + "/achievements");
ok("badge unlocked (First Steps)", await s.locator("text=Earned").count() > 0);
await s.goto(base + "/admin");
ok("student is redirected away from /admin", new URL(s.url()).pathname === "/home");
// sign out then session is gone
await s.goto(base + "/profile"); await s.click("button:has-text('Sign out')"); await s.waitForURL(base + "/");
await s.goto(base + "/home"); ok("signed-out user is sent to login", new URL(s.url()).pathname === "/login");
const again = await login(mobile, process.env.SMOKE_STUDENT);
await again.waitForURL(/\/home/, { timeout: 20000 });
ok("progress persists after logout/login", (await again.innerText("main")).includes("Demo Scholar"));

// Admin on desktop
const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const a = await login(desk, process.env.SMOKE_ADMIN);
await a.waitForURL(/onboarding|home/, { timeout: 20000 });
await a.goto(base + "/admin");
ok("super admin can open admin console", await a.locator("text=Admin console").count() > 0);
await a.screenshot({ path: "shots/admin-desktop.png" });
for (const p of ["/admin/content", "/admin/review", "/admin/people", "/admin/settings", "/admin/audit", "/admin/awards", "/admin/announcements", "/admin/reports"]) {
  const r = await a.goto(base + p); ok(`admin page ${p} renders`, r.status() === 200 && await a.locator("h1").count() > 0);
}
await a.goto(base + "/admin/content"); await a.screenshot({ path: "shots/admin-content.png", fullPage: true });
await browser.close();
console.log(results.join("\n")); 
const bad = errors.filter((e) => !/favicon|Failed to load resource: the server responded with a status of 40[134]/.test(e));
console.log(`console errors: ${bad.length}`); bad.slice(0, 5).forEach((e) => console.log("  " + e));
process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
