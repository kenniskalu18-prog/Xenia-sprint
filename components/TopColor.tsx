"use client";
import { useEffect } from "react";

/** Gives the phone's top bar this page's colour (through the shared top strip and the browser theme colour), and puts it back when the page is left. */
export function TopColor({ name }: { name: "orange" }) {
  useEffect(() => { const h = document.documentElement; h.setAttribute("data-top", name); return () => h.removeAttribute("data-top"); }, [name]);
  return null;
}
