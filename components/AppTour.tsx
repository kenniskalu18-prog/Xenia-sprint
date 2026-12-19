"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bee, type BeePose } from "@/components/Bee";
import { Icon } from "@/components/Icons";

type Step = { pose: BeePose; title: string; body: string; href?: string; target?: string; act?: string };
const STEPS: Step[] = [
  { pose: "welcome", title: "Hi, I am Blitz", body: "Come with me. I will walk you around Xenia Sprint and show you where everything is. You can stop any time and take the tour again from Settings.", href: "/learn" },
  { pose: "study", title: "The map", body: "This is your path. Read a lesson, answer its questions, and the next one unlocks. Clinical levels and the Final Boss test a whole module.", href: "/learn", target: ".node-current, .node-open, .node" },
  { pose: "sprint", title: "Hearts", body: "A wrong answer costs a heart, and one comes back every 20 minutes. Out of hearts? Practice: get 7 of 10 right to earn one now.", href: "/learn", target: "button[aria-label$='Tap for details']" },
  { pose: "celebrate", title: "Earning XP", body: "Answer correctly on the first try to earn XP, and a streak of correct answers gives a bonus. Reading, flashcards and videos help you get them right.", href: "/learn", target: "[title='Total XP']" },
  { pose: "study", title: "Switch module or subject", body: "Tap the module picture at the top to switch module. You see your percentage in each one and your total. Use Add subject there to join another course.", href: "/learn", target: ".course-btn" },
  { pose: "sprint", title: "Your streak", body: "Study every day to grow your streak. Tap the flame to see your calendar, freeze a missed day and share your streak.", href: "/learn", target: "a[href='/streak']" },
  { pose: "hero", title: "Review, Legendary and Jump", body: "Finished a lesson? Tap it again to Review for 5 XP or take the Legendary challenge for 40 XP. Want to skip ahead? Tap JUMP HERE under a locked unit and pass a strict test.", href: "/learn", target: ".node-current, .node-open, .node" },
  { pose: "hero", title: "Library", body: "Slides, textbooks and videos for every module. Videos remember where you stopped and tick themselves when they end.", href: "/library", target: "nav[aria-label='Main'] a[href='/library']" },
  { pose: "study", title: "Flashcards and diagrams", body: "Every lesson has flashcards and labelled diagrams. Open the Cards tab, flip them, then test yourself on the unlabelled version.", href: "/library", target: ".lib-tabs", act: ".lib-tabs button:nth-child(4)" },
  { pose: "sprint", title: "Blitz and the Atlas", body: "The Atlas lets you explore and quiz yourself on diagrams. Blitz mixes questions from any topics you choose.", href: "/atlas", target: "nav[aria-label='Main'] a[href='/atlas']" },
  { pose: "encourage", title: "Offline mode", body: "Open Offline mode from Settings to save your notes, questions and flashcards to this device and practise with data off. It keeps updating by itself while you use the app.", href: "/settings", target: "a[href='/offline']" },
  { pose: "hero", title: "Compete", body: "Your league and the leaderboard rank you by XP. Ties go to accuracy, then to whoever got there first. Every week your league resets: reach the weekly XP target to stay up, or you slip down a league.", href: "/compete", target: "nav[aria-label='Main'] a[href='/compete']" },
  { pose: "celebrate", title: "Classes", body: "Join a class with its code, or create one, from the Compete tab. Classes have their own board so you can race your friends.", href: "/compete", target: "main section, main .card" },
  { pose: "celebrate", title: "Friends", body: "Find classmates, share your follow link or QR code, and follow people to see how they are doing.", href: "/friends", target: "nav[aria-label='Main'] a[href='/friends']" },
  { pose: "study", title: "Planner", body: "The Planner helps you plan revision and set reminders.", href: "/planner", target: "nav[aria-label='Main'] a[href='/planner']" },
  { pose: "congrats", title: "Profile and badges", body: "Your profile shows your overview, monthly badges and achievements. Badges reward streaks, XP and finishing modules.", href: "/profile", target: "main" },
  { pose: "congrats", title: "You are ready", body: "Start with your first lesson on the map. I will be in Settings if you want the tour again.", href: "/learn", target: "nav[aria-label='Main'] a[href='/learn']" },
];

type Box = { x: number; y: number; w: number; h: number };
const visible = (q: string): HTMLElement | null => { for (const el of Array.from(document.querySelectorAll<HTMLElement>(q))) { const r = el.getBoundingClientRect(); if (r.width > 4 && r.height > 4) return el; } return null; };

/** Blitz walks a new learner through the app: she flies to each place, points at it and talks. Starts by itself for a new account and can be replayed from Settings. */
export function AppTour({ fresh, userId }: { fresh: boolean; userId: string }) {
  const router = useRouter();
  const key = `xs-tour:${userId}`;
  const [i, setI] = useState<number | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [vp, setVp] = useState({ w: 390, h: 800 });
  const card = useRef<HTMLDivElement>(null); const [ch, setCh] = useState(190);
  useEffect(() => {
    try { if (fresh && !localStorage.getItem(key)) { const t = setTimeout(() => setI(0), 1200); return () => clearTimeout(t); } } catch { /* ignore */ }
  }, [fresh, key]);
  useEffect(() => { const f = () => setI(0); window.addEventListener("xs-tour", f); return () => window.removeEventListener("xs-tour", f); }, []);
  const end = useCallback(() => { try { localStorage.setItem(key, "1"); } catch { /* ignore */ } setI(null); setBox(null); }, [key]);
  const go = (n: number) => { if (n >= STEPS.length) { end(); return; } setI(n); const h = STEPS[n].href; if (h) router.push(h); };
  // Find the thing Blitz is pointing at (the page may still be loading), bring it into view and follow it.
  useEffect(() => {
    if (i === null) return; const st = STEPS[i]; let off = false; let tries = 0; let acted = false;
    const measure = () => { setVp({ w: window.innerWidth, h: window.innerHeight }); if (!st.target) { setBox(null); return true; } const el = visible(st.target); if (!el) return false; const r = el.getBoundingClientRect(); setBox({ x: r.left, y: r.top, w: r.width, h: r.height }); return true; };
    const tick = () => {
      if (off) return; const ok = measure(); tries++;
      if (ok && st.target) { const el = visible(st.target); if (el) { const r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > window.innerHeight - 130) el.scrollIntoView({ block: "center", behavior: "smooth" }); } if (st.act && !acted) { acted = true; setTimeout(() => { try { visible(st.act!)?.click(); } catch { /* ignore */ } }, 900); } }
      if (!ok && tries < 20) setTimeout(tick, 150);
    };
    const t = setTimeout(tick, 350);
    const f = () => { if (!off) measure(); };
    window.addEventListener("resize", f); window.addEventListener("scroll", f, { passive: true }); const iv = setInterval(f, 400);
    return () => { off = true; clearTimeout(t); clearInterval(iv); window.removeEventListener("resize", f); window.removeEventListener("scroll", f); };
  }, [i]);
  useLayoutEffect(() => { if (card.current) setCh(card.current.getBoundingClientRect().height); }, [i, box]);
  if (i === null) return null;
  const s = STEPS[i]; const last = i === STEPS.length - 1;
  const pad = 8; const spot = box ? { left: box.x - pad, top: box.y - pad, width: box.w + pad * 2, height: box.h + pad * 2 } : null;
  const below = box ? box.y + box.h / 2 < vp.h * 0.5 : false;
  const beeSize = 84; const W = Math.min(vp.w - 24, 400);
  const top = box ? (below ? Math.min(vp.h - ch - 96, box.y + box.h + pad + 10) : Math.max(70, box.y - pad - 10 - ch)) : Math.max(70, vp.h - ch - 110);
  const beeX = box ? Math.max(0, Math.min(W - beeSize, box.x + box.w / 2 - beeSize / 2 - (vp.w - W) / 2)) : 6;
  const bubble = (<div className="relative rounded-3xl border-2 border-line border-b-4 bg-paper p-4 shadow-xl">
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-black uppercase tracking-widest text-muted">Blitz · {i + 1} of {STEPS.length}</div>
        <h2 className="text-lg font-black leading-tight">{s.title}</h2>
        <p className="text-sm font-semibold text-ink mt-1 leading-snug">{s.body}</p></div>
      <button type="button" onClick={end} aria-label="Skip the tour" className="shrink-0 text-muted p-1"><Icon name="close" size={22} /></button>
    </div>
    <div className="mt-3 flex items-center gap-3">
      <div className="flex gap-1 flex-1" aria-hidden>{STEPS.map((_, k) => <span key={k} className="h-1.5 flex-1 rounded-full" style={{ background: k <= i ? "var(--color-ok)" : "var(--color-line)" }} />)}</div>
      {i > 0 && <button type="button" className="btn !min-h-11 !px-4" onClick={() => go(i - 1)}>Back</button>}
      <button type="button" className="btn btn-theme !min-h-11 !px-5" onClick={() => go(i + 1)}>{last ? "Finish" : "Next"}</button>
    </div>
  </div>);
  const dots = (<div className="relative h-5" aria-hidden style={{ marginLeft: beeX + beeSize / 2 - 6 }}><span className="absolute rounded-full bg-paper border-2 border-line" style={{ width: 12, height: 12, top: below ? 4 : 0 }} /><span className="absolute rounded-full bg-paper border-2 border-line" style={{ width: 7, height: 7, left: 14, top: below ? 10 : 6 }} /></div>);
  const bee = (<div style={{ marginLeft: beeX, width: beeSize, transition: "margin-left .22s ease-out" }}><div><Bee pose={s.pose} size={beeSize} /></div></div>);
  return (<div className="fixed inset-0 z-[70]" role="dialog" aria-modal="false" aria-label="App tour">
    <div className="absolute inset-0" style={spot ? undefined : { background: "rgba(0,0,0,.45)" }} />
    {spot && <div aria-hidden className="absolute rounded-2xl pointer-events-none" style={{ ...spot, boxShadow: "0 0 0 9999px rgba(0,0,0,.55), 0 0 0 3px var(--color-gold)", transition: "all .22s ease-out" }} />}
    <div ref={card} className="absolute" style={{ top, left: (vp.w - W) / 2, width: W, transition: "top .22s ease-out" }}>
      {below ? <>{bee}{dots}{bubble}</> : <>{bubble}{dots}{bee}</>}
    </div>
  </div>);
}

export function TourButton() {
  const router = useRouter();
  return (<button type="button" className="set-row w-full text-left" onClick={() => { router.push("/learn"); setTimeout(() => window.dispatchEvent(new Event("xs-tour")), 300); }}><span className="flex-1 font-black leading-tight">Take a tour with Blitz</span><span className="set-chev" aria-hidden /></button>);
}
