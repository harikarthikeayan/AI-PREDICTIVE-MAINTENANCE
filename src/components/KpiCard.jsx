export default function KpiCard({ label, value, hint, tone = "text-slate-100" }) {
  return (
    <div className="panel flex flex-col gap-1">
      <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</span>
      <span className={`font-mono text-3xl font-semibold ${tone}`}>{value}</span>
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </div>
  );
}
