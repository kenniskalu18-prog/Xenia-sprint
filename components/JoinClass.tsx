"use client";
import { useState, useTransition } from "react";
import { joinClassAction } from "@/app/(app)/actions";
import { Notice } from "@/components/ui";

/** Optional class code. Learning works without it; a class only adds a class leaderboard. */
export function JoinClass({ compact = false, switching = false, bare = false }: { compact?: boolean; switching?: boolean; bare?: boolean }) {
  const [code, setCode] = useState("");
  const [s, setS] = useState<{ error?: string; ok?: boolean; pending?: boolean } | undefined>();
  const [pending, start] = useTransition();
  const submit = (e: React.FormEvent) => { e.preventDefault(); setS(undefined); const fd = new FormData(); fd.set("code", code); start(async () => { const r = await joinClassAction(undefined, fd); setS(r); if (r.ok) window.dispatchEvent(new Event("xs-classes")); }); };
  return (
    <form onSubmit={submit} className={`${bare ? "" : "card"} space-y-3 ${compact || bare ? "" : "text-center"}`}>
      {!bare && <h2 className="text-lg">{switching ? "Join another class" : "Join your class (optional)"}</h2>}
      <p className="text-sm text-muted font-semibold">{switching ? "Enter another class code to switch. Your leaderboard then shows that class. If its owner has to approve you, you stay in your current class until they do." : "You can learn on your own as long as you like. Add your class code any time to see how you rank against your classmates."}</p>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="class-code">Class code</label>
        <input id="class-code" name="code" className="input uppercase tracking-widest flex-1" placeholder="Class code" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn btn-gold" disabled={pending}>{pending ? "Joining…" : "Join"}</button>
      </div>
      {s?.error && <Notice kind="bad">{s.error}</Notice>}
      {s?.ok && !s.pending && <Notice kind="ok">You are in the class. Your class leaderboard is on the Compete tab.</Notice>}
      {s?.ok && s.pending && <Notice kind="ok">Request sent. The class owner has to approve you, and you will get a notification.</Notice>}
    </form>);
}
