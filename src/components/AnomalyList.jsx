import { formatDateTime, formatNumber } from "../utils/format";
import { Badge } from "./StatusPill";
import { EmptyState } from "./StateView";

/** Recent anomaly results from the Isolation Forest, exactly as stored by the backend. */
export default function AnomalyList({ records }) {
  if (!records || records.length === 0) return <EmptyState>No anomaly results recorded yet.</EmptyState>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th className="pb-2 font-medium">Detected</th>
            <th className="pb-2 font-medium">Anomaly score</th>
            <th className="pb-2 font-medium">Result</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-edge">
          {records.map((r) => (
            <tr key={r.id}>
              <td className="py-2 text-slate-300">{formatDateTime(r.detected_at)}</td>
              <td className="py-2 font-mono text-slate-300">{formatNumber(r.score, 3)}</td>
              <td className="py-2">
                {r.is_anomaly ? <Badge tone="red">Unusual</Badge> : <Badge tone="green">Normal</Badge>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
