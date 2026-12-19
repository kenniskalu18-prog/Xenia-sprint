"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const FlagI = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>;
const BlockI = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6l12.8 12.8" /></svg>;
const REASONS = ["Inappropriate name or picture", "Harassment or bullying", "Spam or fake account", "Something else"];

/** Report and block, as two quiet text buttons at the bottom of a profile, each confirmed in a bottom sheet. */
export function PersonMenu({ id, name, blocked }: { id: string; name: string; blocked: boolean }) {
  const [sheet, setSheet] = useState<null | "report" | "block">(null);
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const close = () => { setSheet(null); setDone(""); };
  async function report(reason: string) { setBusy(true); await supabaseBrowser().rpc("report_user", { p_uid: id, p_reason: reason }); setBusy(false); setDone("Thanks. Our team will take a look."); }
  async function block(on: boolean) { setBusy(true); await supabaseBrowser().rpc("block_user", { p_uid: id, p_on: on }); setBusy(false); close(); router.refresh(); }
  return (<>
    <div className="grid justify-items-center gap-3 py-3 font-black uppercase tracking-wide text-sm text-muted">
      <button type="button" onClick={() => setSheet("report")} className="inline-flex items-center gap-2 active:scale-95 transition-transform"><FlagI />Report user</button>
      <button type="button" onClick={() => (blocked ? block(false) : setSheet("block"))} className="inline-flex items-center gap-2 active:scale-95 transition-transform"><BlockI />{blocked ? "Unblock user" : "Block user"}</button>
    </div>
    {sheet && typeof document !== "undefined" && createPortal(<div className="fixed inset-0 z-[80] flex items-end justify-center" role="dialog" aria-modal="true" aria-label={sheet === "report" ? "Report user" : "Block user"}>
      <button type="button" aria-label="Close" onClick={close} className="absolute inset-0" style={{ background: "rgba(0,0,0,.5)" }} />
      <div className="relative w-full max-w-md rounded-t-3xl bg-paper p-5 pb-8 space-y-3 pop-in">
        {sheet === "report" ? (done ? <><p className="font-black text-lg">{done}</p><button type="button" onClick={close} className="btn btn-info w-full">Done</button></>
          : <><h2 className="text-xl font-black">Report {name}</h2><p className="text-sm font-semibold text-muted">What is wrong?</p>
            <ul className="space-y-2">{REASONS.map((r) => <li key={r}><button type="button" disabled={busy} onClick={() => report(r)} className="w-full text-left rounded-2xl border-2 border-line px-4 py-3 font-bold active:scale-[.99]">{r}</button></li>)}</ul>
            <button type="button" onClick={close} className="btn w-full">Cancel</button></>)
        : <><h2 className="text-xl font-black">Block {name}?</h2><p className="text-sm font-semibold text-muted">You will stop following each other and they will not be able to see your profile.</p>
            <button type="button" disabled={busy} onClick={() => block(true)} className="btn btn-info w-full">Block</button><button type="button" onClick={close} className="btn w-full">Cancel</button></>}
      </div></div>, document.body)}
  </>);
}
