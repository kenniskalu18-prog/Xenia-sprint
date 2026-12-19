"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export function SwitchClass({ id }: { id: string }) {
  const r = useRouter(); const [busy, setBusy] = useState(false);
  return <button type="button" disabled={busy} className="btn btn-info !min-h-9 !py-1 !px-4 !text-xs" onClick={async () => { setBusy(true); await supabaseBrowser().rpc("switch_class", { p_cohort: id }); setBusy(false); r.refresh(); }}>{busy ? "Switching" : "Switch"}</button>;
}
