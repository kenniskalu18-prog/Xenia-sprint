export default function Loading() {
  return (
    <div className="max-w-xl mx-auto space-y-3" aria-busy="true" aria-label="Loading">
      <div className="skel h-36" /><div className="skel h-12" />
      {[0, 1, 2, 3, 4].map((i) => <div key={i} className="skel h-16" />)}
    </div>);
}
