import Link from "next/link";
import { Icon } from "@/components/Icons";
import { FeedbackForm } from "@/components/FeedbackForm";

export const metadata = { title: "Feedback" };
export default function Feedback() {
  return (<div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/settings" aria-label="Back to settings" className="grid place-items-center size-10 rounded-xl border-2 border-line text-muted hover:bg-snow"><Icon name="back" size={20} /></Link>
        <h1 className="text-2xl">Feedback</h1>
      </div>
      <FeedbackForm />
    </div>);
}
