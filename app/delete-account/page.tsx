import Link from "next/link";
export const metadata = { title: "Delete your account" };
export default function DeleteAccount() {
  return (<main id="main" className="max-w-2xl mx-auto p-6 prose-lesson space-y-2">
    <h1 className="text-3xl font-black">Delete your Xenia Sprint account</h1>
    <ol><li><Link className="underline" href="/login">Sign in</Link>. If you have forgotten your password, reset it from the sign-in screen.</li><li>Open <Link className="underline" href="/settings/feedback">Settings, then Feedback</Link>.</li><li>Send the message: Delete my account.</li></ol>
    <h2>What is deleted</h2><p>Your sign-in, name, picture, progress, XP, streak and notes. An administrator deletes them within 30 days.</p>
    <h2>What is kept</h2><p>Payment records that the law requires us to keep, and backups until they expire.</p>
  </main>);
}
