"use client";
import { useActionState } from "react";
import { sendFeedbackAction } from "@/app/(app)/actions";
import { Notice } from "@/components/ui";

export function FeedbackForm() {
  const [st, run, pending] = useActionState(sendFeedbackAction, undefined);
  if (st?.ok) return <Notice kind="ok">Thank you. We read every message.</Notice>;
  return (<form action={run} className="set-card space-y-3">
    <label className="label" htmlFor="fb">Tell us what to improve</label>
    <textarea id="fb" name="message" required minLength={3} maxLength={2000} rows={6} className="input" placeholder="What is working, what is not, what should we add?" />
    {st?.error && <Notice kind="bad">{st.error}</Notice>}
    <button className="btn btn-gold w-full" disabled={pending}>{pending ? "Sending…" : "Send"}</button>
  </form>);
}
