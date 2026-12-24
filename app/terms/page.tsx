export const metadata = { title: "Terms of Use" };
export default function Terms() {
  return (<main id="main" className="max-w-2xl mx-auto p-6 prose-lesson space-y-3">
    <h1 className="text-3xl font-black">Terms of Use</h1>
    <p className="text-sm font-bold text-muted">Xenia Sprint. All rights reserved.</p>

    <h2 className="text-xl font-black">Ownership</h2>
    <p>Xenia Sprint, including its name, logo, mascots, artwork, design, software, questions, notes, flashcards and all other content, is owned by Xenia Sprint and protected by copyright and trademark law. &copy; {new Date().getFullYear()} Xenia Sprint. All rights reserved.</p>

    <h2 className="text-xl font-black">What you may and may not do</h2>
    <ul><li>You may use the app for your own personal study.</li>
      <li>You may not copy, reproduce, scrape, download in bulk, redistribute, resell, host, publish or build a similar service from the app or any part of its content, design or code.</li>
      <li>You may not share your account, or use bots or scripts to collect content or to gain XP, streaks or badges.</li>
      <li>You may not reverse engineer the app, or remove any copyright or ownership notice.</li>
      <li>Do not share quiz answers during live challenges. Accounts may be paused or removed for abuse.</li></ul>

    <h2 className="text-xl font-black">Study content</h2>
    <ul><li>Xenia Sprint is a learning-support tool. It is not an official examination system, not clinical decision support, and not a substitute for lectures, textbooks or lecturers.</li>
      <li>Notes and questions are written to help you revise. Unless a lecturer is named as the source, they have not been verified by a lecturer. Check important facts against your lectures and textbooks.</li>
      <li>XP, streaks, leagues and badges are motivation, not academic grades.</li></ul>

    <h2 className="text-xl font-black">Your account</h2>
    <p>You are responsible for what happens on your account. We may change, pause or end the service or an account at any time. See the Privacy page for how your information is used.</p>

    <h2 className="text-xl font-black">Paid plans</h2>
    <p>New accounts get a free trial of 1 week. After that the app stays open in free mode (the first lesson of every topic and 10 questions a day) and a paid plan is needed for the rest. If a friend joins with your code and pays for a plan, you get 20% of one month off your next payment, five such friends give a free month, and the friend gets the same 20% off their first payment. Referral rewards have no cash value. If automatic renewal is on, the card you paid with is charged the plan price each time the plan ends, until you switch renewal off or remove the card on the Plans page. Switching it off keeps your access until the end of the time already paid for.</p>

    <h2 className="text-xl font-black">Refunds</h2>
    <p>Payments for plans and diamonds are not refundable, except where you were charged twice for the same thing, you were charged and did not receive what you paid for, or you were charged for a renewal after you had switched automatic renewal off. Tell us within 7 days of the charge. If your case is accepted, the money goes back to the card or account you paid with.</p>

    <h2 className="text-xl font-black">Contact us</h2>
    <p>In the app, open Settings and then Feedback. Include the date and amount if it is about a payment. Never send your card number or PIN.</p>

    <h2 className="text-xl font-black">Trademark and permission</h2>
    <p>&ldquo;Xenia Sprint&rdquo; and its bee mascots are trademarks of the owner. No licence or permission is given to use them without written permission from the owner.</p>
  </main>);
}
