import { describe, expect, it } from "vitest";
import { clampPrize, localDay, rankRows, streaks, xpForQuiz } from "../lib/logic";

const rules = { correct_answer: 2, quiz_complete: 5, perfect_quiz: 10, lesson_complete: 10 };

describe("Africa/Lagos day boundaries", () => {
  it("23:30 UTC is already the next day in Lagos (UTC+1)", () => {
    expect(localDay(new Date("2026-03-10T23:30:00Z"))).toBe("2026-03-11");
    expect(localDay(new Date("2026-03-10T22:59:00Z"))).toBe("2026-03-10");
  });
});
describe("streaks", () => {
  it("counts consecutive days ending today or yesterday", () => {
    expect(streaks(["2026-03-08", "2026-03-09", "2026-03-10"], "2026-03-10")).toEqual({ current: 3, best: 3 });
    expect(streaks(["2026-03-08", "2026-03-09"], "2026-03-10")).toEqual({ current: 2, best: 2 });
  });
  it("resets after a missed day but keeps the best", () => {
    expect(streaks(["2026-03-01", "2026-03-02", "2026-03-03", "2026-03-08"], "2026-03-10")).toEqual({ current: 0, best: 3 });
  });
  it("ignores duplicates and handles empty input", () => {
    expect(streaks(["2026-03-10", "2026-03-10"], "2026-03-10").current).toBe(1);
    expect(streaks([], "2026-03-10")).toEqual({ current: 0, best: 0 });
  });
});
describe("leaderboard tie-break", () => {
  it("ranks by XP, then accuracy, then earliest", () => {
    const out = rankRows([
      { name: "c", xp: 50, accuracy: 80, reachedAt: 1 }, { name: "a", xp: 60, accuracy: 50, reachedAt: 9 },
      { name: "b", xp: 50, accuracy: 90, reachedAt: 5 }, { name: "d", xp: 50, accuracy: 80, reachedAt: 0 }]);
    expect(out.map((r) => r.name)).toEqual(["a", "b", "d", "c"]);
  });
});
describe("monthly prize cap", () => {
  it("never exceeds NGN 2,000 and rejects nonsense", () => {
    expect(clampPrize(5000)).toBe(2000); expect(clampPrize(1500)).toBe(1500);
    expect(clampPrize(-1)).toBe(0); expect(clampPrize(NaN)).toBe(0); expect(clampPrize(Infinity)).toBe(0);
  });
});
describe("XP rules (mirrors database logic)", () => {
  it("first perfect quiz of a new lesson = 31 XP", () => {
    expect(xpForQuiz({ rules, newCorrect: 3, total: 3, score: 3, isFirstAttempt: true, alreadyCompletedLesson: false, alreadyGotQuizBonus: false })).toBe(31);
  });
  it("a retry awards nothing", () => {
    expect(xpForQuiz({ rules, newCorrect: 0, total: 3, score: 3, isFirstAttempt: false, alreadyCompletedLesson: true, alreadyGotQuizBonus: true })).toBe(0);
  });
  it("no perfect bonus when not the first attempt", () => {
    expect(xpForQuiz({ rules, newCorrect: 1, total: 3, score: 3, isFirstAttempt: false, alreadyCompletedLesson: true, alreadyGotQuizBonus: true })).toBe(2);
  });
});
