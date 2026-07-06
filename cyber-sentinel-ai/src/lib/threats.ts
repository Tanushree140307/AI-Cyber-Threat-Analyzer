export const THREAT_CATEGORIES = [
  { name: "BENIGN", severity: "Low", desc: "Normal, non-malicious network traffic." },
  { name: "DDoS", severity: "Critical", desc: "Distributed denial-of-service flooding attack." },
  { name: "DoS Hulk", severity: "High", desc: "HTTP flood exhausting server resources." },
  { name: "DoS GoldenEye", severity: "High", desc: "Layer-7 HTTP DoS via keep-alive abuse." },
  { name: "DoS Slowloris", severity: "High", desc: "Slow HTTP header attack starving sockets." },
  { name: "DoS Slowhttptest", severity: "High", desc: "Slow-rate HTTP request/response DoS." },
  { name: "PortScan", severity: "Medium", desc: "Reconnaissance probing for open ports." },
  { name: "Bot", severity: "High", desc: "Botnet C&C communication on host." },
  { name: "FTP-Patator", severity: "Medium", desc: "Brute-force credential attack on FTP." },
  { name: "SSH-Patator", severity: "Medium", desc: "Brute-force credential attack on SSH." },
  { name: "Web Attack - Brute Force", severity: "Medium", desc: "Login brute-force against web app." },
  { name: "Web Attack - XSS", severity: "High", desc: "Cross-site scripting injection attempt." },
  { name: "Web Attack - SQL Injection", severity: "Critical", desc: "SQL payload targeting database layer." },
  { name: "Infiltration", severity: "Critical", desc: "Post-exploitation lateral movement." },
  { name: "Heartbleed", severity: "Critical", desc: "OpenSSL memory disclosure exploit." },
] as const;

export type Severity = "Low" | "Medium" | "High" | "Critical";

export const MODEL_FEATURES = [
  { key: "packet_length_variance", label: "Packet Length Variance", placeholder: "e.g. 1523.45" },
  { key: "packet_length_std", label: "Packet Length Std", placeholder: "e.g. 39.03" },
  { key: "max_packet_length", label: "Max Packet Length", placeholder: "e.g. 1500" },
  { key: "avg_bwd_segment_size", label: "Avg Bwd Segment Size", placeholder: "e.g. 245.7" },
  { key: "destination_port", label: "Destination Port", placeholder: "e.g. 80" },
  { key: "average_packet_size", label: "Average Packet Size", placeholder: "e.g. 512.3" },
  { key: "bwd_packet_length_max", label: "Bwd Packet Length Max", placeholder: "e.g. 1460" },
  { key: "total_length_of_bwd_packets", label: "Total Length of Bwd Packets", placeholder: "e.g. 12045" },
  { key: "subflow_fwd_bytes", label: "Subflow Fwd Bytes", placeholder: "e.g. 340" },
  { key: "bwd_packet_length_std", label: "Bwd Packet Length Std", placeholder: "e.g. 87.5" },
] as const;

export function severityColor(s: string) {
  switch (s) {
    case "Low": return "text-severity-low border-severity-low/40 bg-severity-low/10";
    case "Medium": return "text-severity-medium border-severity-medium/40 bg-severity-medium/10";
    case "High": return "text-severity-high border-severity-high/40 bg-severity-high/10";
    case "Critical": return "text-severity-critical border-severity-critical/50 bg-severity-critical/15";
    default: return "text-muted-foreground border-border bg-muted/20";
  }
}
