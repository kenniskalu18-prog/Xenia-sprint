"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icons";
import { supabaseBrowser } from "@/lib/supabase/client";

export type FS = { id: string; name: string; avatar: string | null; username: string; streak: number };
const SLOTS = 5;
const Flame = ({ on }: { on: boolean }) => (<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><path d="M12 2c1 3.500 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.200 2-4.200C9 10 10 11 11 11c0-3-.800-5.500 1-9z" fill={on ? "#FF9600" : "var(--color-muted)"} opacity={on ? 1 : 0.6} /></svg>);

/** Friend Streaks as a simple list: friends with their streak, empty slots to invite more, and an Edit mode to remove people. */
export function FriendStreakList({ list, username, name }: { list: FS[]; username: string; name: string }) {
  const router = useRouter();
  const [edit, setEdit] = useState(false), [msg, setMsg] = useState(""), [busy, setBusy] = useState("");
  const invite = async () => {
    const url = `${window.location.origin}/invite/${username}`;
    const text = `Follow ${name.split(" ")[0]} on Xenia Sprint and let's build a Friend Streak.`;
    try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setMsg("Invite link copied"); setTimeout(() => setMsg(""), 1800); } catch { /* ignore */ }
  };
  const remove = async (f: FS) => {
    if (!confirm(`Stop following ${f.name}? This ends your Friend Streak with them.`)) return;
    setBusy(f.id); await supabaseBrowser().rpc("follow_user", { p_user: f.id, p_on: false }); setBusy(""); router.refresh();
  };
  const empty = Math.max(list.length < SLOTS ? SLOTS - list.length : 1, 0);
  return (<section aria-label="Friend Streaks" className="space-y-3">
    <div className="flex items-center"><h2 className="flex-1 text-xl font-black">Friend Streaks</h2>
      {list.length > 0 && <button type="button" onClick={() => setEdit(!edit)} className="px-2 py-1 text-sm font-black uppercase tracking-wide text-info">{edit ? "Done" : "Edit"}</button>}</div>
    <ul className="overflow-hidden rounded-2xl border-2 border-line bg-paper divide-y-2 divide-line">
      {list.map((f) => (<li key={f.id} className="flex items-center gap-3 px-4 py-3">
        <Link href={`/u/${f.username}`} className="flex min-w-0 flex-1 items-center gap-3"><Avatar avatar={f.avatar} name={f.name} size={52} />
          <span className="min-w-0"><span className="block truncate text-lg font-black">{f.name}</span><span className="flex items-center gap-1 text-sm font-black text-muted"><Flame on={f.streak > 0} />{f.streak}</span></span></Link>
        {edit && <button type="button" aria-label={`Remove ${f.name}`} disabled={busy === f.id} onClick={() => remove(f)} className="grid size-8 place-items-center rounded-full text-white" style={{ background: "var(--color-bad)" }}><span className="block h-[3px] w-4 rounded bg-white" /></button>}
      </li>))}
      {!edit && Array.from({ length: empty }).map((_, i) => (<li key={`e${i}`}><button type="button" onClick={invite} className="flex w-full items-center gap-3 px-4 py-4 text-left"><span className="grid size-[52px] place-items-center rounded-full border-2 border-dashed text-muted" style={{ borderColor: "var(--color-muted)" }}><Icon name="plus" size={22} /></span><span className="text-lg font-black text-muted">Invite a friend</span></button></li>))}
    </ul>
    {msg && <p className="text-center text-sm font-black text-ok" role="status">{msg}</p>}
  </section>);
}
