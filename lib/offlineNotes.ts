"use client";
// Notebooks that keep working with no internet. Every read is copied to this phone; every write made offline is kept in a queue
// and sent when the connection returns. Only the two note tables go through here; everything else uses the normal client.
import { supabaseBrowser } from "@/lib/supabase/client";

type Table = "notes" | "note_books";
type Row = Record<string, unknown> & { id: string };
type F = { k: string; t: "eq" | "in"; v: unknown };
type Op = { table: Table; op: "insert" | "update" | "delete"; payload?: unknown; filters: F[] };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Res = { data: any; error: { message: string } | null };

const DB = "xenia-notes", STORES = ["notes", "note_books"] as const;
function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { const db = r.result; for (const s of STORES) db.createObjectStore(s, { keyPath: "id" }); db.createObjectStore("outbox", { autoIncrement: true }); db.createObjectStore("kv"); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
}
const fin = (t: IDBTransaction) => new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); t.onabort = () => no(t.error); });
const req = <T,>(q: IDBRequest<T>) => new Promise<T>((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
async function rows(t: Table): Promise<Row[]> { const db = await open(); const r = await req(db.transaction(t).objectStore(t).getAll()); db.close(); return r as Row[]; }
async function putRows(t: Table, rs: Row[], dropIds: string[] = []) { const db = await open(); const tx = db.transaction(t, "readwrite"); const o = tx.objectStore(t); for (const id of dropIds) o.delete(id); for (const r of rs) o.put(r); await fin(tx); db.close(); }
async function dropRows(t: Table, ids: string[]) { if (!ids.length) return; await putRows(t, [], ids); }
async function outbox(): Promise<{ key: IDBValidKey; op: Op }[]> {
  const db = await open(); const o = db.transaction("outbox").objectStore("outbox");
  const out: { key: IDBValidKey; op: Op }[] = [];
  await new Promise<void>((ok, no) => { const c = o.openCursor(); c.onsuccess = () => { const cur = c.result; if (!cur) return ok(); out.push({ key: cur.key, op: cur.value as Op }); cur.continue(); }; c.onerror = () => no(c.error); });
  db.close(); return out;
}
async function enqueue(op: Op) {
  const db = await open(); const tx = db.transaction("outbox", "readwrite"); const o = tx.objectStore("outbox");
  // A page being typed into saves again and again: keep one queued save per page, with the newest words.
  if (op.op === "update") {
    const same = JSON.stringify(op.filters); const all: { key: IDBValidKey; op: Op }[] = [];
    await new Promise<void>((ok) => { const c = o.openCursor(); c.onsuccess = () => { const cur = c.result; if (!cur) return ok(); all.push({ key: cur.key, op: cur.value as Op }); cur.continue(); }; });
    const hit = all.find((x) => x.op.op === "update" && x.op.table === op.table && JSON.stringify(x.op.filters) === same);
    if (hit) { o.put({ ...hit.op, payload: { ...(hit.op.payload as object), ...(op.payload as object) } }, hit.key); await fin(tx); db.close(); return; }
  }
  o.add(op); await fin(tx); db.close();
}
export async function pendingNotes(): Promise<number> { try { return (await outbox()).length; } catch { return 0; } }

const isNet = (e: { message?: string } | null | undefined) => !!e && /fetch|network|load failed|timeout|offline/i.test(e.message ?? "");
const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); }));

const match = (r: Row, fs: F[]) => fs.every((f) => (f.t === "eq" ? r[f.k] === f.v : (f.v as unknown[]).includes(r[f.k])));
const pick = (r: Row, cols: string) => { if (!cols || cols === "*") return r; const o: Record<string, unknown> = {}; for (const c of cols.split(",").map((x) => x.trim())) if (c) o[c] = r[c]; return o; };

async function applyLocal(o: Op, made?: Row): Promise<Row[]> {
  const all = await rows(o.table); const hit = all.filter((r) => match(r, o.filters));
  if (o.op === "insert") { const rs = (Array.isArray(o.payload) ? o.payload : [o.payload]) as Row[]; await putRows(o.table, rs); return rs; }
  if (o.op === "update") { const rs = hit.map((r) => ({ ...r, ...(o.payload as object), ...(o.table === "notes" && !(o.payload as Row).updated_at ? { updated_at: new Date().toISOString() } : {}) })) as Row[]; await putRows(o.table, rs); return rs; }
  const ids = hit.map((r) => r.id); await dropRows(o.table, ids);
  if (o.table === "note_books" && ids.length) await dropRows("notes", (await rows("notes")).filter((n) => ids.includes(n.book_id as string)).map((n) => n.id));
  void made; return hit;
}

let flushing: Promise<void> | null = null;
/** Send everything queued while offline. Stops quietly if the connection is still down. */
export function flushNotes(): Promise<void> {
  if (flushing) return flushing;
  flushing = (async () => {
    try {
      if (offline()) return;
      const real = supabaseBrowser();
      for (const { key, op } of await outbox()) {
        let q = op.op === "insert" ? real.from(op.table).insert(op.payload as never) : op.op === "update" ? real.from(op.table).update(op.payload as never) : real.from(op.table).delete();
        if (op.op !== "insert") for (const f of op.filters) q = f.t === "eq" ? (q as never as { eq: (k: string, v: unknown) => typeof q }).eq(f.k, f.v) : (q as never as { in: (k: string, v: unknown[]) => typeof q }).in(f.k, f.v as unknown[]);
        const { error } = (await q) as unknown as Res;
        if (isNet(error)) return;   // still offline: keep the queue
        const db = await open(); const tx = db.transaction("outbox", "readwrite"); tx.objectStore("outbox").delete(key); await fin(tx); db.close();   // saved, or refused for good (such as a page deleted elsewhere): either way it leaves the queue
      }
    } catch { /* try again later */ } finally { flushing = null; }
  })();
  return flushing;
}

class Q implements PromiseLike<Res> {
  private op: "select" | "insert" | "update" | "delete" = "select"; private cols = "*"; private payload: unknown; private fs: F[] = []; private ord: { k: string; asc: boolean }[] = []; private lim = 0; private one: 0 | 1 | 2 = 0; private ret = false;
  constructor(private t: Table) {}
  select(c = "*") { if (this.op === "select") this.cols = c; else { this.ret = true; this.cols = c; } return this; }
  insert(p: unknown) { this.op = "insert"; this.payload = p; return this; }
  update(p: unknown) { this.op = "update"; this.payload = p; return this; }
  delete() { this.op = "delete"; return this; }
  eq(k: string, v: unknown) { this.fs.push({ k, t: "eq", v }); return this; }
  in(k: string, v: unknown[]) { this.fs.push({ k, t: "in", v }); return this; }
  order(k: string, o?: { ascending?: boolean }) { this.ord.push({ k, asc: o?.ascending !== false }); return this; }
  limit(n: number) { this.lim = n; return this; }
  single() { this.one = 1; return this; }
  maybeSingle() { this.one = 2; return this; }
  then<A = Res, B = never>(ok?: ((v: Res) => A | PromiseLike<A>) | null, no?: ((e: unknown) => B | PromiseLike<B>) | null) { return this.run().then(ok, no); }

  private shape(rs: Row[]): Res {
    let out = [...rs];
    for (const o of [...this.ord].reverse()) out.sort((a, b) => { const x = String(a[o.k] ?? ""), y = String(b[o.k] ?? ""); return (x < y ? -1 : x > y ? 1 : 0) * (o.asc ? 1 : -1); });
    if (this.lim) out = out.slice(0, this.lim);
    const proj = out.map((r) => pick(r, this.cols));
    if (this.one) return { data: proj[0] ?? null, error: this.one === 1 && !proj[0] ? { message: "No rows" } : null };
    return { data: proj, error: null };
  }
  private async run(): Promise<Res> {
    const t = this.t;
    try {
      if (this.op === "select") {
        if (!offline()) {
          await flushNotes();
          const real = supabaseBrowser(); let q = real.from(t).select(this.cols);
          for (const f of this.fs) q = f.t === "eq" ? q.eq(f.k, f.v as never) : q.in(f.k, f.v as never);
          for (const o of this.ord) q = q.order(o.k, { ascending: o.asc });
          if (this.lim) q = q.limit(this.lim);
          const r = (await (this.one === 1 ? q.single() : this.one === 2 ? q.maybeSingle() : q)) as unknown as Res;
          if (!r.error) {
            const list = (Array.isArray(r.data) ? r.data : r.data ? [r.data] : []) as Row[];
            const full = this.cols === "*" || this.cols.split(",").map((x) => x.trim()).includes("id");
            if (full && list.every((x) => x.id)) {
              // Keep the phone's copy in step with the server, including pages deleted elsewhere.
              const whole = this.one === 0 && !this.lim && (this.fs.length === 0 || (this.fs.length === 1 && this.fs[0].t === "eq" && this.fs[0].k === "book_id"));
              const old = whole ? (await rows(t)).filter((x) => match(x, this.fs)).map((x) => x.id).filter((id) => !list.some((x) => x.id === id)) : [];
              const merged = await Promise.all(list.map(async (x) => ({ ...(((await rows(t)).find((y) => y.id === x.id)) ?? {}), ...x })));
              await putRows(t, merged as Row[], old);
            }
            return r;
          }
          if (!isNet(r.error)) return r;
        }
        return this.shape((await rows(t)).filter((r) => match(r, this.fs)));
      }
      // Writes
      let payload = this.payload;
      if (this.op === "insert") {
        const now = new Date().toISOString();
        const fill = (p: Record<string, unknown>) => t === "notes" ? { id: uid(), html: "", title: "", sticky: false, color: "yellow", created_at: now, updated_at: now, ...p } : { id: uid(), paper: "lined", color: "blue", created_at: now, ...p };
        payload = Array.isArray(payload) ? payload.map((p) => fill(p as Record<string, unknown>)) : fill(payload as Record<string, unknown>);
      }
      const op: Op = { table: t, op: this.op, payload, filters: this.fs };
      let sent = false;
      if (!offline()) {
        await flushNotes();
        const real = supabaseBrowser();
        let q = this.op === "insert" ? real.from(t).insert(payload as never) : this.op === "update" ? real.from(t).update(payload as never) : real.from(t).delete();
        if (this.op !== "insert") for (const f of this.fs) q = f.t === "eq" ? (q as never as { eq: (k: string, v: unknown) => typeof q }).eq(f.k, f.v) : (q as never as { in: (k: string, v: unknown[]) => typeof q }).in(f.k, f.v as unknown[]);
        const r = (await q) as unknown as Res;
        if (r.error && !isNet(r.error)) return r;   // a real refusal from the server is shown as before
        sent = !r.error;
      }
      const touched = await applyLocal(op);
      if (!sent) await enqueue(op);
      const out = this.ret || this.one ? this.shape(touched) : { data: null, error: null };
      return out;
    } catch (e) {
      if (this.op === "select") return this.shape((await rows(t)).filter((r) => match(r, this.fs)));
      throw e;
    }
  }
}

/** Same calls as the normal client for the note tables, plus sign-in id and rpc, but it works with no connection. */
export function notesClient() {
  const real = supabaseBrowser();
  return {
    from: (t: Table) => new Q(t),
    rpc: real.rpc.bind(real),
    auth: {
      getUser: async () => {
        try { if (!offline()) { const r = await real.auth.getUser(); if (r.data.user) { localStorage.setItem("xs-uid", r.data.user.id); return { data: { user: { id: r.data.user.id } }, error: null }; } } } catch { /* offline */ }
        const id = localStorage.getItem("xs-uid");
        return { data: { user: id ? { id } : null }, error: null };
      },
    },
  };
}
