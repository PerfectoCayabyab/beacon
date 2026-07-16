import Link from "next/link";
import { Activity, Bell, Globe, LineChart } from "lucide-react";

const FEATURES = [
  {
    icon: Activity,
    title: "Scheduled checks",
    body: "Beacon pings your endpoints on an interval and records status, latency, and errors.",
  },
  {
    icon: Bell,
    title: "Incident tracking",
    body: "The moment a check fails an incident opens; it auto-resolves when the endpoint recovers.",
  },
  {
    icon: LineChart,
    title: "Response-time history",
    body: "Every check is charted so you can spot slowdowns before they become outages.",
  },
  {
    icon: Globe,
    title: "Public status pages",
    body: "Flip a monitor public and share a status page with your users — no login required.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold">
          <Activity className="text-accent" size={22} />
          Beacon
        </div>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/login" className="text-dim hover:text-foreground">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="bg-accent text-[#04222e] font-bold rounded-lg px-4 py-2"
          >
            Start free
          </Link>
        </div>
      </header>

      <section className="max-w-3xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-dim mb-6">
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--up)" }} />
          Uptime monitoring & status pages
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
          Know the moment <br />
          your site goes down.
        </h1>
        <p className="text-dim text-lg mt-5 max-w-xl mx-auto">
          Beacon watches your URLs around the clock, tracks incidents and
          response times, and gives you a status page to share — all on autopilot.
        </p>
        <div className="flex items-center justify-center gap-3 mt-8">
          <Link
            href="/signup"
            className="bg-accent text-[#04222e] font-bold rounded-lg px-6 py-3"
          >
            Start monitoring — free
          </Link>
          <Link
            href="/login"
            className="border border-border rounded-lg px-6 py-3 text-foreground"
          >
            Sign in
          </Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24 grid sm:grid-cols-2 gap-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="bg-surface border border-border rounded-2xl p-6">
            <f.icon className="text-accent mb-3" size={22} />
            <h3 className="font-semibold">{f.title}</h3>
            <p className="text-dim text-sm mt-1.5 leading-relaxed">{f.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
