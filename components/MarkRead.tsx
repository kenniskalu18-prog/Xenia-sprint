"use client";
import { useEffect } from "react";
import { markNotificationsReadAction } from "@/app/(app)/actions";
/** Marks everything read a couple of seconds after you open the page, so the new ones are still highlighted when you arrive. */
export function MarkRead() { useEffect(() => { const t = setTimeout(() => { void markNotificationsReadAction().then(() => window.dispatchEvent(new CustomEvent("xs-notif-count", { detail: 0 }))); }, 2500); return () => clearTimeout(t); }, []); return null; }
