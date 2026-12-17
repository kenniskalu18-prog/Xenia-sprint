"use client";
import { useRouter } from "next/navigation";
export function BackButton({ fallback = "/library" }: { fallback?: string }) {
  const r = useRouter();
  // Return to exactly where the learner came from: the browser's own back keeps scroll and open sections.
  function back() {
    try {
      const ref = document.referrer ? new URL(document.referrer) : null;
      if (ref && ref.origin === location.origin && decodeURIComponent(ref.pathname) + ref.search === decodeURI(fallback) && history.length > 1) {
        const from = location.href; history.back();
        setTimeout(() => { if (location.href === from) r.push(fallback); }, 600);
        return;
      }
    } catch { /* fall through */ }
    r.push(fallback);
  }
  return <button type="button" onClick={back} aria-label="Back" className="h-10 w-10 rounded-full border-2 border-line bg-white flex items-center justify-center shrink-0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg></button>;
}
