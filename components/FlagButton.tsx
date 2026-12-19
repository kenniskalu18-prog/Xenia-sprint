"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { reportQuestionAction } from "@/app/(app)/actions";

const REASONS = ["The answer is wrong.", "My answer should have been accepted.", "The question is unclear.", "There is a typo.", "The picture is missing or wrong."];

/** Small flag that opens a sheet where the learner says what is wrong with a question. Icon only. */
export function FlagButton({ questionId }: { questionId: string }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const reason = [...picked, note.trim()].filter(Boolean).join(" ");
    if (reason.length < 3) return;
    setBusy(true); const r = await reportQuestionAction(questionId, reason); setBusy(false);
    if (r.ok) { setDone(true); setTimeout(() => { setOpen(false); }, 900); }
  };
  return (<>
    <button type="button" aria-label={done ? "Reported" : "Flag this question"} disabled={done} onClick={() => setOpen(true)} className="grid place-items-center size-10 rounded-full shrink-0" style={{ opacity: done ? .45 : .9 }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
    </button>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Report a problem" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="space-y-3 text-left">
        <h2 className="text-2xl text-center">Report a problem</h2>
        {REASONS.map((r) => <label key={r} className="flex items-center justify-between gap-3 font-bold"><span>{r}</span>
          <input type="checkbox" checked={picked.includes(r)} onChange={() => setPicked((p) => p.includes(r) ? p.filter((x) => x !== r) : [...p, r])} className="size-5 shrink-0" /></label>)}
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tell us more (optional)" maxLength={300} className="w-full border-b-2 border-line bg-transparent py-2 font-semibold outline-none" />
        <div className="flex gap-2"><button className="btn flex-1" onClick={() => setOpen(false)}>Cancel</button>
          <button className="btn btn-theme flex-1" disabled={busy || done || (!picked.length && note.trim().length < 3)} onClick={send}>{done ? "Thank you" : "Submit"}</button></div>
      </div>
    </div>, document.body)}
  </>);
}
