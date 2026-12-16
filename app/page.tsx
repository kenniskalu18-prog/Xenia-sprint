import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { Bee } from "@/components/Bee";
import { Emblem, Wordmark } from "@/components/Brand";
import { Icon, type IconName } from "@/components/Icons";
import { LeagueShield } from "@/components/LeagueShield";
import { LEAGUES } from "@/lib/league";
import { THEMES } from "@/lib/theme";
import { BRAND } from "@/lib/brand";

const SUBJECTS: { slug: keyof typeof THEMES; name: string; blurb: string; icon: IconName }[] = [
  { slug: "anatomy", name: "Anatomy", blurb: "Bones, muscles, nerves and vessels, region by region, with labelled figures.", icon: "book" },
  { slug: "physiology", name: "Physiology", blurb: "How the body works, from the cell membrane to the heart and circulation.", icon: "heart" },
  { slug: "biochemistry", name: "Biochemistry", blurb: "Amino acids, carbohydrates, lipids and the chemistry behind them.", icon: "flask" },
];
const STEPS: { icon: IconName; title: string; text: string; c1: string; c2: string }[] = [
  { icon: "book", c1: "#4FC3F7", c2: "#1899D6", title: "Learn in short lessons", text: "Bite-size notes with real class figures, so you can finish one between lectures." },
  { icon: "target", c1: "#8BE04A", c2: "#58A700", title: "Practise with questions", text: "Multiple-choice and diagram questions, with an explanation for every answer." },
  { icon: "fire", c1: "#FFB84D", c2: "#F97316", title: "Build the habit", text: "Daily streaks, XP and badges reward steady revision, not last-minute cramming." },
];

export default async function Landing() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  if (data?.claims) redirect("/learn");
  return (
    <div className="lp min-h-dvh flex flex-col">
      <header className="lp-nav">
        <div className="max-w-5xl w-full mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 whitespace-nowrap shrink-0"><Emblem size={36} flat /><span className="hidden min-[430px]:inline"><Wordmark /></span></Link>
          <nav className="flex items-center gap-1 whitespace-nowrap"><Link href="/login" className="lp-link">Sign in</Link><Link href="/signup" className="btn btn-gold !min-h-10 !px-4 !text-xs">Get started</Link></nav>
        </div>
      </header>

      <main id="main" className="flex-1">
        {/* HERO */}
        <section className="lp-hero">
          <div className="max-w-5xl mx-auto px-5 pt-10 pb-14 md:pt-16 md:pb-20 grid md:grid-cols-[1.1fr_.9fr] gap-10 items-center">
            <div className="space-y-6 text-center md:text-left">
              <h1 className="lp-h1">Study medicine one <span className="lp-hl">sprint</span> at a time.</h1>
              <p className="lp-sub">{BRAND.tagline} Short lessons, instant explanations, streaks and friendly leaderboards for Anatomy, Physiology and Biochemistry.</p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto md:mx-0">
                <Link href="/signup" className="btn btn-gold !min-h-14 !text-base sm:flex-1">Get started</Link>
                <Link href="/login" className="btn !min-h-14 !text-base sm:flex-1">Sign in</Link>
              </div>
              <ul className="lp-trust" aria-label="Highlights">
                <li><Icon name="check" size={16} />Explanation for every answer</li>
                <li><Icon name="check" size={16} />Works on your phone</li>
                <li><Icon name="check" size={16} />Learning support only</li>
              </ul>
            </div>
            <div className="lp-stage" aria-hidden>
              <div className="lp-glow" />
              <Bee pose="hero" size={340} />
              <span className="lp-chip c1"><Icon name="fire" size={18} />Streak</span>
              <span className="lp-chip c2"><Icon name="bolt" size={18} />XP</span>
              <span className="lp-chip c3"><Icon name="heart" size={18} />Hearts</span>
            </div>
          </div>
        </section>

        {/* SUBJECTS */}
        <section className="py-12" aria-labelledby="subj">
          <div className="max-w-5xl mx-auto px-5"><p className="lp-eyebrow">The first cohort</p><h2 id="subj" className="lp-h2">Three subjects. One streak.</h2></div>
          <div className="snap-row lp-row" role="region" aria-label="Subjects" tabIndex={0}>
            {SUBJECTS.map((s) => { const t = THEMES[s.slug]; return (
              <article key={s.slug} className="lp-subj">
                <div className="lp-art" style={{ background: `linear-gradient(150deg, ${t.hi} -30%, ${t.t} 40%, ${t.d} 105%)` }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/landing/${s.slug}.webp`} alt={`${s.name}`} loading="eager" decoding="async" /></div>
                <div className="lp-subj-body"><span className="lp-tag" style={{ background: t.s, color: t.deep }}><Icon name={s.icon} size={14} />{s.name}</span><p>{s.blurb}</p></div>
              </article>); })}
            <article className="lp-subj lp-subj-more"><span className="lp-subj-ico"><Icon name="plus" size={28} /></span><h3 className="text-xl mt-auto">More soon</h3><p className="text-sm font-bold text-muted leading-snug">New subjects arrive as the class grows.</p></article>
          </div>
        </section>

        {/* STEPS */}
        <section className="max-w-5xl mx-auto px-5 pb-12" aria-labelledby="how">
          <p className="lp-eyebrow">How it works</p><h2 id="how" className="lp-h2">Short, rewarding, repeatable.</h2>
          <ol className="grid md:grid-cols-3 gap-4 mt-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="lp-step">
                <span className="lp-step-ico" style={{ background: `linear-gradient(160deg, ${s.c1}, ${s.c2})`, borderBottomColor: s.c2, boxShadow: `0 10px 18px -8px ${s.c2}` }}><Icon name={s.icon} size={30} /></span>
                <span className="lp-step-n">0{i + 1}</span>
                <h3 className="text-lg font-black">{s.title}</h3>
                <p className="text-sm text-muted font-semibold leading-relaxed">{s.text}</p>
              </li>))}
          </ol>
        </section>

        {/* LEAGUES */}
        <section className="max-w-5xl mx-auto px-5 pb-14" aria-labelledby="lg">
          <div className="lp-leagues">
            <div className="space-y-2 text-center md:text-left md:max-w-xs">
              <p className="lp-eyebrow !text-gold-deep">Leagues</p>
              <h2 id="lg" className="lp-h2 !mt-0">Climb from Bronze to Diamond.</h2>
              <p className="text-sm font-semibold text-muted">Every lesson and quiz earns XP that moves you up the ladder.</p>
            </div>
            <ol className="lp-ladder" aria-label="League tiers">
              {LEAGUES.map((l) => (<li key={l.key}><LeagueShield league={l} size={64} /><span>{l.name}</span></li>))}
            </ol>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="lp-final">
          <div className="max-w-xl mx-auto px-5 py-14 text-center space-y-5">
            <div className="flex justify-center"><Bee pose="welcome" size={120} /></div>
            <h2 className="text-3xl md:text-4xl leading-tight">Ready for your first sprint?</h2>
            <p className="font-semibold text-muted">Sign up with the class code and start your streak today.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/signup" className="btn btn-gold !min-h-14 !text-base sm:min-w-48">Get started</Link>
              <Link href="/login" className="btn !min-h-14 !text-base sm:min-w-48">I have an account</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="max-w-5xl mx-auto px-5 py-6 flex flex-col sm:flex-row items-center gap-3 sm:justify-between text-xs text-muted font-semibold text-center sm:text-left">
          <span className="flex items-center gap-2.5"><Emblem size={44} flat />A Xenia class community project. Learning support only, not an official exam or clinical tool.</span>
          <span className="flex gap-4"><Link className="underline" href="/help">Help</Link><Link className="underline" href="/privacy">Privacy</Link><Link className="underline" href="/terms">Terms</Link></span>
        </div>
      </footer>
    </div>);
}
