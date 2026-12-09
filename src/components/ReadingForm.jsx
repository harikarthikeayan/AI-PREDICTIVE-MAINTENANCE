import { useState } from "react";
import { submitReading } from "../api/endpoints";
import { formatPercent, riskStyle } from "../utils/format";

const defaults = { air_temperature_k: "300", process_temperature_k: "310", rotational_speed_rpm: "1500", torque_nm: "40", tool_wear_min: "0" };

/**
 * Submit one sensor reading. The backend scores it, stores it, and returns the result.
 * The result shown below is exactly what the API returned.
 */
export default function ReadingForm({ machineId, productType, onSaved }) {
  const [values, setValues] = useState(defaults);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    const body = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Number(v)]));
    try {
      const response = await submitReading(machineId, { ...body, product_type: productType });
      setResult(response);
      onSaved?.();
    } catch (err) {
      setError(err.details?.length ? err.details.map((d) => `${d.field}: ${d.problem}`).join("; ") : err.message);
    } finally {
      setBusy(false);
    }
  }

  const fields = [
    ["air_temperature_k", "Air temperature (K)", "250", "400"],
    ["process_temperature_k", "Process temperature (K)", "250", "450"],
    ["rotational_speed_rpm", "Rotational speed (rpm)", "1", "5000"],
    ["torque_nm", "Torque (Nm)", "0", "300"],
    ["tool_wear_min", "Tool wear (min)", "0", "1000"],
  ];

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {fields.map(([key, label, min, max]) => (
          <div key={key}>
            <label className="label" htmlFor={`r-${key}`}>{label}</label>
            <input id={`r-${key}`} type="number" step="any" min={min} max={max} className="input" required value={values[key]} onChange={set(key)} />
          </div>
        ))}
        <div className="col-span-2 flex items-center gap-3 lg:col-span-3">
          <button className="btn-primary" disabled={busy}>{busy ? "Scoring…" : "Submit reading"}</button>
          <span className="text-xs text-slate-500">Product type {productType} is taken from the machine ID.</span>
        </div>
      </form>
      {error && <p className="rounded-md bg-risk-high/10 p-2 text-sm text-risk-high">{error}</p>}
      {result && (
        <div className="rounded-lg border border-edge bg-slate-900/60 p-3 text-sm">
          <p className="text-slate-300">
            Stored as reading #{result.reading_id}. XGBoost score{" "}
            <span className={`font-mono font-semibold ${riskStyle(result.risk.xgboost.category).text}`}>
              {formatPercent(result.risk.xgboost.probability)}
            </span>{" "}
            ({result.risk.xgboost.category}). Anomaly:{" "}
            {result.anomaly.is_anomaly ? "flagged as unusual" : "normal"}.
          </p>
          {result.warnings?.map((w, i) => <p key={i} className="mt-1 text-xs text-amber-400">{w}</p>)}
        </div>
      )}
    </div>
  );
}
