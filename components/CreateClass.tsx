"use client";
import { useState, useTransition } from "react";
import { createClassAction } from "@/app/(app)/actions";
import { Notice } from "@/components/ui";
import { SchoolPicker, schoolValue } from "@/components/SchoolPicker";

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeCode = () => { const b = crypto.getRandomValues(new Uint8Array(8)); return Array.from(b, (x) => ALPHA[x % ALPHA.length]).join(""); };

/** Name, code and whether you approve joiners. What you typed stays put if something goes wrong. */
export function CreateClass({ bare = false }: { bare?: boolean }) {
  const [name, setName] = useState(""); const [code, setCode] = useState(""); const [approval, setApproval] = useState(false); const [school, setSchool] = useState(""); const [other, setOther] = useState("");
  const [s, setS] = useState<{ error?: string; ok?: boolean } | undefined>();
  const [pending, start] = useTransition();
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setS(undefined);
    const sv = schoolValue(school, other); if (sv.length < 2) { setS({ error: "Pick the school this class belongs to" }); return; }
    const fd = new FormData(); fd.set("name", name); fd.set("code", code); fd.set("school", sv); if (approval) fd.set("approval", "on");
    start(async () => { const r = await createClassAction(undefined, fd); setS(r); if (r.ok) window.dispatchEvent(new Event("xs-classes")); });
  };
  return (
    <form onSubmit={submit} className={`${bare ? "" : "card"} space-y-3`}>
      {!bare && <h2 className="text-lg">Create your own class</h2>}
      <p className="text-sm text-muted font-semibold">Pick a name and a code, then share the code with your classmates. No two classes can share a code.</p>
      <div><div className="mb-1 text-sm font-black">School this class belongs to</div><SchoolPicker school={school} other={other} onSchool={setSchool} onOther={setOther} /></div>
      <input name="name" className="input" placeholder="Class name" maxLength={60} required value={name} onChange={(e) => setName(e.target.value)} />
      <div className="flex gap-2">
        <input name="code" className="input uppercase tracking-widest flex-1 min-w-0" placeholder="Class code" maxLength={20} required autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} />
        <button type="button" className="btn shrink-0 !px-4" onClick={() => setCode(makeCode())} aria-label="Make a random code">Random</button>
      </div>
      <p className="-mt-1 text-xs font-semibold text-muted">4 to 20 letters, numbers or symbols such as - _ . ! @ # $ %</p>
      <label className="flex items-start gap-3 text-sm font-bold"><input type="checkbox" name="approval" className="mt-1 h-5 w-5 accent-[#6A3DE0]" checked={approval} onChange={(e) => setApproval(e.target.checked)} /><span>I approve every request to join<span className="block text-xs font-semibold text-muted">When ticked, people who enter your code wait until you accept them. You get a notification for each request.</span></span></label>
      <button className="btn btn-gold w-full" disabled={pending}>{pending ? "Creating…" : "Create class"}</button>
      {s?.error && <Notice kind="bad">{s.error}</Notice>}
      {s?.ok && <Notice kind="ok">Class created and you are in it. Share your code.</Notice>}
    </form>);
}
