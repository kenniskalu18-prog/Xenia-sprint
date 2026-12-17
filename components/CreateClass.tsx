"use client";
import { useActionState } from "react";
import { createClassAction } from "@/app/(app)/actions";
import { Notice } from "@/components/ui";

export function CreateClass({ bare = false }: { bare?: boolean }) {
  const [s, act, pending] = useActionState(createClassAction, undefined);
  return (
    <form action={act} className={`${bare ? "" : "card"} space-y-3`}>
      {!bare && <h2 className="text-lg">Create your own class</h2>}
      <p className="text-sm text-muted font-semibold">Pick a name and a code, then share the code with your classmates.</p>
      <input name="name" className="input" placeholder="Class name" maxLength={60} required />
      <input name="code" className="input uppercase tracking-widest" placeholder="Class code (4 to 20 letters or numbers)" maxLength={20} required autoComplete="off" />
      <label className="flex items-start gap-3 text-sm font-bold"><input type="checkbox" name="approval" className="mt-1 h-5 w-5 accent-[#6A3DE0]" /><span>I approve every request to join<span className="block text-xs font-semibold text-muted">When ticked, people who enter your code wait until you accept them. You get a notification for each request.</span></span></label>
      <button className="btn btn-gold w-full" disabled={pending}>{pending ? "Creating…" : "Create class"}</button>
      {s?.error && <Notice kind="bad">{s.error}</Notice>}
      {s?.ok && <Notice kind="ok">Class created and you are in it. Share your code.</Notice>}
    </form>);
}
