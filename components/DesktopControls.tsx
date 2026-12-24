"use client";
import { useEffect } from "react";

/** Laptop and PC extras: the mouse wheel moves side-scrolling rows, and quizzes can be answered from the keyboard. */
export function DesktopControls() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let pageWheelAt = 0, stepAt = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      let el = e.target as HTMLElement | null;
      for (; el && el !== document.body; el = el.parentElement) {
        const s = getComputedStyle(el);
        if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 4) { el = null; break; }
        if (/(auto|scroll)/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 4) break;
      }
      const now = Date.now(), dir = Math.sign(e.deltaY);
      // A page that is already scrolling is left alone when a row passes under the pointer.
      const canMove = el && el !== document.body && (dir > 0 ? el.scrollLeft + el.clientWidth < el.scrollWidth - 2 : el.scrollLeft > 2);
      if (!el || !canMove || now - pageWheelAt < 250) { pageWheelAt = now; return; }
      e.preventDefault();
      if (getComputedStyle(el).scrollSnapType.includes("mandatory")) {
        if (now - stepAt < 300) return;
        stepAt = now;
        const item = el.firstElementChild as HTMLElement | null;
        el.scrollBy({ left: dir * Math.max(item?.offsetWidth ?? 0, 240), behavior: "smooth" });
      } else el.scrollLeft += e.deltaY;
    };
    const shown = (b: Element) => !(b as HTMLButtonElement).disabled && (b as HTMLElement).offsetParent !== null;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "Enter") {
        const go = [...document.querySelectorAll("[data-enter]")].find(shown) as HTMLElement | undefined;
        if (go) { e.preventDefault(); go.click(); }
        return;
      }
      const k = e.key.toUpperCase(), letter = /^[1-6]$/.test(k) ? "ABCDEF"[+k - 1] : /^[A-F]$/.test(k) ? k : null;
      if (!letter) return;
      const pick = [...document.querySelectorAll("button")].find((b) => shown(b) && (b.dataset.choice === letter || b.querySelector(":scope > span.size-7")?.textContent === letter));
      if (pick) { e.preventDefault(); pick.click(); }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("wheel", onWheel); window.removeEventListener("keydown", onKey); };
  }, []);
  return null;
}
