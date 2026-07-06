import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ShieldCheck, Layers, Cpu, ArrowRight, Radar } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";
import { THREAT_CATEGORIES, severityColor } from "@/lib/threats";
import { MODEL_FEATURES } from "@/lib/threats";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · Cyber Threat Analyzer" },
      { name: "description", content: "SOC dashboard overview: model status, threat categories, and distribution." },
    ],
  }),
  component: Dashboard,
});

const severityValue = { Low: 1, Medium: 2, High: 3, Critical: 4 } as const;

function Dashboard() {
  const chartData = THREAT_CATEGORIES.map((c) => ({
    name: c.name.replace("Web Attack - ", "WA·"),
    value: severityValue[c.severity as keyof typeof severityValue] * 20 + Math.round(Math.random() * 30),
    severity: c.severity,
  }));

  const severityFill: Record<string, string> = {
    Low: "var(--severity-low)",
    Medium: "var(--severity-medium)",
    High: "var(--severity-high)",
    Critical: "var(--severity-critical)",
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="glass rounded-2xl p-6 sm:p-10 relative overflow-hidden grid-bg">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute h-px w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-40 animate-scan" />
        </div>
        <div className="relative flex flex-col lg:flex-row lg:items-end gap-6 justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-mono uppercase tracking-widest text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" /> Live SOC · Model Online
            </div>
            <h1 className="mt-4 text-3xl sm:text-5xl font-display font-bold leading-tight">
              AI-Powered <span className="neon-text">Cyber Threat</span> Analyzer
            </h1>
            <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-2xl">
              A machine learning–based cybersecurity system that analyzes network traffic data to
              detect and classify cyber threats. It predicts attack types, evaluates threat severity,
              and provides actionable security recommendations to support proactive threat monitoring
              and incident response.
            </p>
          </div>
          <Link
            to="/analyzer"
            className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground animate-pulse-glow"
          >
            Launch Analyzer <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </section>

      {/* KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={<Layers />} label="Features Used" value={String(MODEL_FEATURES.length)} sub="Network flow features" />
        <StatCard icon={<ShieldCheck />} label="Threat Categories" value={String(THREAT_CATEGORIES.length)} sub="Supported predictions" />
        <StatCard icon={<Cpu />} label="Model Status" value="Online" sub="FastAPI · /predict" pulse />
      </section>

      {/* Distribution chart */}
      <section className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Threat Distribution
            </h2>
            <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest">
              simulated severity index · category baseline
            </p>
          </div>
          <div className="hidden sm:flex gap-3 text-xs font-mono">
            {(["Low", "Medium", "High", "Critical"] as const).map((s) => (
              <div key={s} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm" style={{ background: severityFill[s] }} />
                {s}
              </div>
            ))}
          </div>
        </div>
        <div className="h-72 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 40, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.72 0.18 235 / 10%)" />
              <XAxis dataKey="name" tick={{ fill: "oklch(0.72 0.03 240)", fontSize: 10 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis tick={{ fill: "oklch(0.72 0.03 240)", fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: "oklch(0.2 0.04 250 / 95%)",
                  border: "1px solid oklch(0.72 0.18 235 / 40%)",
                  borderRadius: 12,
                  color: "white",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((d, i) => (
                  <Cell key={i} fill={severityFill[d.severity]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Threat category cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-display font-bold flex items-center gap-2">
            <Radar className="h-5 w-5 text-primary" /> Supported Threat Categories
          </h2>
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
            {THREAT_CATEGORIES.length} classes
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {THREAT_CATEGORIES.map((c, i) => (
            <div
              key={c.name}
              className="glass rounded-xl p-4 hover:neon-border transition-all group relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                    class · {String(i).padStart(2, "0")}
                  </div>
                  <div className="mt-1 font-display font-bold text-sm sm:text-base truncate">
                    {c.name}
                  </div>
                </div>
                <span className={`shrink-0 text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded-md border ${severityColor(c.severity)}`}>
                  {c.severity}
                </span>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon, label, value, sub, pulse,
}: { icon: React.ReactNode; label: string; value: string; sub: string; pulse?: boolean }) {
  return (
    <div className="glass rounded-2xl p-5 flex items-center gap-4">
      <div className={`h-12 w-12 shrink-0 grid place-items-center rounded-xl bg-primary/10 text-primary neon-border ${pulse ? "animate-pulse-glow" : ""}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">{label}</div>
        <div className="font-display text-2xl sm:text-3xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground truncate">{sub}</div>
      </div>
    </div>
  );
}
