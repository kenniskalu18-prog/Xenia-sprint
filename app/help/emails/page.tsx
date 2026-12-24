import { Copy } from "./Copy";
import { TEMPLATES } from "./templates";

export const metadata = { title: "Email designs", robots: { index: false } };
const sample = (h: string) => h.replace(/\{\{ if \.Data\.name \}\}.*?\{\{ end \}\}/g, "Kennis").replace(/\{\{ \.Token \}\}/g, "482913").replace(/\{\{ \.ConfirmationURL \}\}/g, "#").replace(/https:\/\/xeniasprint\.com/g, "");

export default function Emails() {
  return (
    <main className="max-w-lg mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-black">Email designs</h1>
      <p className="text-sm text-muted font-semibold">In Supabase open Authentication, then Emails. For each one below, pick the template with the same name, paste the subject and the message body, and save.</p>
      {TEMPLATES.map((t) => (
        <section key={t.where} className="card space-y-3">
          <h2 className="font-black text-lg">{t.where}</h2>
          <Copy text={t.subject} label="Copy subject" />
          <Copy text={t.html} label="Copy message body" />
          <iframe title={t.where} srcDoc={sample(t.html)} className="w-full rounded-2xl border-2 border-line" style={{ height: 700 }} />
        </section>
      ))}
    </main>
  );
}
