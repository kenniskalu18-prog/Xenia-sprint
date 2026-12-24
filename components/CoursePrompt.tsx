"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { STUDY_COURSES as COURSES } from "@/lib/studyCourses";

/** Everyone says what course they are on, once. It is private: only the person can read it back. */
export function CoursePrompt({ userId }: { userId: string }) {
  const [ask, setAsk] = useState(false); const [pick, setPick] = useState(""); const [other, setOther] = useState("");
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  useEffect(() => { try { if (Date.now() - Number(localStorage.getItem(`xs-course-later:${userId}`) ?? 0) < 86400000) return; } catch { /* ignore */ } supabaseBrowser().from("user_courses").select("course").eq("user_id", userId).maybeSingle().then(({ data, error }) => { if (!error && !data) setAsk(true); }); }, [userId]);
  if (!ask) return null;
  const course = (pick === "Other" ? other : pick).trim();
  const save = async () => {
    setBusy(true); setMsg("");
    const { error } = await supabaseBrowser().from("user_courses").insert({ user_id: userId, course });
    if (error) { setMsg("Could not save. Check your connection and try again."); setBusy(false); } else setAsk(false);
  };
  return (<div className="fixed inset-0 z-[95] grid place-items-center bg-black/60 p-5" role="dialog" aria-modal="true" aria-labelledby="course-h">
    <div className="w-full max-w-sm space-y-3 rounded-3xl border-2 border-b-4 border-line bg-paper p-5 text-ink">
      <h2 id="course-h" className="text-2xl font-black">What course are you studying?</h2>
      <label className="block"><span className="sr-only">Course</span><select value={pick} onChange={(e) => setPick(e.target.value)} className="w-full min-h-12 rounded-2xl border-2 border-line bg-paper px-3 font-bold">
        <option value="" disabled>Choose your course</option>{COURSES.map((c) => <option key={c}>{c}</option>)}</select></label>
      {pick === "Other" && <label className="block"><span className="sr-only">Your course</span><input value={other} onChange={(e) => setOther(e.target.value)} maxLength={80} placeholder="Type your course" className="w-full min-h-12 rounded-2xl border-2 border-line bg-paper px-3 font-bold" /></label>}
      <button type="button" onClick={save} disabled={busy || course.length < 2} className="btn btn-theme w-full">{busy ? "SAVING..." : "SAVE"}</button>
      <button type="button" onClick={() => { try { localStorage.setItem(`xs-course-later:${userId}`, String(Date.now())); } catch { /* ignore */ } setAsk(false); }} className="min-h-11 w-full font-black text-muted">I&apos;ll do this later</button>
      {msg && <p role="alert" className="text-sm font-bold text-bad">{msg}</p>}
    </div>
  </div>);
}
