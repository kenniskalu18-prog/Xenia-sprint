import Link from "next/link";
export const metadata = { title: "Help & FAQ" };
export default function Help() {
  return (<main id="main" className="max-w-2xl mx-auto p-6 prose-lesson space-y-2">
    <p><Link href="/" className="underline">← Home</Link></p><h1 className="text-3xl font-black">Help &amp; FAQ</h1>
    <h2>How is XP earned?</h2><p>Lesson completion, first-time correct answers, quiz completion, a perfect first attempt, and finishing a unit. Each is awarded once, so retries and refreshes never add XP. XP is not an exam score.</p>
    <h2>How do streaks work?</h2><p>Finish at least one lesson on a calendar day in Africa/Lagos time to extend your streak. Miss a day and it restarts, unless a streak freeze covers it.</p>
    <h2 id="ranking">How is the leaderboard ranked?</h2><p>The weekly league is ordered by XP, and XP is what moves you up or down a league. Your average answer time shows beside it.</p>
    <p>The monthly top 3 is ranked on three things: XP, accuracy and speed. Accuracy and speed count only the first time you ever answer a question, so repeating a quiz does not improve them. Your XP counts half on its own; accuracy adds up to 30% more and speed up to 20% more. You need 20 first-time answers to get the full benefit.</p>
    <p>The top 3 each month win ₦10,000, ₦7,000 and ₦5,000 cash, plus their plan rewards. To win a monthly prize your account must be at least 2 weeks old, you must be on a paid plan when the month ends, and you must stay on the General leaderboard all month. You may hide on at most 3 days of a month; hide on a fourth day and you cannot win that month.</p>
    <h2>How do I earn more XP on a quiz?</h2><p>On your first attempt: answer quickly (up to 10 XP for speed), get everything right without leaving (perfect bonus), and finish in one go without leaving or being sent back (5 XP for endurance).</p>
    <h2>Why can&apos;t I open a lesson?</h2><p>Some lessons unlock after a prerequisite. You also need to be enrolled in the course. You do not need a class: classes only add a class leaderboard.</p>
    <h2>Can I get a refund?</h2><p>Only if you were charged twice, did not receive what you paid for, or were charged after switching automatic renewal off. See the Terms, and tell us within 7 days.</p>
    <h2>How do I contact you?</h2><p>Open Settings, then Feedback.</p>
    <h2>I think a question is wrong</h2><p>Use &ldquo;Flag this question&rdquo; after you answer. A moderator will review it.</p></main>);
}
