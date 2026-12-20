"use client";
import { useState } from "react";
import { Icon } from "@/components/Icons";

/** Invite a friend: opens the phone's share sheet with an invite link that connects you both, or copies the link. */
export function InviteFriends({ username, name }: { username: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const go = async () => {
    const url = `${window.location.origin}/invite/${username}`;
    const text = `Follow ${name.split(" ")[0]} on Xenia Sprint and let's build a Friend Streak.`;
    try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url }); return; } } catch { /* cancelled */ }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };
  return (<button type="button" onClick={go} className="btn btn-theme w-full !min-h-14 !text-base inline-flex items-center justify-center gap-2"><Icon name="share" size={22} />{copied ? "Link copied" : "INVITE A FRIEND"}</button>);
}
