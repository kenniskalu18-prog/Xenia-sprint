export const metadata = { title: "Privacy notice" };
export default function Privacy() {
  return (<main id="main" className="max-w-2xl mx-auto p-6 prose-lesson space-y-2">
    <h1 className="text-3xl font-black">Privacy notice</h1>
    <h2>What we collect</h2><ul><li>Your sign-in email (used only to authenticate you).</li><li>A display name you choose, optional avatar, your class cohort and course enrolments.</li><li>Learning activity: lesson completions, quiz answers, XP, streaks and badges.</li></ul>
    <h2>What classmates can see</h2><p>Your name and avatar, XP, league, quiz accuracy and answer speed on leaderboards, and your school if you choose to show it. Never your email or your course. You can hide yourself from leaderboards in Profile.</p>
    <h2>Phone number</h2><p>We ask for your phone number so we can reach you if you win a prize or need help with your account. Only Xenia Sprint administrators can see it.</p>
    <h2>What we do not collect</h2><p>No matriculation numbers or bank details. Payments are handled by Paystack: we never see your PIN or full card number. We keep a record of what you paid and, for automatic renewal, the card type, last 4 digits, expiry date and a Paystack token used to charge it.</p>
    <h2>Who can see more</h2><p>Course administrators can see display names, enrolments and aggregate performance to run the class. Administrative actions are recorded in an audit log.</p>
    <h2>Your choices</h2><p>Ask a course administrator to pause your account, or <a className="underline" href="/delete-account">request that your account and learning data be deleted</a>.</p></main>);
}
