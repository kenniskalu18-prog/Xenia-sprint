// Pure helpers mirrored by (and unit-tested against) the database rules.
export const DEFAULT_TZ = "Africa/Lagos";

/** Calendar day (YYYY-MM-DD) of an instant in the cohort timezone. */
export function localDay(d: Date, tz = DEFAULT_TZ): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** Current/best streak from a set of qualifying local days; `today` is a local YYYY-MM-DD. */
export function streaks(days: string[], today: string) {
  const uniq = [...new Set(days)].sort();
  const toN = (s: string) => Math.floor(Date.parse(s + "T00:00:00Z") / 86400000);
  let best = 0, run = 0, prev = NaN, lastRun = 0, lastDay = NaN;
  for (const s of uniq) {
    const n = toN(s);
    run = n === prev + 1 ? run + 1 : 1;
    prev = n; best = Math.max(best, run); lastRun = run; lastDay = n;
  }
  const current = uniq.length && lastDay >= toN(today) - 1 ? lastRun : 0;
  return { current, best };
}

export type Row = { name: string; xp: number; accuracy: number; reachedAt: number };
/** Rank: XP desc, then quiz accuracy desc, then whoever reached their XP first. */
export function rankRows(rows: Row[]): Row[] {
  return [...rows].sort((a, b) => b.xp - a.xp || b.accuracy - a.accuracy || a.reachedAt - b.reachedAt);
}

/** Monthly prize can never exceed the cap. */
export function clampPrize(valueNgn: number, cap = 2000): number {
  if (!Number.isFinite(valueNgn) || valueNgn < 0) return 0;
  return Math.min(Math.floor(valueNgn), cap);
}

export function xpForQuiz(opts: { rules: { correct_answer: number; quiz_complete: number; perfect_quiz: number; lesson_complete: number };
  newCorrect: number; total: number; score: number; isFirstAttempt: boolean; alreadyCompletedLesson: boolean; alreadyGotQuizBonus: boolean }) {
  const r = opts.rules; let xp = opts.newCorrect * r.correct_answer;
  if (!opts.alreadyGotQuizBonus) xp += r.quiz_complete;
  if (opts.isFirstAttempt && opts.score === opts.total) xp += r.perfect_quiz;
  if (!opts.alreadyCompletedLesson) xp += r.lesson_complete;
  return xp;
}
