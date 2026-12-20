"use client";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Swipe } from "@/components/Swipe";

/** Swipe left or right to move to the next or previous file in the same folder, as in Drive. */
export function SwipeDocs({ prev, next, children }: { prev: string | null; next: string | null; children: ReactNode }) {
  const r = useRouter();
  return (<Swipe nav canPrev={!!prev} canNext={!!next} onNext={() => next && r.replace(next)} onPrev={() => prev && r.replace(prev)}>{children}</Swipe>);
}
