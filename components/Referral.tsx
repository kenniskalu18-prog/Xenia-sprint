"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Your code, and one button to send it with your link. */
export function ReferralShare({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}/invite/${code}`;
    const text = `Join my Xenia Sprint and get 20% off: ₦1,280 instead of ₦1,600 for your first month. My code is ${code}.`;
    try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); } catch { /* ignore */ }
  };
  return (<div className="set-card space-y-3 text-center">
    <div className="text-xs font-black uppercase tracking-widest text-muted">Your code</div>
    <div className="text-3xl font-black break-all select-all">{code}</div>
    <button type="button" onClick={share} className="btn btn-theme w-full">{copied ? "COPIED" : "SHARE MY LINK"}</button>
  </div>);
}

/** For a new account that was given a code instead of a link. */
export function ReferralCode() {
  const router = useRouter();
  const [v, setV] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const use = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg("");
    const { data } = await supabaseBrowser().rpc("invite_accept", { p_username: v.trim() });
    setBusy(false);
    if ((data as { ok?: boolean } | null)?.ok) router.refresh(); else setMsg("That code was not found.");
  };
  return (<form onSubmit={use} className="set-card space-y-2">
    <label htmlFor="ref-code" className="block font-black">Have a friend&apos;s code?</label>
      <p className="text-xs font-semibold text-muted">Only in your first 7 days, and only once.</p>
    <div className="flex gap-2"><input id="ref-code" value={v} onChange={(e) => setV(e.target.value)} required autoCapitalize="none" autoComplete="off" className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-paper px-3 py-2 font-bold text-ink" />
      <button type="submit" disabled={busy} className="btn btn-theme">USE</button></div>
    {msg && <p role="alert" className="text-sm font-black text-bad">{msg}</p>}
  </form>);
}
