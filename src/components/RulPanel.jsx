import { useAsync } from "../hooks/useAsync";
import { getRul } from "../api/endpoints";
import { Loading, ErrorState } from "./StateView";
import { Badge } from "./StatusPill";

/**
 * Remaining Useful Life, as reported by the backend. The backend states whether an estimate
 * exists for this machine and, if not, why. The UI shows that statement; it never estimates RUL itself.
 */
export default function RulPanel({ machineId }) {
  const { data, error, loading, reload } = useAsync(() => getRul(machineId), [machineId]);
  if (loading && !data) return <Loading label="Checking RUL availability…" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;

  if (data.available) {
    return (
      <div className="space-y-2">
        <Badge tone="cyan">Available</Badge>
        <p className="font-mono text-4xl font-semibold text-slate-100">{Math.round(data.rul_cycles)} cycles</p>
        <p className="text-xs text-slate-500">{data.model}</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <Badge tone="slate">Not available for this machine</Badge>
      <p className="text-sm text-slate-300">{data.reason}</p>
      <p className="text-xs text-slate-500">Model: {data.model}</p>
    </div>
  );
}
