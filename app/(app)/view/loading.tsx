export default function Loading() {
  return (<div className="space-y-3 pt-1" aria-busy="true">
    <div className="flex items-center gap-3 pb-1"><span className="size-10 rounded-full border-2 border-line" /><span className="h-7 w-48 rounded-lg bg-line/70" /></div>
    <div className="rounded-2xl bg-line/60 grid place-items-center" style={{ height: "62dvh" }}><div className="w-3/4 space-y-2 text-center"><p className="font-black text-muted">Opening</p><div className="h-2.5 rounded-full bg-white overflow-hidden"><div className="h-full w-1/4 rounded-full" style={{ background: "#7c3aed" }} /></div></div></div></div>);
}
