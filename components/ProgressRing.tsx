"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Overall progress ring on the Library. A small note appears briefly when the page opens so people know to tap it. */
export function ProgressRing({ pct, done, total }: { pct: number; done: number; total: number }) {
  const [hint, setHint] = useState(false);
  // Shown every time the Library opens, then it slides away.
  useEffect(() => {
    const a = setTimeout(() => setHint(true), 400), b = setTimeout(() => setHint(false), 4200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  return (<span className="relative">
    <Link href="/library/progress" className="lib-hring" style={{ ["--p" as string]: pct }} aria-label={`Your progress: ${done} of ${total} done, ${pct} percent. Open the full breakdown`} title="Your progress" onClick={() => setHint(false)}><span>{pct}%</span></Link>
    {hint && <span className="lib-hint" role="status">{done} of {total} done · tap for your progress</span>}
  </span>);
}
