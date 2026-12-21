"use client";
import { useState, type ReactNode } from "react";
import { Mascot } from "@/components/Mascot";

const SEM = ["First", "Second", "Third"];

/** Coming-soon card shared by every place a semester can be empty. */
export function SemesterSoon({ sem }: { sem: number }) {
  return (
    <div className="card text-center py-10 space-y-3">
      <div className="flex justify-center"><Mascot name="blitz" size={120} motion="bob" /></div>
      <h2 className="text-xl">{SEM[sem - 1]} semester is coming soon</h2>
      <p className="text-sm font-semibold text-muted max-w-xs mx-auto">We are still building the {SEM[sem - 1].toLowerCase()} semester courses. Start with the first semester while you wait.</p>
    </div>
  );
}

/** Splits a list of courses into First, Second and Third semester tabs. `panels[i]` is the content for semester i+1, or null when empty. */
export function SemesterTabs({ panels }: { panels: (ReactNode | null)[] }) {
  const firstFull = Math.max(0, panels.findIndex((p) => p != null));
  const [sem, setSem] = useState(firstFull + 1);
  return (
    <div className="space-y-4">
      <div className="seg" role="tablist" aria-label="Semester">
        {[1, 2, 3].map((n) => <button key={n} type="button" role="tab" aria-selected={sem === n} className={sem === n ? "on" : ""} onClick={() => setSem(n)}>{SEM[n - 1]}<span className="hidden sm:inline"> semester</span></button>)}
      </div>
      {panels[sem - 1] ?? <SemesterSoon sem={sem} />}
    </div>
  );
}
