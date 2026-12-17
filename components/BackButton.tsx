"use client";
import { useRouter } from "next/navigation";
/** Goes straight to the page the learner came from (passed in as `fallback`). No history guessing, so it never waits and never lands on the sign-in page. */
export function BackButton({ fallback = "/library" }: { fallback?: string }) {
  const r = useRouter();
  return <button type="button" onClick={() => r.push(fallback)} onPointerEnter={() => r.prefetch(fallback)} onTouchStart={() => r.prefetch(fallback)} aria-label="Back" className="h-10 w-10 rounded-full border-2 border-line bg-white flex items-center justify-center shrink-0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg></button>;
}
