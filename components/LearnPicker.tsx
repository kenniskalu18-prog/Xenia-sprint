"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { themeFor } from "@/lib/theme";
import { moduleEmoji } from "@/lib/moduleArt";
import { Ring } from "@/components/Ring";
import { Icon } from "@/components/Icons";
import { enrolAction } from "@/app/(app)/actions";

export type PMod = { id: string; code: string; title: string; summary: string; semester: number; n: number; d: number; locked: boolean; lockedBy: string };
export type PCourse = { id: string; slug: string; title: string; emoji: string; enrolled: boolean; total: number; done: number; mods: PMod[] };
const SEM = ["First", "Second", "Third"];

export function LearnPicker({ courses, initialSlug, initialSem }: { courses: PCourse[]; initialSlug: string; initialSem: number }) {
  const [slug, setSlug] = useState(initialSlug);
  const [sem, setSem] = useState(initialSem);
  const course = courses.find((c) => c.slug === slug) ?? courses[0];
  const wheel = useRef<HTMLDivElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fromScroll = useRef(false);

  // Coverflow: scale / rotate / fade each card by its distance from the centre.
  const paint = useCallback(() => {
    const el = wheel.current; if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    el.querySelectorAll<HTMLElement>(".wc").forEach((c) => {
      const d = (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth, a = Math.min(Math.abs(d), 2);
      c.style.transform = `translateY(${a * a * 7}px) translateZ(${-a * 70}px) rotateY(${-Math.max(-1.6, Math.min(1.6, d)) * 34}deg) scale(${1 - a * 0.13})`;
      c.style.opacity = String(Math.max(0.45, 1 - a * 0.25));
      c.style.zIndex = String(10 - Math.round(a * 4));
    });
  }, []);
  const centre = useCallback((i: number, smooth = true) => {
    const el = wheel.current, c = el?.querySelectorAll<HTMLElement>(".wc")[i]; if (!el || !c) return;
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: smooth ? "smooth" : "instant" });
  }, []);
  useEffect(() => { centre(Math.max(0, courses.findIndex((c) => c.slug === initialSlug)), false); paint(); }, [centre, paint, courses, initialSlug]);
  const onScroll = () => {
    requestAnimationFrame(paint); fromScroll.current = true;
    clearTimeout(settle.current);
    settle.current = setTimeout(() => { // pick whichever card ended up in the middle
      const el = wheel.current; if (!el) return;
      const mid = el.scrollLeft + el.clientWidth / 2; let best = 0, bd = 1e9;
      el.querySelectorAll<HTMLElement>(".wc").forEach((c, i) => { const dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (dd < bd) { bd = dd; best = i; } });
      setSlug(courses[best].slug);
    }, 110);
  };
  useEffect(() => { history.replaceState(null, "", `/learn?c=${slug}&s=${sem}`); }, [slug, sem]);
  const pick = (i: number) => { setSlug(courses[i].slug); centre(i); };

  const mods = course.mods.filter((m) => m.semester === sem);
  return (
    <div className="themed space-y-5" style={themeFor(course.slug)}>
      <div className="wheel-wrap">
        <div className="wheel" ref={wheel} onScroll={onScroll} role="listbox" aria-label="Subjects" tabIndex={0}>
          {courses.map((c, i) => (
            <button key={c.id} type="button" role="option" aria-selected={c.slug === slug} className={`wc ${c.slug === slug ? "is-on" : ""}`} style={themeFor(c.slug)} onClick={() => pick(i)}>
              <span className="subj-orb" aria-hidden /><span className="subj-orb o2" aria-hidden />
              <span className="wc-emoji" aria-hidden>{c.emoji}</span>
              <span className="mt-auto block text-left relative"><span className="block text-[10.5px] font-black uppercase tracking-widest opacity-85">{c.done}/{c.total} lessons</span><span className="block text-[19px] font-black leading-tight">{c.title}</span></span>
            </button>))}
          <Link href="/subjects" className="wc wc-add"><span className="text-3xl font-black" aria-hidden>+</span><span className="text-sm font-black">Subjects</span></Link>
        </div>
        <div className="wheel-dots" aria-hidden>{courses.map((c) => <i key={c.id} className={c.slug === slug ? "on" : ""} />)}</div>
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
            const soon = m.n === 0, emoji = moduleEmoji(m.title, m.code, course.emoji);
            const inner = (<>
              <span className={`mc-art v${i % 4}`}>
                <span className="mc-pat" aria-hidden /><span className="mc-big" aria-hidden>{emoji}</span><span className="mc-emoji" aria-hidden>{emoji}</span>
                <span className="mod-chip absolute left-3 top-3">{m.code || "Module"}</span>
                {m.locked ? <span className="mc-lock"><Icon name="lock" size={22} /></span> : !soon && <span className="absolute right-3 top-3"><Ring value={m.d} max={m.n} size={44} stroke={5} /></span>}
              </span>
              <span className="mc-body">
                <span className="block text-[17px] font-black leading-tight">{m.title}</span>
                {m.summary && <span className="mt-1 block text-[12.5px] font-semibold text-muted line-clamp-2">{m.summary}</span>}
                <span className="mc-foot">
                  <span className="text-[11px] font-black uppercase tracking-wide text-muted">{m.locked ? `Finish ${m.lockedBy} first` : soon ? "Coming soon" : `${m.d}/${m.n} lessons`}</span>
                  {!m.locked && !soon && <span className="mc-go">{m.d === 0 ? "Start" : m.d === m.n ? "Review" : "Continue"} →</span>}
                </span>
              </span></>);
            return m.locked || soon ? <div key={m.id} className="mcard is-locked" aria-disabled>{inner}</div>
              : <Link key={m.id} href={`/learn?c=${slug}&m=${m.id}`} className="mcard">{inner}</Link>;
          })}
        </div>)}
    </div>
  );
}
