import { useState } from "react";
import { listAlerts } from "../api/endpoints";
import { useAsync } from "../hooks/useAsync";
import Panel from "../components/Panel";
import AlertList from "../components/AlertList";
import { Loading, ErrorState, EmptyState } from "../components/StateView";

const FILTERS = [
  { value: "OPEN", label: "Open" },
  { value: "ACKNOWLEDGED", label: "Acknowledged" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "", label: "All" },
];

export default function AlertsPage() {
  const [status, setStatus] = useState("OPEN");
  const alerts = useAsync(() => listAlerts({ status: status || undefined, limit: 200 }), [status], { intervalMs: 20000 });

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Maintenance alerts</h1>
          <p className="text-sm text-slate-400">Raised automatically from high failure risk or unusual readings. Acknowledge or resolve them here.</p>
        </div>
        <div className="inline-flex rounded-lg border border-edge bg-slate-900 p-1">
          {FILTERS.map((f) => (
            <button key={f.label} onClick={() => setStatus(f.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${status === f.value ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-slate-100"}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <Panel title={`${alerts.data ? alerts.data.total : "…"} alert${alerts.data?.total === 1 ? "" : "s"}`}>
        {alerts.loading && !alerts.data && <Loading />}
        {alerts.error && <ErrorState error={alerts.error} onRetry={alerts.reload} />}
        {alerts.data && alerts.data.items.length === 0 && <EmptyState>No alerts with this status.</EmptyState>}
        {alerts.data && alerts.data.items.length > 0 && <AlertList alerts={alerts.data.items} onChanged={alerts.reload} />}
      </Panel>
    </>
  );
}
