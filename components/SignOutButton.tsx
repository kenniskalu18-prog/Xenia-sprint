"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Mascot } from "@/components/Mascot";
import { signOut } from "@/app/(auth)/actions";

/** Sign out, with a confirmation first so it is never an accident. */
export function SignOutButton() {
  const [ask, setAsk] = useState(false); const [busy, setBusy] = useState(false);
  return (<>
    <button type="button" className="btn w-full !text-bad" onClick={() => setAsk(true)}>Sign out</button>
    {ask && createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Sign out" onClick={() => setAsk(false)}>
      <div className="confirm-sheet" onClick={(e) => e.stopPropagation()}>
        <Mascot name="stetho" size={120} motion="bob" />
        <h3 className="text-xl font-black">Sign out of Xenia Sprint?</h3>
        <p className="text-sm font-semibold text-muted">Your progress and streak are saved. You will need your email and password to come back.</p>
        <form action={signOut} onSubmit={() => { setBusy(true); try { localStorage.removeItem("xs-device-claimed"); } catch { /* ignore */ } }} className="grid w-full gap-2">
          <button type="submit" disabled={busy} className="btn btn-bad w-full !min-h-12">{busy ? "Signing out..." : "Yes, sign out"}</button>
          <button type="button" className="btn w-full !min-h-12" onClick={() => setAsk(false)}>Stay signed in</button></form>
      </div></div>, document.body)}
  </>);
}
