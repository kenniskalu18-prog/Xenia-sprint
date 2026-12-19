"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar, AVATAR_POSES, splitAv } from "@/components/Avatar";
import { Bee } from "@/components/Bee";
import { Mascot, CHAR_NAMES } from "@/components/Mascot";
import { Icon } from "@/components/Icons";
import { Notice } from "@/components/ui";

async function squareJpeg(file: File, px = 256): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas"); c.width = c.height = px;
  c.getContext("2d")!.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, px, px);
  return await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("encode"))), "image/jpeg", 0.85));
}

export function AvatarEditor({ uid, avatar, name, picker = true }: { uid: string; avatar: string; name: string; picker?: boolean }) {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "bad"; text: string } | null>(null);
  const [cur, setCur] = useState(avatar);
  const [menu, setMenu] = useState<null | "menu" | "chars">(null);

  async function save(value: string, prev: string) {
    const sb = supabaseBrowser();
    const { frame } = splitAv(prev); const full = frame ? `${value}|${frame}` : value;
    const { error } = await sb.from("profiles").update({ avatar: full }).eq("id", uid);
    if (error) throw error;
    setCur(full);
    const pb = splitAv(prev).base;
    if (/^[0-9a-f-]{36}\//.test(pb) && pb !== value) await sb.storage.from("avatars").remove([pb]);
    router.refresh();
  }
  async function upload(f: File) {
    setMsg(null);
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return setMsg({ kind: "bad", text: "Please choose a JPG, PNG or WebP picture." });
    if (f.size > 15 * 1024 * 1024) return setMsg({ kind: "bad", text: "That picture is too large. Try one under 15 MB." });
    setBusy(true);
    try {
      const blob = await squareJpeg(f);
      const path = `${uid}/${Date.now()}.jpg`;
      const sb = supabaseBrowser();
      const up = await sb.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (up.error) throw up.error;
      await save(path, cur);
      setMsg({ kind: "ok", text: "Profile picture updated." });
    } catch { setMsg({ kind: "bad", text: "Could not update your picture. Try a different image." }); }
    setBusy(false);
  }
  async function pickBee(pose: string) {
    setBusy(true); setMsg(null);
    try { await save(pose ? `bee-${pose}` : "", cur); setMsg({ kind: "ok", text: pose ? "Profile picture updated." : "Picture removed. Your initial shows instead." }); } catch { setMsg({ kind: "bad", text: "Could not update your picture." }); }
    setBusy(false);
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-3">
        <div className="relative"><Avatar avatar={cur} name={name} size={120} />
          <button type="button" onClick={() => setMenu("menu")} disabled={busy} aria-label="Edit profile picture"
            className="absolute -bottom-1 -right-1 grid place-items-center size-11 rounded-full bg-gold text-ink border-4 border-white shadow-[0_3px_0_var(--color-gold-dark)]"><Icon name="camera" size={22} /></button></div>
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose picture file" onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} />
      </div>
      {menu && <div className="fixed inset-0 z-[90] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Edit profile picture" style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setMenu(null)}>
        <div className="mx-auto w-full max-w-md rounded-t-3xl bg-paper px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-2" onClick={(e) => e.stopPropagation()}>
          {menu === "menu" ? (<>
            <button type="button" className="btn w-full !min-h-14" onClick={() => { setMenu(null); file.current?.click(); }}>Upload photo</button>
            {picker && <button type="button" className="btn w-full !min-h-14" onClick={() => setMenu("chars")}>Choose a character</button>}
            {splitAv(cur).base && <button type="button" className="btn w-full !min-h-14 text-bad" onClick={() => { setMenu(null); void pickBee(""); }}>Remove photo</button>}
            <button type="button" className="w-full py-3 font-black text-muted" onClick={() => setMenu(null)}>Cancel</button></>)
          : (<><div className="font-black text-center">Choose a character</div>
            <div className="grid grid-cols-4 gap-2 max-h-[55vh] overflow-y-auto">
              {[...AVATAR_POSES, ...CHAR_NAMES].map((p) => (
                <button key={p} type="button" disabled={busy} onClick={() => { setMenu(null); void pickBee(p); }} aria-label={`Use ${p}`} aria-pressed={splitAv(cur).base === `bee-${p}`}
                  className={`aspect-square w-full rounded-2xl border-2 grid place-items-center overflow-hidden ${splitAv(cur).base === `bee-${p}` ? "border-gold bg-gold-soft" : "border-line"}`}>{(CHAR_NAMES as string[]).includes(p) ? <Mascot name={p as never} size={60} label="" still /> : <Bee pose={p as never} size={72} label="" still />}</button>))}
            </div>
            <button type="button" className="w-full py-3 font-black text-muted" onClick={() => setMenu("menu")}>Back</button></>)}
        </div></div>}
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
    </div>);
}
