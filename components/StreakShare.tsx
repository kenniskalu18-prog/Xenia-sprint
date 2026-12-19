"use client";
import { useState } from "react";
import { Icon } from "@/components/Icons";
import { Wordmark } from "@/components/Brand";
import { ShareSheet } from "@/components/AnswerExtras";

/** Share button for the streak page: the streak card is sent as a picture, with the text and your profile link underneath. */
export function StreakShare({ streak, username }: { streak: number; username: string }) {
  const [open, setOpen] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/u/${username}` : `/u/${username}`;
  return (<>
    <button type="button" aria-label="Share your streak" onClick={() => setOpen(true)} className="text-info"><Icon name="share" size={24} /></button>
    {open && <ShareSheet bare onClose={() => setOpen(false)} label="Share your streak" text={`I am on a ${streak} day streak on Xenia Sprint. Follow me:`} url={url}>
      <div className="mx-auto w-full rounded-3xl p-6 shadow-xl space-y-2 text-center" style={{ backgroundColor: "#ffffff", color: "#111111" }}>
        <div className="grid place-items-center"><Wordmark height={30} /></div>
        <div className="grid place-items-center py-2" style={{ color: "#FF9600" }}><Icon name="fire" size={110} /></div>
        <div className="text-7xl font-black leading-none" style={{ color: "#FF9600" }}>{streak}</div>
        <div className="text-xl font-black" style={{ color: "#FF9600" }}>day streak</div>
        <div className="flex justify-between text-xs font-bold pt-3" style={{ color: "#777777" }}><span>@{username}</span><span>{new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span></div>
      </div>
    </ShareSheet>}
  </>);
}
