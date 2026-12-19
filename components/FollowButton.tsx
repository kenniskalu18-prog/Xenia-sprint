"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Follow / Following toggle. */
export function FollowButton({ id, initial, small = false }: { id: string; initial: boolean; small?: boolean }) {
  const [on, setOn] = useState(initial); const [busy, setBusy] = useState(false);
  const toggle = async () => { setBusy(true); const next = !on; const { data } = await supabaseBrowser().rpc("follow_user", { p_user: id, p_on: next }); setBusy(false); if ((data as { ok?: boolean } | null)?.ok) setOn(next); };
  return <button type="button" disabled={busy} onClick={toggle} aria-pressed={on} className={`${on ? "btn" : "btn btn-info"} ${small ? "!min-h-9 !py-1 !px-4 !text-xs" : ""}`}>{on ? "Following" : "Follow"}</button>;
}
