"use client";
import { useEffect, useState } from "react";
import { Bee } from "@/components/Bee";
import { useGate } from "@/lib/promptGate";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type Kind = "native" | "ios" | "other";

const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;

/** Asks people on the website to install Xenia as an app. Android and desktop Chrome install in one tap; iPhone is shown the exact steps. It returns on every visit until the app is installed. */
export function InstallPrompt() {
  const [kind, setKind] = useState<Kind | null>(null);
  const [open, setOpen] = useState(false);
  const [steps, setSteps] = useState(false);
  const [ev, setEv] = useState<BIP | null>(null);
  const [want, setWant] = useState(false);
  const gt = useGate(); const free = !gt.tour && !gt.push;   // the tour and the reminder bar go first
  useEffect(() => {
    if (isStandalone()) { try { localStorage.setItem("xs-installed", "1"); } catch { /* ignore */ } return; }
    const ua = navigator.userAgent; const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setKind(ios ? "ios" : "other");
    const onBip = (e: Event) => { e.preventDefault(); setEv(e as BIP); setKind("native"); };
    const onInstalled = () => { try { localStorage.setItem("xs-installed", "1"); } catch { /* ignore */ } setOpen(false); setKind(null); };
    window.addEventListener("beforeinstallprompt", onBip); window.addEventListener("appinstalled", onInstalled);
    let t: ReturnType<typeof setTimeout> | undefined;
    if (!sessionStorage.getItem("xs-install-later")) t = setTimeout(() => setWant(true), 4000);
    return () => { window.removeEventListener("beforeinstallprompt", onBip); window.removeEventListener("appinstalled", onInstalled); if (t) clearTimeout(t); };
  }, []);
  useEffect(() => { if (want && free) { const t = setTimeout(() => setOpen(true), 1200); return () => clearTimeout(t); } }, [want, free]);
  if (!kind || !free) return null;
  async function install() {
    if (ev) { await ev.prompt(); const r = await ev.userChoice; setEv(null); if (r.outcome === "accepted") { setOpen(false); setKind(null); return; } setOpen(false); return; }
    setSteps(true);
  }
  function later() { try { sessionStorage.setItem("xs-install-later", "1"); } catch { /* ignore */ } setOpen(false); setSteps(false); }
  if (!open) return (<button type="button" onClick={() => { setOpen(true); }} className="fixed z-30 right-3 bottom-24 md:bottom-6 rounded-full bg-gold text-ink font-black text-sm px-4 py-2 border-2 border-gold-dark shadow-lg" aria-label="Install Xenia Sprint as an app">Install app</button>);
  return (<div role="dialog" aria-label="Install Xenia Sprint" className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-24 md:pb-6 push-drop">
    <div className="w-full max-w-md rounded-3xl bg-white border-2 border-line shadow-xl p-4">
      <div className="flex gap-3 items-center">
        <Bee pose="welcome" size={72} />
        <div className="min-w-0 flex-1"><div className="font-black leading-snug">Install Xenia Sprint</div><div className="text-sm font-semibold text-muted leading-snug">Open it from your home screen like any other app, full screen and faster.</div></div>
      </div>
      {steps && (<ol className="mt-3 space-y-2 text-sm font-semibold text-ink list-decimal pl-5">
        {kind === "ios" ? (<><li>Tap the <b>Share</b> button at the bottom of Safari (the square with an arrow).</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Xenia Sprint now sits on your home screen.</li></>)
          : (<><li>Open your browser menu (the three dots).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Confirm. Xenia Sprint now sits on your home screen.</li></>)}
        {kind === "ios" && <li className="list-none -ml-5 text-muted">On iPhone this only works in Safari.</li>}
      </ol>)}
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={later} className="btn flex-1">Not now</button>
        {!steps && <button type="button" onClick={install} className="btn btn-gold flex-1">Install app</button>}
        {steps && <button type="button" onClick={later} className="btn btn-gold flex-1">Got it</button>}
      </div>
    </div>
  </div>);
}
