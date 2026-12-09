import { useState } from "react";
import { createMaintenance } from "../api/endpoints";
import { ACTION_LABEL, formatDateTime } from "../utils/format";
import { EmptyState } from "./StateView";

const emptyForm = {
  action: "INSPECTION",
  performed_at: "",
  performed_by: "",
  description: "",
  failure_confirmed: "unassessed",
  tool_wear_at_service_min: "",
  alert_id: "",
};

/** Maintenance history plus a form to record new work. The backend validates every rule. */
export function MaintenanceHistory({ records }) {
  if (!records || records.length === 0) return <EmptyState>No maintenance recorded for this machine.</EmptyState>;
  return (
    <ul className="space-y-3">
      {records.map((r) => (
        <li key={r.id} className="rounded-lg border border-edge bg-slate-900/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-200">{ACTION_LABEL[r.action] || r.action}</span>
            <span className="text-xs text-slate-500">{formatDateTime(r.performed_at)}</span>
          </div>
          <p className="mt-1 text-sm text-slate-300">{r.description}</p>
          <p className="mt-1 text-xs text-slate-500">
            By {r.performed_by}
            {r.failure_confirmed === true && " · failure confirmed"}
            {r.failure_confirmed === false && " · no failure found"}
            {r.tool_wear_at_service_min !== null && ` · tool wear ${r.tool_wear_at_service_min} min`}
            {r.alert_id && ` · linked to alert #${r.alert_id}`}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function MaintenanceForm({ machineId, activeAlerts, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);
    const body = {
      action: form.action,
      performed_at: new Date(form.performed_at || Date.now()).toISOString(),
      performed_by: form.performed_by.trim(),
      description: form.description.trim(),
      failure_confirmed: form.failure_confirmed === "unassessed" ? null : form.failure_confirmed === "yes",
      tool_wear_at_service_min: form.tool_wear_at_service_min === "" ? null : Number(form.tool_wear_at_service_min),
      alert_id: form.alert_id === "" ? null : Number(form.alert_id),
    };
    try {
      await createMaintenance(machineId, body);
      setForm(emptyForm);
      setMessage("Maintenance recorded.");
      onSaved?.();
    } catch (err) {
      const detail = err.details?.map((d) => `${d.field}: ${d.problem}`).join("; ");
      setError(detail || err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="m-action">Action</label>
        <select id="m-action" className="input" value={form.action} onChange={set("action")}>
          {Object.entries(ACTION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="m-by">Performed by</label>
        <input id="m-by" className="input" required maxLength={100} value={form.performed_by} onChange={set("performed_by")} />
      </div>
      <div>
        <label className="label" htmlFor="m-at">When (leave blank for now)</label>
        <input id="m-at" type="datetime-local" className="input" value={form.performed_at} onChange={set("performed_at")} />
      </div>
      <div>
        <label className="label" htmlFor="m-wear">Tool wear at service (min)</label>
        <input id="m-wear" type="number" min="0" max="1000" step="any" className="input" value={form.tool_wear_at_service_min} onChange={set("tool_wear_at_service_min")} />
      </div>
      <div>
        <label className="label" htmlFor="m-fail">Failure confirmed?</label>
        <select id="m-fail" className="input" value={form.failure_confirmed} onChange={set("failure_confirmed")}>
          <option value="unassessed">Not assessed</option>
          <option value="yes">Yes, failure found</option>
          <option value="no">No, ruled out</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="m-alert">Linked alert</label>
        <select id="m-alert" className="input" value={form.alert_id} onChange={set("alert_id")}>
          <option value="">None</option>
          {activeAlerts.map((a) => <option key={a.id} value={a.id}>#{a.id} {a.alert_type}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="m-desc">What was done and why</label>
        <textarea id="m-desc" className="input min-h-[72px]" required minLength={5} maxLength={2000} value={form.description} onChange={set("description")} />
      </div>
      <div className="sm:col-span-2 flex items-center gap-3">
        <button className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Record maintenance"}</button>
        {message && <span className="text-sm text-risk-low">{message}</span>}
        {error && <span className="text-sm text-risk-high">{error}</span>}
      </div>
    </form>
  );
}
