"use client";
import { useEffect, useState } from "react";
import { SplashMark } from "@/components/SplashMark";

/** Opening screen: golden yellow with the Xenia Sprint mark. Shown once each time the app is opened, for about a second and a half. */
export function Splash() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem("xs-splash")) { document.documentElement.dataset.done = "1"; setGone(true); return; } sessionStorage.setItem("xs-splash", "1"); } catch { /* ignore */ }
    const t = setTimeout(() => { setGone(true); document.documentElement.dataset.done = "1"; }, 2400);
    return () => clearTimeout(t);
  }, []);
  if (gone) return null;
  return (<div aria-hidden className="xs-splash"><SplashMark /></div>);
}
