"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Overall progress ring on the Library. A small note appears briefly when the page opens so people know to tap it. */
export function ProgressRing({ pct, done, total, code }: { pct: number; done: number; total: number; code?: string }) {
  const [hint, setHint] = useState(false);
  // The note is shown on the first visit and then only now and then (every fourth visit), so it never gets annoying.
  useEffect(() => {
    let n = 0; try { n = Number(localStorage.getItem("xs-prog-n") ?? "0") || 0; localStorage.setItem("xs-prog-n", String(n + 1)); } catch { /* ignore */ }
    if (n % 4 !== 0) return;
    const a = setTimeout(() => setHint(true), 400), b = setTimeout(() => setHint(false), 4200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  return (<span className="relative">
    <Link href={code ? `/library/progress?m=${encodeURIComponent(code)}` : "/library/progress"} className="lib-hring" style={{ ["--p" as string]: pct }} aria-label={`Your progress: ${done} of ${total} done, ${pct} percent. Open the full breakdown`} title="Your progress" onClick={() => setHint(false)}><span>{pct}%</span></Link>
    {hint && <span className="lib-hint" role="status">{done} of {total} done · tap for your progress</span>}
  </span>);
}
