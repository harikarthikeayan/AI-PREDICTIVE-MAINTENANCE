import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatShortTime } from "../utils/format";

/**
 * Trend of one sensor reading across the stored history.
 * `points` come from the history endpoint, oldest first.
 */
export default function SensorChart({ points, dataKey, label, unit, color = "#22d3ee" }) {
  const data = points.map((r) => ({ t: r.recorded_at, time: formatShortTime(r.recorded_at), value: r[dataKey] }));
  return (
    <div className="h-52">
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-sm font-medium text-slate-200">{label}</span>
        <span className="font-mono text-xs text-slate-500">{unit}</span>
      </div>
      <ResponsiveContainer width="100%" height="88%">
        <LineChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
          <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} minTickGap={40} />
          <YAxis tick={{ fill: "#64748b", fontSize: 10 }} domain={["auto", "auto"]} width={50} />
          <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "#94a3b8" }} />
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
