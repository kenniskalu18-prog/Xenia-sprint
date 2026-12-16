import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { Bee } from "@/components/Bee";
import { Emblem, Wordmark } from "@/components/Brand";
import { BRAND } from "@/lib/brand";

export default async function Landing() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  if (data?.claims) redirect("/learn");
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="flex items-center justify-between max-w-5xl w-full mx-auto px-5 h-16"><Wordmark /><Link href="/login" className="btn !min-h-10 !px-4">Sign in</Link></header>
      <main id="main" className="flex-1 max-w-5xl w-full mx-auto px-5 py-6 grid md:grid-cols-2 gap-6 md:gap-12 items-center">
        <div className="flex justify-center md:order-2"><Bee pose="hero" size={380} /></div>
        <div className="space-y-6 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl leading-[1.1]">Study medicine one <span className="bg-gold px-2 rounded-xl">sprint</span> at a time.</h1>
          <p className="text-lg text-muted font-semibold">{BRAND.tagline} Short lessons, instant explanations, streaks and friendly weekly leaderboards for Anatomy, Physiology and Biochemistry.</p>
          <div className="flex flex-col gap-3 max-w-xs mx-auto md:mx-0">
            <Link href="/signup" className="btn btn-gold !min-h-14 !text-base">Get started</Link>
            <Link href="/login" className="btn !min-h-14 !text-base !text-info">I already have an account</Link>
          </div>
        </div>
      </main>
      <section className="border-t-2 border-line">
        <div className="max-w-5xl mx-auto px-5 py-8 grid sm:grid-cols-3 gap-4 text-center">
          {[["📚", "Learn", "Bite-size lessons and MCQs with an explanation for every answer."], ["🔥", "Grow", "XP, daily streaks and badges that reward real learning."], ["🏆", "Compete", "Weekly class leaderboards that are fair to beginners."]].map(([e, t, d]) => (
            <div key={t} className="space-y-1"><div className="text-4xl" aria-hidden>{e}</div><div className="text-xl font-black">{t}</div><p className="text-muted font-semibold text-sm">{d}</p></div>))}
        </div>
      </section>
      <footer className="flex items-center justify-center gap-3 text-xs text-muted font-semibold border-t-2 border-line px-5 py-4"><Emblem size={36} /><span>A Xenia class community project. Learning support only, not an official exam or clinical tool. <Link className="underline" href="/privacy">Privacy</Link> · <Link className="underline" href="/terms">Terms</Link></span></footer>
    </div>);
}
