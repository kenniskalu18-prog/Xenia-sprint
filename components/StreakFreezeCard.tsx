"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { FreezeIcon } from "@/components/FreezeIcon";

type Info = { streak: number; freezes: number; next_in: number };

/** How many streak freezes you hold (max 2), what they do and how to earn the next one. */
export function StreakFreezeCard() {
  const [i, setI] = useState<Info | null>(null);
  useEffect(() => { let on = true; supabaseBrowser().rpc("streak_info").then((r) => { if (on && r.data) setI(r.data as Info); }); return () => { on = false; }; }, []);
  if (!i) return null;
  return (
    <section className="card flex items-center gap-4" aria-label="Streak freezes">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1].map((k) => <span key={k} className="freeze-slot" data-on={k < i.freezes ? "1" : "0"}><FreezeIcon size={30} /></span>)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-black">{i.freezes} of 2 streak freezes</div>
        <div className="text-xs font-semibold text-muted">
          A freeze saves your streak if you miss one day.{" "}
          {i.freezes >= 2 ? "You are holding the most you can." : `Earn the next one in ${i.next_in} more day${i.next_in === 1 ? "" : "s"} of studying in a row.`}
        </div>
      </div>
    </section>);
}
