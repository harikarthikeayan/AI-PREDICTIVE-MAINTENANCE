import { useState } from "react";
import { updateAlertStatus } from "../api/endpoints";
import { formatDateTime } from "../utils/format";
import { AlertStatusPill, Badge } from "./StatusPill";
import { EmptyState } from "./StateView";

/** Alerts with the acknowledge and resolve actions. Each action is a PATCH to the backend. */
export default function AlertList({ alerts, onChanged, showMachine = true }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  async function change(alert, status) {
    setBusy(alert.id);
    setError(null);
    try {
      await updateAlertStatus(alert.id, status);
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  }

  if (!alerts || alerts.length === 0) return <EmptyState>No alerts.</EmptyState>;

  return (
    <div>
      {error && <p className="mb-3 rounded-md bg-risk-high/10 p-2 text-xs text-risk-high">{error}</p>}
      <ul className="divide-y divide-edge">
        {alerts.map((a) => (
          <li key={a.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <AlertStatusPill status={a.status} />
                <Badge tone={a.severity === "HIGH" ? "red" : "slate"}>{a.alert_type === "FAILURE_RISK" ? "Failure risk" : "Anomaly"}</Badge>
                {showMachine && <span className="font-mono text-xs text-slate-400">{a.machine_id}</span>}
              </div>
              <p className="text-sm text-slate-300">{a.message}</p>
              <p className="text-xs text-slate-500">
                Raised {formatDateTime(a.raised_at)}
                {a.acknowledged_at && ` · acknowledged ${formatDateTime(a.acknowledged_at)}`}
                {a.resolved_at && ` · resolved ${formatDateTime(a.resolved_at)}`}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              {a.status === "OPEN" && (
                <button className="btn-ghost" disabled={busy === a.id} onClick={() => change(a, "ACKNOWLEDGED")}>Acknowledge</button>
              )}
              {a.status !== "RESOLVED" && (
                <button className="btn-primary" disabled={busy === a.id} onClick={() => change(a, "RESOLVED")}>Resolve</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
