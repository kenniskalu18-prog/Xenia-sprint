"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { themeFor } from "@/lib/theme";
import { moduleCover, subjectCover } from "@/lib/moduleArt";
import { Ring } from "@/components/Ring";
import { Icon } from "@/components/Icons";
import { enrolAction } from "@/app/(app)/actions";

export type PMod = { id: string; code: string; title: string; summary: string; semester: number; n: number; d: number; locked: boolean; lockedBy: string };
export type PCourse = { id: string; slug: string; title: string; enrolled: boolean; total: number; done: number; mods: PMod[] };
const SEM = ["First", "Second", "Third"];

export function LearnPicker({ courses, initialSlug, initialSem }: { courses: PCourse[]; initialSlug: string; initialSem: number }) {
  const [slug, setSlug] = useState(initialSlug);
  const [sem, setSem] = useState(initialSem);
  const course = courses.find((c) => c.slug === slug) ?? courses[0];
  const n = courses.length;
  const idx = Math.max(0, courses.findIndex((c) => c.slug === slug));
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const go = (i: number) => setSlug(courses[((i % n) + n) % n].slug);
  /* Going Back can hand us the page as first rendered (props from the original load), so restore the real choice from the URL or cookie. */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const ck = (document.cookie.match(/(?:^|; )xs_learn=([^;]*)/)?.[1] ?? "").split(".");
    const wantSlug = q.get("c") ?? ck[0];
    const wantSem = Number(q.get("s") ?? ck[1]);
    if (wantSlug && wantSlug !== slug && courses.some((c) => c.slug === wantSlug)) setSlug(wantSlug);
    if ([1, 2, 3].includes(wantSem) && wantSem !== sem) setSem(wantSem);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    history.replaceState(history.state, "", `/learn?c=${slug}&s=${sem}`);
    document.cookie = `xs_learn=${slug}.${sem}; path=/; max-age=31536000; samesite=lax`;
  }, [slug, sem]);
  const off = (i: number) => { let d = i - idx; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; };

  const mods = course.mods.filter((m) => m.semester === sem);
  return (
    <div className="themed space-y-5" style={themeFor(course.slug)}>
      <div className="orbit-wrap">
        <div className="orbit" role="listbox" aria-label="Subjects" tabIndex={0}
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(idx + 1); if (e.key === "ArrowLeft") go(idx - 1); }}
          onPointerDown={(e) => { drag.current = { x: e.clientX, moved: false }; }}
          onPointerUp={(e) => { const d = drag.current; drag.current = null; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 36) go(dx < 0 ? idx + 1 : idx - 1); }}>
          {courses.map((c, i) => { const o = off(i), a = Math.abs(o); return (
            <button key={c.id} type="button" role="option" aria-selected={o === 0} tabIndex={-1} className={`oc ${o === 0 ? "is-on" : ""}`} style={{ ...themeFor(c.slug),
              transform: `translateX(calc(-50% + ${o * 118}px)) translateZ(${-a * 90}px) rotateY(${-o * 32}deg) scale(${1 - a * 0.14})`, opacity: a > 1.5 ? 0 : 1 - a * 0.28, zIndex: 10 - Math.round(a * 3), pointerEvents: a > 1.5 ? "none" : "auto" }}
              onClick={() => { if (o !== 0) go(i); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="wc-img" src={subjectCover(c.slug)} alt="" draggable={false} />
              <span className="oc-shade" aria-hidden />
              <span className="oc-text"><span className="block text-[10.5px] font-black uppercase tracking-widest opacity-90">{c.done}/{c.total} lessons</span><span className="block text-xl font-black leading-tight">{c.title}</span></span>
            </button>); })}
        </div>
        <div className="wheel-dots" aria-hidden>{courses.map((c) => <i key={c.id} className={c.slug === slug ? "on" : ""} />)}</div>
        <Link href="/subjects" className="orbit-add">+ Add or change subjects</Link>
      </div>

      {!course.enrolled && (
        <div className="card flex items-center justify-between gap-3"><span className="font-bold">You are not enrolled in {course.title}.</span>
          <form action={enrolAction}><input type="hidden" name="course" value={course.id} /><input type="hidden" name="op" value="join" /><button className="btn btn-gold !min-h-10">Enrol</button></form></div>)}

      <div className="seg" role="tablist" aria-label="Semester">
        {[1, 2, 3].map((n) => <button key={n} type="button" role="tab" aria-selected={sem === n} className={sem === n ? "on" : ""} onClick={() => setSem(n)}>{SEM[n - 1]}<span className="hidden sm:inline"> semester</span></button>)}
      </div>

      {mods.length === 0 ? <div className="card text-center font-bold py-8">{SEM[sem - 1]} semester modules are coming soon.</div> : (
        <div className="snap-row mrow" role="region" aria-label="Modules" tabIndex={0} key={`${slug}-${sem}`}>
          {mods.map((m, i) => {
            const soon = m.n === 0;
            const inner = (<>
              <span className={`mc-art v${i % 4}`}>
                <img className="mc-img" src={moduleCover(m.code, course.slug)} alt="" loading="lazy" draggable={false} /><span className="mc-shade" aria-hidden />
                <span className="mod-chip absolute left-3 top-3">{m.code || "Module"}</span>
                {m.locked ? <span className="mc-lock"><Icon name="lock" size={22} /></span> : !soon && <span className="mc-ring"><Ring value={m.d} max={m.n} size={44} stroke={5} /></span>}
              </span>
              <span className="mc-body">
                <span className="mc-num" aria-hidden>{i + 1}</span>
                <span className="block text-[17px] font-black leading-tight">{m.title}</span>
                {m.summary && <span className="mt-1 block text-[12.5px] font-semibold text-muted line-clamp-2">{m.summary}</span>}
                <span className="mc-foot">
                  <span className="text-[11px] font-black uppercase tracking-wide text-muted">{m.locked ? `Finish ${m.lockedBy} first` : soon ? "Coming soon" : `${m.d}/${m.n} lessons`}</span>
                  {!m.locked && !soon && <span className="mc-go">{m.d === 0 ? "Start" : m.d === m.n ? "Review" : "Continue"} →</span>}
                </span>
              </span></>);
            return m.locked || soon ? <div key={m.id} className="mcard is-locked" aria-disabled>{inner}</div>
              : <Link key={m.id} prefetch href={`/learn?c=${slug}&m=${m.id}`} className="mcard">{inner}</Link>;
          })}
        </div>)}
    </div>
  );
}
