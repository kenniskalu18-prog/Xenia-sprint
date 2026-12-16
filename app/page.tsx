import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { Bee } from "@/components/Bee";
import { Emblem } from "@/components/Brand";
import { BRAND } from "@/lib/brand";

export default async function Landing() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  if (data?.claims) redirect("/learn");
  return (
    <main id="main" className="lp lp-one">
      <div className="lp-one-top"><Emblem size={34} flat /></div>
      <div className="lp-one-mid">
        <div className="lp-one-bee" aria-hidden><div className="lp-glow" /><Bee pose="hero" size={230} /></div>
        <h1 className="lp-one-h1">Xenia <span className="lp-hl">Sprint</span></h1>
        <p className="lp-one-sub">{BRAND.tagline} Short lessons for Anatomy, Physiology and Biochemistry.</p>
        <div className="lp-one-cta">
          <Link href="/signup" className="btn btn-gold !min-h-14 !text-base">Create account</Link>
          <Link href="/login" className="btn !min-h-14 !text-base">I have an account</Link>
        </div>
      </div>
      <footer className="lp-one-foot">
        <Link href="/help">Help</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
      </footer>
    </main>);
}
