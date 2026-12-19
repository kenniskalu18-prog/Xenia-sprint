export default function Loading() {
  return (<div className="space-y-3" aria-busy="true" aria-label="Loading"><div className="skel h-8 w-40" /><div className="skel h-24" /><div className="skel h-12" />{[0, 1, 2, 3].map((i) => <div key={i} className="skel h-16" />)}</div>);
}
