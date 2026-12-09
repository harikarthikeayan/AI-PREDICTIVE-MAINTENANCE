import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

/**
 * SHAP contributions returned by the explanation endpoint for one model.
 * Positive bars raise the failure score for this reading; negative bars lower it.
 * Only the three largest contributions are returned by the API, so this shows those three.
 */
export default function ShapChart({ factors, units }) {
  if (!factors || factors.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-500">No explanation available for this model.</p>;
  }
  const data = factors.map((f) => ({
    name: `${f.feature} = ${Number(f.value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
    contribution: f.contribution,
  }));
  return (
    <div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 56, left: 8, bottom: 0 }}>
            <CartesianGrid stroke="#1e293b" horizontal={false} />
            <XAxis type="number" tick={{ fill: "#64748b", fontSize: 10 }} />
            <YAxis type="category" dataKey="name" width={190} tick={{ fill: "#cbd5e1", fontSize: 11 }} />
            <Tooltip
              formatter={(v) => [`${v > 0 ? "+" : ""}${Number(v).toFixed(4)} ${units}`, "Contribution"]}
              contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="contribution" radius={4} isAnimationActive={false}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.contribution >= 0 ? "#f43f5e" : "#10b981"} />
              ))}
              <LabelList dataKey="contribution" position="right" formatter={(v) => `${v > 0 ? "+" : ""}${Number(v).toFixed(3)}`} style={{ fill: "#94a3b8", fontSize: 10 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Red raises the failure score, green lowers it. Units: {units}.
      </p>
    </div>
  );
}
