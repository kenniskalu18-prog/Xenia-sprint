"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Follow / Following toggle. */
export function FollowButton({ id, initial, small = false, wide = false, onChange }: { id: string; initial: boolean; small?: boolean; wide?: boolean; onChange?: (on: boolean) => void }) {
  const router = useRouter();
  const [on, setOn] = useState(initial); const [busy, setBusy] = useState(false);
  const toggle = async () => { setBusy(true); const next = !on; const { data } = await supabaseBrowser().rpc("follow_user", { p_user: id, p_on: next }); setBusy(false); if ((data as { ok?: boolean } | null)?.ok) { setOn(next); onChange?.(next); router.refresh(); } };
  return <button type="button" disabled={busy} onClick={toggle} aria-pressed={on} className={`${on ? "btn" : "btn btn-info"} ${wide ? "w-full" : ""} ${small ? "!min-h-9 !py-1 !px-4 !text-xs" : ""}`}>{on ? "Following" : "Follow"}</button>;
}
