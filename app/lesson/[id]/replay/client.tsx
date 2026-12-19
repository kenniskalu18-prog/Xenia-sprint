"use client";
import { PartQuiz } from "../../../(app)/atlas/quiz/quiz";
import { replayAwardAction } from "../../../(app)/actions";
import type { SecQ } from "@/components/Sections";

/** Replay of a finished lesson: Review (+5 XP) or Legendary (+40 XP, at most two mistakes). */
export function Replay({ id, mode, qs, title }: { id: string; mode: "review" | "legendary"; qs: SecQ[]; title: string }) {
  const leg = mode === "legendary";
  return <PartQuiz qs={qs} count={qs.length} title={leg ? `Legendary, ${title}` : `Review, ${title}`} timed={leg} limit={20} leave="/learn" saveKey={`replay:${mode}:${id}`}
    onDone={(good, total) => replayAwardAction(id, mode, good, total)}
    practiceNote={leg ? "Legendary: harder run, at most two mistakes. 40 XP the first time you pass." : "Review: 5 XP once a day when you get at least half right."} />;
}
