"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { publishAllDrafts } from "@/app/admin/actions";

export function PublishAll() {
  const [busy, setBusy] = useState(false); const [note, setNote] = useState(""); const [bad, setBad] = useState(false);
  const router = useRouter();
  const run = async () => {
    if (!window.confirm("Publish every draft question in every live lesson, for all modules?")) return;
    setBusy(true); setBad(false); setNote("Publishing…");
    let done = 0;
    for (let i = 0; i < 80; i++) {
      const r = await publishAllDrafts().catch(() => ({ published: 0, left: 0, error: "Connection lost." }));
      if (r.error) { setBad(true); setNote(`Stopped after ${done} questions. ${r.error} Tap the button to carry on.`); break; }
      done += r.published;
      if (!r.left || !r.published) { setNote(`Published ${done} questions. ${r.left} left unpublished.`); break; }
      setNote(`Published ${done}, ${r.left} to go. Keep this page open.`);
    }
    setBusy(false); router.refresh();
  };
  return (<div className="card space-y-2">
    <button type="button" onClick={run} disabled={busy} className="btn btn-gold w-full">{busy ? "Working…" : "Publish all draft questions"}</button>
    {note && <p className={`text-sm font-semibold text-center ${bad ? "text-bad" : "text-ok"}`}>{note}</p>}
  </div>);
}
