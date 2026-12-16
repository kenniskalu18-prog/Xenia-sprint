export default function Loading() {
  return (
    <div className="max-w-xl mx-auto space-y-4" aria-busy="true" aria-label="Loading">
      <div className="skel h-24" />
      <div className="flex flex-col items-center gap-8 pt-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skel size-[72px] !rounded-full" style={{ transform: `translateX(${[0, 40, 0, -40][i]}px)` }} />)}
      </div>
    </div>
  );
}
