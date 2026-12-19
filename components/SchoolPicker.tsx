"use client";
import { SCHOOLS } from "@/lib/schools";

/** School dropdown with an "Other" box and a switch for showing it on leaderboards. Controlled by the parent. */
export function SchoolPicker({ school, other, show, onSchool, onOther, onShow }: { school: string; other: string; show: boolean; onSchool: (v: string) => void; onOther: (v: string) => void; onShow: (v: boolean) => void }) {
  return (<div className="space-y-3">
    <label className="block"><span className="sr-only">School</span>
      <select value={school} onChange={(e) => onSchool(e.target.value)} className="input !text-base w-full" aria-label="Your school">
        <option value="">Choose your school</option>{SCHOOLS.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
    {school === "Other" && <input value={other} onChange={(e) => onOther(e.target.value)} maxLength={80} className="input w-full" placeholder="Type your school" aria-label="Your school name" />}
    <label className="flex items-center gap-3 font-bold text-sm"><input type="checkbox" checked={show} onChange={(e) => onShow(e.target.checked)} className="size-5 accent-[var(--color-info)]" />Show my school under my name on leaderboards</label>
  </div>);
}
export const schoolValue = (school: string, other: string) => (school === "Other" ? other.trim() : school);
