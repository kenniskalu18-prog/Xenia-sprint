"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Bee } from "@/components/Bee";

/** Picks up an invite link opened before sign-up (or while signed in) and makes the two people follow each other. */
export function InviteApply() {
  const router = useRouter();
  const [who, setWho] = useState<string | null>(null);
  useEffect(() => {
    const m = document.cookie.match(/(?:^|; )xs-invite=([^;]+)/);
    if (!m) return;
    const u = decodeURIComponent(m[1]);
    document.cookie = "xs-invite=; path=/; max-age=0";
    void supabaseBrowser().rpc("invite_accept", { p_username: u }).then(({ data }) => {
      const r = data as { ok?: boolean; name?: string } | null;
      if (r?.ok) { setWho(r.name ?? u); router.refresh(); }
    });
  }, [router]);
  if (!who) return null;
  return (<div className="fixed inset-x-0 z-[90] flex justify-center px-4 pointer-events-none" style={{ top: "calc(env(safe-area-inset-top, 0px) + 0.75rem)" }} role="status">
    <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border-2 border-line bg-paper shadow-lg px-4 py-2 max-w-sm" onClick={() => setWho(null)}>
      <Bee pose="celebrate" size={44} label="" /><span className="font-black text-sm leading-snug">You and {who} are now friends. Practise on the same day to grow a Friend Streak.</span></div></div>);
}
