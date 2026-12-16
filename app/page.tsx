import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { Bee } from "@/components/Bee";
import { Emblem, Wordmark } from "@/components/Brand";
import { BRAND } from "@/lib/brand";

export default async function Landing() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (user) redirect("/home");
  return (
    <main id="main" className="max-w-3xl mx-auto p-6 space-y-8">
      <header className="flex items-center justify-between"><Wordmark /><Link href="/login" className="btn !min-h-9 !py-1">Sign in</Link></header>
      <section className="grid md:grid-cols-2 gap-6 items-center">
        <div className="space-y-4"><h1 className="text-4xl font-black leading-tight">Study medicine one <span className="bg-gold px-2 rounded-lg">sprint</span> at a time.</h1>
          <p className="text-lg text-muted">{BRAND.tagline} Short lessons, instant explanations, streaks and friendly weekly leaderboards for Anatomy, Physiology and Biochemistry.</p>
          <div className="flex gap-3"><Link href="/signup" className="btn btn-gold">Join your class</Link><Link href="/help" className="btn">How it works</Link></div></div>
        <div className="flex justify-center"><Bee pose="celebrate" size={220} /></div>
      </section>
      <section className="grid sm:grid-cols-3 gap-3 text-sm">
        {[["Learn", "Bite-size lessons and MCQs with explanations for every answer."], ["Grow", "XP, daily streaks and badges that reward real learning."], ["Compete", "Weekly class leaderboards that are fair to beginners."]].map(([t, d]) => <div key={t} className="card"><div className="font-black text-lg">{t}</div><p className="text-muted">{d}</p></div>)}
      </section>
      <footer className="flex items-center gap-3 text-xs text-muted border-t border-line pt-4"><Emblem size={40} /><span>A Xenia class community project. Learning support only, not an official exam or clinical tool. <Link className="underline" href="/privacy">Privacy</Link> · <Link className="underline" href="/terms">Terms</Link></span></footer>
    </main>);
}
