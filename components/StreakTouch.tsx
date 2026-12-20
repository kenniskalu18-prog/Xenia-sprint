"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { prefOn } from "@/lib/prefs";
import { DayStreakScreen } from "@/components/LessonComplete";

/** Mounted when a quiz starts: counts today for the streak, and shows the streak screen the first time each day. */
export function StreakTouch() {
  const [n, setN] = useState<number | null>(null); const router = useRouter();
  useEffect(() => {
    let live = true;
    supabaseBrowser().rpc("streak_touch").then(({ data }) => {
      const d = data as { first?: boolean; streak?: number } | null;
      if (live && d?.first) router.refresh();   // the top bar and streak page read the new count
      if (!live || !d?.first || !d.streak || !prefOn("xs-events")) return;
      try { const day = new Date().toLocaleDateString("en-CA"); localStorage.setItem("xs-streak-seen", `${day}:${d.streak}`); } catch { /* ignore */ }
      setN(d.streak);
    }).then(undefined, () => {});
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return n != null ? <DayStreakScreen streak={n} onDone={() => setN(null)} /> : null;
}
