export default function Loading() {
  return (
    <div className="max-w-xl mx-auto space-y-4" aria-busy="true" aria-label="Loading">
      <div className="flex flex-col items-center gap-3 pt-2"><div className="skel size-[120px] !rounded-full" /><div className="skel h-7 w-40" /></div>
      <div className="grid grid-cols-2 gap-3">{[0, 1, 2, 3].map((i) => <div key={i} className="skel h-20" />)}</div>
      <div className="skel h-40" />
    </div>);
}
