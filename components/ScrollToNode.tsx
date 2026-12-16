"use client";
import { useEffect } from "react";
/** On mount, centre the given element (the lesson you came back from, or your current lesson) in view. */
export function ScrollToNode({ id }: { id: string }) {
  useEffect(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
  }, [id]);
  return null;
}
