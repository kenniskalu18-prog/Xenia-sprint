import Link from "next/link";
export const metadata = { title: "Help & FAQ" };
export default function Help() {
  return (<main id="main" className="max-w-2xl mx-auto p-6 prose-lesson space-y-2">
    <p><Link href="/" className="underline">← Home</Link></p><h1 className="text-3xl font-black">Help &amp; FAQ</h1>
    <h2>How is XP earned?</h2><p>Lesson completion, first-time correct answers, quiz completion, a perfect first attempt, and finishing a unit. Each is awarded once, so retries and refreshes never add XP. XP is not an exam score.</p>
    <h2>How do streaks work?</h2><p>Finish at least one lesson on a calendar day in Africa/Lagos time to extend your streak. Miss a day and it restarts.</p>
    <h2>How is the leaderboard ranked?</h2><p>By XP for the period. Ties are broken by quiz accuracy, then by who reached their XP first. The weekly board resets Monday 00:00 (Africa/Lagos). You can hide yourself in Profile.</p>
    <h2>Why can&apos;t I open a lesson?</h2><p>Some lessons unlock after a prerequisite. You also need to be enrolled in the course. You do not need a class: classes only add a class leaderboard.</p>
    <h2>I think a question is wrong</h2><p>Use &ldquo;Flag this question&rdquo; after you answer. A moderator will review it.</p></main>);
}
