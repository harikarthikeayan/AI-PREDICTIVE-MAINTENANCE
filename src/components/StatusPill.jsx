import { riskStyle } from "../utils/format";

export function RiskPill({ category, className = "" }) {
  const style = riskStyle(category);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${style.bg} ${style.text} ${style.ring} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: style.hex }} />
      {style.label} risk
    </span>
  );
}

const ALERT_STYLE = {
  OPEN: "bg-risk-high/15 text-risk-high ring-risk-high/40",
  ACKNOWLEDGED: "bg-risk-medium/15 text-risk-medium ring-risk-medium/40",
  RESOLVED: "bg-slate-700/40 text-slate-300 ring-slate-600",
};

export function AlertStatusPill({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${ALERT_STYLE[status] || ""}`}>
      {status}
    </span>
  );
}

export function Badge({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-700/40 text-slate-300 ring-slate-600",
    cyan: "bg-cyan-500/15 text-cyan-300 ring-cyan-500/40",
    red: "bg-risk-high/15 text-risk-high ring-risk-high/40",
    green: "bg-risk-low/15 text-risk-low ring-risk-low/40",
  };
  return <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ring-1 ${tones[tone]}`}>{children}</span>;
}
