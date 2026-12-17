"use client";
import { useRouter } from "next/navigation";
export function BackButton({ fallback = "/library" }: { fallback?: string }) {
  const r = useRouter();
  function back() {
    const from = location.pathname + location.search;
    if (history.length > 1) {
      history.back();
      // If the browser did not move (some in-app browsers), go to the list directly.
      setTimeout(() => { if (location.pathname + location.search === from) r.push(fallback); }, 450);
    } else r.push(fallback);
  }
  return <button type="button" onClick={back} aria-label="Back" className="h-10 w-10 rounded-full border-2 border-line bg-white flex items-center justify-center shrink-0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg></button>;
}
