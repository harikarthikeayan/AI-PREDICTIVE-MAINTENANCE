import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getAnomalies,
  getMachine,
  getMachineHistory,
  getReadingExplanation,
  listAlerts,
  listMaintenance,
} from "../api/endpoints";
import { useAsync } from "../hooks/useAsync";
import Panel from "../components/Panel";
import RiskGauge from "../components/RiskGauge";
import SensorChart from "../components/SensorChart";
import RiskHistoryChart from "../components/RiskHistoryChart";
import ShapChart from "../components/ShapChart";
import AlertList from "../components/AlertList";
import AnomalyList from "../components/AnomalyList";
import RulPanel from "../components/RulPanel";
import ReadingForm from "../components/ReadingForm";
import { MaintenanceForm, MaintenanceHistory } from "../components/MaintenancePanel";
import { RiskPill, Badge } from "../components/StatusPill";
import { ErrorState, Loading, EmptyState } from "../components/StateView";
import { formatDateTime, formatPercent, formatNumber, predictionFor, riskStyle } from "../utils/format";

const REFRESH_MS = 20000;
const SENSORS = [
  { key: "air_temperature_k", label: "Air temperature", unit: "K", color: "#38bdf8" },
  { key: "process_temperature_k", label: "Process temperature", unit: "K", color: "#fb923c" },
  { key: "rotational_speed_rpm", label: "Rotational speed", unit: "rpm", color: "#a3e635" },
  { key: "torque_nm", label: "Torque", unit: "Nm", color: "#f472b6" },
  { key: "tool_wear_min", label: "Tool wear", unit: "min", color: "#facc15" },
];

export default function MachineDetailPage() {
  const { machineId } = useParams();
  const machine = useAsync(() => getMachine(machineId), [machineId], { intervalMs: REFRESH_MS });
  const history = useAsync(() => getMachineHistory(machineId, { limit: 200 }), [machineId], { intervalMs: REFRESH_MS });
  const alerts = useAsync(() => listAlerts({ machineId, limit: 50 }), [machineId], { intervalMs: REFRESH_MS });
  const anomalies = useAsync(() => getAnomalies(machineId, { limit: 15 }), [machineId], { intervalMs: REFRESH_MS });
  const maintenance = useAsync(() => listMaintenance(machineId), [machineId]);

  // Hooks must run in the same order on every render, so this sits above the early returns.
  const chronological = useMemo(() => [...(history.data?.items ?? [])].reverse(), [history.data]);

  const latestId = machine.data?.latest_reading?.id;
  const explanation = useAsync(
    () => (latestId ? getReadingExplanation(machineId, latestId) : Promise.resolve(null)),
    [machineId, latestId]
  );

  const refreshAll = () => {
    machine.reload(); history.reload(); alerts.reload(); anomalies.reload(); maintenance.reload();
  };

  if (machine.error?.status === 404) {
    return (
      <Panel>
        <p className="text-slate-200">No machine with ID <span className="font-mono">{machineId}</span>.</p>
        <Link to="/" className="btn-ghost mt-4">Back to overview</Link>
      </Panel>
    );
  }
  if (machine.loading && !machine.data) return <Loading />;
  if (machine.error) return <ErrorState error={machine.error} onRetry={machine.reload} />;

  const { summary, latest_reading: latest } = machine.data;
  const xgb = predictionFor(latest, "xgboost");
  const rf = predictionFor(latest, "random_forest");
  const activeAlerts = (alerts.data?.items ?? []).filter((a) => a.status !== "RESOLVED");
  const explained = explanation.data;

  return (
    <>
      {/* Header and machine health */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link to="/" className="text-xs text-slate-500 hover:text-cyan-300">← All machines</Link>
          <h1 className="mt-1 font-mono text-3xl font-semibold text-slate-100">{summary.machine_id}</h1>
          <p className="text-sm text-slate-400">
            Product type {summary.product_type} · created {formatDateTime(summary.created_at)} · {summary.reading_count} readings
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {summary.latest_risk_category ? <RiskPill category={summary.latest_risk_category} /> : <Badge>No readings yet</Badge>}
          <Badge tone={summary.active_alert_count ? "red" : "green"}>
            {summary.active_alert_count} active alert{summary.active_alert_count === 1 ? "" : "s"}
          </Badge>
          <button className="btn-ghost" onClick={refreshAll}>Refresh</button>
        </div>
      </div>

      {!latest && (
        <Panel title="No readings yet">
          <EmptyState>Submit a reading below to get the first prediction for this machine.</EmptyState>
          <ReadingForm machineId={machineId} productType={summary.product_type} onSaved={refreshAll} />
        </Panel>
      )}

      {latest && (
        <>
          {/* Failure risk */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Panel title="Failure risk · latest reading" className="xl:col-span-2">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <RiskGauge label="XGBoost (primary)" probability={xgb?.probability} category={xgb?.risk_category}
                  sublabel={`Model score · threshold ${formatPercent(xgb?.decision_threshold, 0)}`} />
                <RiskGauge label="Random Forest" probability={rf?.probability} category={rf?.risk_category}
                  sublabel="Second model, for comparison" />
              </div>
              <p className="mt-4 text-xs text-slate-500">
                Reading recorded {formatDateTime(latest.recorded_at)}. Scores come from stored predictions. They are
                rankings for alerting, not calibrated probabilities. Classes were weighted in training.
              </p>
            </Panel>

            <Panel title="Anomaly detection">
              {latest.anomaly ? (
                <div className="space-y-3">
                  {latest.anomaly.is_anomaly
                    ? <Badge tone="red">Latest reading is unusual</Badge>
                    : <Badge tone="green">Latest reading looks normal</Badge>}
                  <p className="text-sm text-slate-300">Isolation Forest score: <span className="font-mono">{formatNumber(latest.anomaly.score, 3)}</span></p>
                  <p className="text-xs text-slate-500">Higher scores mean more unusual compared with normal operation.</p>
                </div>
              ) : <EmptyState>No anomaly result.</EmptyState>}
            </Panel>
          </div>

          {/* Explanation and RUL */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Panel title="Why the model predicts this · SHAP" className="xl:col-span-2">
              {explanation.loading && !explained && <Loading label="Computing explanation…" />}
              {explanation.error && <ErrorState error={explanation.error} onRetry={explanation.reload} />}
              {explained && <ShapBlock explained={explained} />}
            </Panel>
            <Panel title="Remaining useful life">
              <RulPanel machineId={machineId} />
            </Panel>
          </div>

          {/* Sensor readings */}
          <Panel title="Sensor readings · history">
            {history.loading && !history.data && <Loading />}
            {history.error && <ErrorState error={history.error} onRetry={history.reload} />}
            {chronological.length > 0 && (
              <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
                {SENSORS.map((s) => (
                  <SensorChart key={s.key} points={chronological} dataKey={s.key} label={s.label} unit={s.unit} color={s.color} />
                ))}
              </div>
            )}
          </Panel>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="Failure risk over time">
              {chronological.length > 0
                ? <RiskHistoryChart points={chronological} threshold={xgb?.decision_threshold ?? 0.5} />
                : <EmptyState>No history yet.</EmptyState>}
            </Panel>
            <Panel title="Anomaly results">
              <AnomalyList records={anomalies.data?.items} />
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="Maintenance alerts">
              <AlertList alerts={alerts.data?.items} onChanged={refreshAll} showMachine={false} />
            </Panel>
            <Panel title="Maintenance history">
              <MaintenanceHistory records={maintenance.data?.items} />
            </Panel>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="Record maintenance">
              <MaintenanceForm machineId={machineId} activeAlerts={activeAlerts} onSaved={refreshAll} />
            </Panel>
            <Panel title="Submit a sensor reading">
              <ReadingForm machineId={machineId} productType={summary.product_type} onSaved={refreshAll} />
            </Panel>
          </div>
        </>
      )}
    </>
  );
}

/** SHAP explanation for the latest reading, one chart per model, from the explanation endpoint. */
function ShapBlock({ explained }) {
  const [model, setModel] = useState("xgboost");
  const block = explained.risk[model];
  const style = riskStyle(block.category);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {["xgboost", "random_forest"].map((m) => (
          <button key={m} onClick={() => setModel(m)}
            className={`btn ${model === m ? "bg-cyan-600 text-white" : "border border-edge bg-slate-900 text-slate-300"}`}>
            {m === "xgboost" ? "XGBoost" : "Random Forest"}
          </button>
        ))}
        <span className="text-sm text-slate-400">
          Score <span className={`font-mono font-semibold ${style.text}`}>{formatPercent(block.probability)}</span> · {style.label} category
        </span>
      </div>
      <ShapChart factors={block.top_factors} units={block.contribution_units} />
      <p className="text-xs text-slate-500">
        Explains the stored reading, recomputed from the values saved with it. Each bar is one sensor reading's effect
        relative to the model's baseline.
      </p>
    </div>
  );
}
