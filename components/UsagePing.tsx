"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Names the part of the app being used, so the admin can see where time goes. */
function areaOf(path: string, k: string | null): string {
  if (path.startsWith("/view")) return k === "video" ? "Videos" : k === "textbook" ? "Textbooks" : k === "slides" ? "Slides" : "Library";
  if (path.startsWith("/library")) return "Library";
  if (path.startsWith("/lesson") || path.startsWith("/learn") || path.startsWith("/subjects")) return "Lessons";
  if (path.startsWith("/practice") || path.startsWith("/blitz")) return "Quizzes";
  if (path.startsWith("/flashcards")) return "Flashcards";
  if (path.startsWith("/profile") && path.includes("notes") || path.startsWith("/s/") || path.includes("/notes")) return "Notes";
  if (path.startsWith("/atlas")) return "Atlas";
  if (path.startsWith("/lobby") || path.startsWith("/match") || path.startsWith("/compete")) return "Games";
  if (path.startsWith("/planner") || path.startsWith("/plan")) return "Planner";
  if (path.startsWith("/friends") || path.startsWith("/people") || path.startsWith("/streak")) return "Friends";
  return "Home";
}

/** Records one minute of use per minute while the tab is visible, in total and by area. */
export function UsagePing() {
  const path = usePathname(); const sp = useSearchParams(); const k = sp.get("k");
  useEffect(() => {
    const sb = supabaseBrowser();
    const ping = () => {
      if (document.visibilityState !== "visible") return;
      sb.rpc("ping_usage").then(() => {}, () => {});
      const label = (document.querySelector("main h1, h1")?.textContent ?? "").trim().slice(0, 120);
      sb.rpc("ping_usage_area", { p_area: areaOf(path, k), p_label: label }).then(() => {}, () => {});
    };
    ping();
    const t = setInterval(ping, 60_000);
    const vis = () => ping();
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, [path, k]);
  return null;
}
