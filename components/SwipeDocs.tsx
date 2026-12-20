"use client";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Swipe } from "@/components/Swipe";

const Peek = ({ title }: { title: string }) => (<div className="space-y-3 pt-1">
  <h1 className="text-2xl font-black leading-tight line-clamp-2 pl-[3.25rem] min-h-10">{title}</h1>
  <div className="rounded-2xl bg-line/60 grid place-items-center" style={{ height: "62dvh" }}><div className="w-3/4 space-y-2 text-center"><p className="font-black text-muted">Opening</p><div className="h-2.5 rounded-full bg-white overflow-hidden"><div className="h-full w-1/4 rounded-full" style={{ background: "#7c3aed" }} /></div></div></div></div>);

/** Swipe left or right to move to the next or previous file in the same folder. The neighbour is visible while dragging, and both are prefetched so it opens at once. */
export function SwipeDocs({ prev, next, prevTitle, nextTitle, children }: { prev: string | null; next: string | null; prevTitle?: string; nextTitle?: string; children: ReactNode }) {
  const r = useRouter();
  useEffect(() => { if (next) r.prefetch(next); if (prev) r.prefetch(prev); }, [r, next, prev]);
  return (<Swipe nav canPrev={!!prev} canNext={!!next} onNext={() => next && r.replace(next)} onPrev={() => prev && r.replace(prev)}
    peekNext={next ? <Peek title={nextTitle ?? ""} /> : null} peekPrev={prev ? <Peek title={prevTitle ?? ""} /> : null}>{children}</Swipe>);
}
