import { ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";
import { formatPercent, riskStyle } from "../utils/format";

/**
 * Gauge of one model's failure score. The number shown is the model's score from the API.
 * It is a score for ranking and alerting, not a calibrated probability (see the note on the page).
 */
export default function RiskGauge({ label, probability, category, sublabel }) {
  const style = riskStyle(category);
  const value = probability === null || probability === undefined ? 0 : Math.round(probability * 1000) / 10;
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart innerRadius="72%" outerRadius="100%" startAngle={210} endAngle={-30} data={[{ value }]}>
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "#1e293b" }} fill={style.hex} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-4">
          <span className={`font-mono text-3xl font-semibold ${style.text}`}>{formatPercent(probability)}</span>
          <span className="text-xs text-slate-400">{style.label} category</span>
        </div>
      </div>
      <span className="mt-1 text-sm font-medium text-slate-200">{label}</span>
      {sublabel && <span className="text-xs text-slate-500">{sublabel}</span>}
    </div>
  );
}
