import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatShortTime, predictionFor } from "../utils/format";

/**
 * Failure score of each model over time, with the HIGH threshold marked.
 * Every point is a stored prediction returned by the history endpoint.
 */
export default function RiskHistoryChart({ points, threshold = 0.5 }) {
  const data = points.map((r) => ({
    time: formatShortTime(r.recorded_at),
    xgboost: predictionFor(r, "xgboost")?.probability ?? null,
    random_forest: predictionFor(r, "random_forest")?.probability ?? null,
  }));
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
          <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} minTickGap={40} />
          <YAxis domain={[0, 1]} tickFormatter={(v) => `${Math.round(v * 100)}%`} tick={{ fill: "#64748b", fontSize: 10 }} width={44} />
          <Tooltip
            formatter={(value, name) => [value === null ? "—" : `${(value * 100).toFixed(1)}%`, name === "xgboost" ? "XGBoost" : "Random Forest"]}
            contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12 }}
          />
          <Legend formatter={(v) => (v === "xgboost" ? "XGBoost (primary)" : "Random Forest")} wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={threshold} stroke="#f43f5e" strokeDasharray="4 4" label={{ value: "HIGH threshold", fill: "#f43f5e", fontSize: 10, position: "insideTopRight" }} />
          <Line type="monotone" dataKey="xgboost" stroke="#22d3ee" strokeWidth={2} dot={false} isAnimationActive={false} />
          <Line type="monotone" dataKey="random_forest" stroke="#a78bfa" strokeWidth={1.5} dot={false} strokeDasharray="5 3" isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
