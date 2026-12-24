import { PageTitle } from "./Dashboard.jsx";

export function Settings() {
  return (
    <div className="space-y-5">
      <PageTitle title="Settings" subtitle="How AI replies and emails work, and what comes next." />
      <section className="card">
        <h2 className="section-title">Current Modes</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Mode label="AI" value="Uses prepared sample replies. Google Gemini writes them once a key is connected." />
          <Mode label="Email" value="Emails are not really sent yet. They go out from your Gmail once it is connected." />
        </div>
      </section>
      <section className="card">
        <h2 className="section-title">WhatsApp</h2>
        <p className="mt-2 text-sm text-steel">BuildFlow writes the WhatsApp message and you copy it with one click. Sending it directly can be added later with a WhatsApp Business account.</p>
      </section>
    </div>
  );
}

function Mode({ label, value }) {
  return (
    <div className="rounded-md border border-line p-4">
      <p className="text-sm font-bold">{label}</p>
      <p className="mt-1 text-sm text-steel">{value}</p>
    </div>
  );
}

