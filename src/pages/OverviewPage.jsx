import { useState } from "react";
import { Link } from "react-router-dom";
import { createMachine, listAlerts, listMachines } from "../api/endpoints";
import { useAsync } from "../hooks/useAsync";
import KpiCard from "../components/KpiCard";
import Panel from "../components/Panel";
import { RiskPill, Badge } from "../components/StatusPill";
import { ErrorState, Loading, EmptyState } from "../components/StateView";
import { formatPercent, riskStyle } from "../utils/format";

const SEVERITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const ID_PATTERN = /^[LMH][0-9]{5}$/;

export default function OverviewPage() {
  const machines = useAsync(() => listMachines({ limit: 200 }), [], { intervalMs: 20000 });
  const openAlerts = useAsync(() => listAlerts({ status: "OPEN", limit: 200 }), [], { intervalMs: 20000 });

  const items = machines.data?.items ?? [];
  const sorted = [...items].sort((a, b) => {
    const sa = SEVERITY_ORDER[a.latest_risk_category] ?? 3;
    const sb = SEVERITY_ORDER[b.latest_risk_category] ?? 3;
    return sa - sb || b.active_alert_count - a.active_alert_count || a.machine_id.localeCompare(b.machine_id);
  });
  const highRisk = items.filter((m) => m.latest_risk_category === "HIGH").length;
  const withAlerts = items.filter((m) => m.active_alert_count > 0).length;

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Machine overview</h1>
        <p className="text-sm text-slate-400">Latest model results for every machine. Machines with the highest risk are listed first.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Machines" value={machines.data ? machines.data.total : "—"} hint="Monitored by the system" />
        <KpiCard label="High risk now" value={machines.data ? highRisk : "—"} tone={highRisk ? "text-risk-high" : "text-slate-100"} hint="Latest XGBoost category is HIGH" />
        <KpiCard label="Machines with active alerts" value={machines.data ? withAlerts : "—"} tone={withAlerts ? "text-risk-medium" : "text-slate-100"} hint="OPEN or ACKNOWLEDGED" />
        <KpiCard label="Open alerts" value={openAlerts.data ? openAlerts.data.total : "—"} hint="Awaiting acknowledgement" />
      </div>

      <Panel title="Machines" action={<AddMachine onCreated={machines.reload} />}>
        {machines.loading && !machines.data && <Loading />}
        {machines.error && <ErrorState error={machines.error} onRetry={machines.reload} />}
        {machines.data && sorted.length === 0 && <EmptyState>No machines yet. Add one above, or load the demo data.</EmptyState>}
        {sorted.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sorted.map((m) => {
              const style = riskStyle(m.latest_risk_category);
              return (
                <Link key={m.machine_id} to={`/machines/${m.machine_id}`}
                  className={`group rounded-xl border bg-slate-900/60 p-4 transition hover:-translate-y-0.5 hover:bg-slate-900 ${m.latest_risk_category === "HIGH" ? "border-risk-high/40" : "border-edge"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-lg font-semibold text-slate-100 group-hover:text-cyan-300">{m.machine_id}</p>
                      <p className="text-xs text-slate-500">Product type {m.product_type} · {m.reading_count} readings</p>
                    </div>
                    {m.latest_risk_category ? <RiskPill category={m.latest_risk_category} /> : <Badge>No readings</Badge>}
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-slate-500">Latest XGBoost score</p>
                      <p className={`font-mono text-2xl font-semibold ${style.text}`}>{formatPercent(m.latest_risk_probability)}</p>
                    </div>
                    <div className="text-right text-xs text-slate-400">
                      <p>{m.active_alert_count} active alert{m.active_alert_count === 1 ? "" : "s"}</p>
                      <p>{m.maintenance_record_count} maintenance record{m.maintenance_record_count === 1 ? "" : "s"}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Panel>
    </>
  );
}

function AddMachine({ onCreated }) {
  const [id, setId] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const value = id.trim().toUpperCase();
    if (!ID_PATTERN.test(value)) { setError("Use one letter (L, M or H) and five digits, e.g. L51841."); return; }
    setBusy(true); setError(null);
    try { await createMachine(value); setId(""); onCreated?.(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <input aria-label="Machine ID" className="input w-36 font-mono" placeholder="L51841" value={id} onChange={(e) => setId(e.target.value)} />
      <button className="btn-primary" disabled={busy}>Add machine</button>
      {error && <span className="max-w-xs text-xs text-risk-high">{error}</span>}
    </form>
  );
}
