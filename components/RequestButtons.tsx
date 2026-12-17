"use client";
import { useState, useTransition } from "react";
import { answerRequestAction } from "@/app/(app)/actions";

export function RequestButtons({ id }: { id: string }) {
  const [p, start] = useTransition(); const [done, setDone] = useState<string | null>(null);
  if (done) return <span className="text-sm font-black text-muted">{done}</span>;
  const go = (ok: boolean) => start(async () => { const r = await answerRequestAction(id, ok); if (r.ok) setDone(ok ? "Accepted" : "Declined"); });
  return <span className="flex gap-2"><button className="btn btn-gold !py-2 !px-4" disabled={p} onClick={() => go(true)}>Accept</button><button className="btn !py-2 !px-4" disabled={p} onClick={() => go(false)}>Decline</button></span>;
}
