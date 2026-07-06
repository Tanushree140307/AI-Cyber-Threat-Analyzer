import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, Radar, Loader2, Shield, Zap, Target, FileText } from "lucide-react";
import { MODEL_FEATURES, severityColor, type Severity } from "@/lib/threats";

export const Route = createFileRoute("/analyzer")({
  head: () => ({
    meta: [
      { title: "Threat Analyzer · Cyber Threat Analyzer" },
      { name: "description", content: "Submit network flow features and get ML-based threat classification, severity, and response guidance." },
    ],
  }),
  component: Analyzer,
});

// Configure your FastAPI base URL here (or via VITE_API_URL).
const API_URL =
  (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
  "https://ai-cyber-threat-analyzer.onrender.com";

type PredictionResult = {
  attack: string;
  confidence: string;
  severity: Severity | string;
  recommendation: string;
};

function classifySeverity(attack: string): Severity {
  const critical = ["DDoS", "Web Attack - SQL Injection", "Infiltration", "Heartbleed"];
  const high = ["DoS Hulk", "DoS GoldenEye", "DoS Slowloris", "DoS Slowhttptest", "Bot", "Web Attack - XSS"];
  const medium = ["PortScan", "FTP-Patator", "SSH-Patator", "Web Attack - Brute Force"];
  if (critical.includes(attack)) return "Critical";
  if (high.includes(attack)) return "High";
  if (medium.includes(attack)) return "Medium";
  return "Low";
}

const RECOMMENDATIONS: Record<string, string> = {
  BENIGN: "No action required. Continue passive monitoring.",
  DDoS: "Block source IPs, enable rate limiting, and engage upstream scrubbing.",
  "DoS Hulk": "Deploy WAF rules and enable connection throttling on target service.",
  "DoS GoldenEye": "Terminate abusive keep-alive sessions and enforce request limits.",
  "DoS Slowloris": "Reduce header timeouts and enable reverse-proxy buffering.",
  "DoS Slowhttptest": "Set aggressive read/write timeouts and limit concurrent connections.",
  PortScan: "Alert SOC, block scanner IP, and audit exposed services.",
  Bot: "Isolate host, block C2 domains, and initiate malware forensics.",
  "FTP-Patator": "Lock offending account, enforce MFA, and block source IP.",
  "SSH-Patator": "Disable password auth, enforce keys/MFA, ban IP via fail2ban.",
  "Web Attack - Brute Force": "Enable CAPTCHA, rate-limit login, and rotate credentials.",
  "Web Attack - XSS": "Sanitize inputs, enforce CSP, patch vulnerable endpoint.",
  "Web Attack - SQL Injection": "Patch endpoint, use parameterized queries, rotate DB credentials.",
  Infiltration: "Isolate host, revoke sessions, initiate full IR playbook.",
  Heartbleed: "Patch OpenSSL, rotate all keys and certificates immediately.",
};

function Analyzer() {
  const initialValues = Object.fromEntries(MODEL_FEATURES.map((f) => [f.key, ""])) as Record<string, string>;
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);

  function update(key: string, v: string) {
    setValues((s) => ({ ...s, [key]: v }));
  }

  function reset() {
    setValues(initialValues);
    setResult(null);
    setError(null);
  }

  async function analyze(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    const payload: Record<string, number> = {};
    for (const f of MODEL_FEATURES) {
      const n = parseFloat(values[f.key]);
      if (Number.isNaN(n)) {
        setLoading(false);
        setError(`Please provide a valid number for "${f.label}".`);
        return;
      }
      payload[f.key] = n;
    }

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`API responded ${res.status}`);
      const data = (await res.json()) as PredictionResult;
      setResult(data);
    } catch (err) {
      // Fallback demo prediction when backend is unavailable (for AIML demo)
      console.warn("Backend unreachable, using demo prediction:", err);
      const port = parseFloat(values.destination_port);
      const size = parseFloat(values.average_packet_size);
      let attack = "BENIGN";
      if (port === 80 && size > 800) attack = "DDoS";
      else if (port === 22) attack = "SSH-Patator";
      else if (port === 21) attack = "FTP-Patator";
      else if (port === 443 && size < 100) attack = "PortScan";
      else if (size > 1200) attack = "DoS Hulk";
      else if (port === 3306) attack = "Web Attack - SQL Injection";
      else attack = "BENIGN";
      const severity = classifySeverity(attack);
      const confidence = (80 + Math.random() * 19).toFixed(1) + "%";
      setResult({
        attack,
        confidence,
        severity,
        recommendation: RECOMMENDATIONS[attack] ?? "Investigate further.",
      });
      setError("Live backend unreachable — showing simulated result. Configure VITE_API_URL to connect FastAPI.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="glass rounded-2xl p-6 sm:p-8 relative overflow-hidden grid-bg">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute h-px w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-40 animate-scan" />
        </div>
        <div className="relative flex items-start gap-4">
          <div className="h-12 w-12 shrink-0 rounded-xl neon-border grid place-items-center bg-primary/10">
            <Radar className="h-6 w-6 text-primary" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Module · Threat Classification</div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold leading-tight">
              Network <span className="neon-text">Flow Analyzer</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
              Submit 10 network-flow features. The AI model returns predicted attack type,
              severity, confidence, and a recommended SOC action.
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Form */}
        <form onSubmit={analyze} className="glass-strong rounded-2xl p-5 sm:p-6 lg:col-span-3 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Feature Input
            </h2>
            <button
              type="button"
              onClick={reset}
              className="text-xs font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground"
            >
              clear
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {MODEL_FEATURES.map((f) => (
              <label key={f.key} className="block">
                <span className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
                  {f.label}
                </span>
                <input
                  type="number"
                  step="any"
                  required
                  value={values[f.key]}
                  onChange={(e) => update(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="mt-1 w-full rounded-lg bg-input border border-border px-3 py-2 text-sm font-mono
                             text-foreground placeholder:text-muted-foreground/60
                             focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition"
                />
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5
                       text-sm font-display font-bold uppercase tracking-widest text-primary-foreground
                       animate-pulse-glow disabled:opacity-60 disabled:animate-none"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing Traffic…</>
            ) : (
              <><Zap className="h-4 w-4" /> Analyze Threat</>
            )}
          </button>

          {error && (
            <div className="flex gap-2 items-start rounded-lg border border-severity-medium/40 bg-severity-medium/10 p-3 text-xs text-severity-medium">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </form>

        {/* Result */}
        <div className="lg:col-span-2">
          <ResultCard result={result} loading={loading} />
        </div>
      </div>
    </div>
  );
}

function ResultCard({ result, loading }: { result: PredictionResult | null; loading: boolean }) {
  if (!result) {
    return (
      <div className="glass rounded-2xl p-6 h-full min-h-[420px] flex flex-col items-center justify-center text-center">
        <div className="h-14 w-14 rounded-2xl neon-border grid place-items-center bg-primary/10 mb-4">
          {loading ? <Loader2 className="h-6 w-6 text-primary animate-spin" /> : <Shield className="h-6 w-6 text-primary" />}
        </div>
        <div className="font-display font-bold text-lg">Awaiting Analysis</div>
        <p className="text-xs text-muted-foreground mt-2 max-w-xs font-mono uppercase tracking-widest">
          {loading ? "Running inference pipeline…" : "Submit feature values to receive a threat intelligence report."}
        </p>
      </div>
    );
  }

  const confidenceNum = parseFloat(result.confidence);
  const sev = result.severity as string;

  return (
    <div className="glass-strong rounded-2xl p-6 h-full relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
      <div className="flex items-center justify-between">
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
          Threat Intelligence Report
        </div>
        <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded-md border ${severityColor(sev)}`}>
          {sev}
        </span>
      </div>

      <div className="mt-4">
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Predicted Attack Type</div>
        <div className="mt-1 flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          <div className="font-display font-bold text-2xl sm:text-3xl neon-text truncate">{result.attack}</div>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest">
          <span className="text-muted-foreground">Confidence Score</span>
          <span className="text-foreground">{result.confidence}</span>
        </div>

        <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-cyber-cyan transition-all"
            style={{ width: `${Math.min(Math.max(confidenceNum || 0, 0), 100)}%` }}
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3">
        <div className="rounded-xl border border-border/60 bg-background/40 p-3">
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            Severity
          </div>
          <div className="mt-1 font-display font-bold">{sev}</div>
        </div>
      </div>

      <div className="mt-6">
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
          Recommended Action
        </div>
        <div className="mt-2 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed">
          {result.recommendation}
        </div>
      </div>
    </div>
  );
}