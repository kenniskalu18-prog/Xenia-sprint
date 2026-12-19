"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Downloads your own progress as a JSON file. Only rows you are allowed to read are included. */
export function ExportData() {
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      const sb = supabaseBrowser();
      const [p, l, x] = await Promise.all([sb.from("profiles").select("display_name, daily_goal_lessons, created_at").limit(1), sb.from("lesson_progress").select("lesson_id, completed_at"), sb.from("xp_events").select("amount, reason, created_at")]);
      const blob = new Blob([JSON.stringify({ profile: p.data?.[0] ?? null, lessons_completed: l.data ?? [], xp_events: x.data ?? [], exported_at: new Date().toISOString() }, null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "xenia-sprint-my-data.json"; a.click(); URL.revokeObjectURL(a.href);
    } finally { setBusy(false); }
  };
  return <button type="button" onClick={go} disabled={busy} className="btn w-full !text-info uppercase tracking-wide">{busy ? "Preparing…" : "Export my data"}</button>;
}
