import { getHealth, getModelInfo } from "../api/endpoints";
import { useAsync } from "../hooks/useAsync";
import Panel from "../components/Panel";
import { Loading, ErrorState } from "../components/StateView";
import { Badge } from "../components/StatusPill";
import { formatNumber } from "../utils/format";

const METRIC_LABELS = {
  accuracy: "Accuracy", precision: "Precision", recall: "Recall", f1: "F1 score",
  roc_auc: "ROC-AUC", average_precision: "Average precision", true_positives: "True positives",
};

export default function SystemPage() {
  const health = useAsync(getHealth, [], { intervalMs: 30000 });
  const models = useAsync(getModelInfo, []);

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">System & models</h1>
        <p className="text-sm text-slate-400">Backend status, the model files in use, and the results recorded when each model was trained.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Backend health">
          {health.loading && !health.data && <Loading />}
          {health.error && <ErrorState error={health.error} onRetry={health.reload} />}
          {health.data && (
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <dt className="text-slate-400">Status</dt><dd><Badge tone={health.data.status === "ok" ? "green" : "red"}>{health.data.status}</Badge></dd>
              <dt className="text-slate-400">Models loaded</dt><dd className="text-slate-200">{String(health.data.models_loaded)}</dd>
              <dt className="text-slate-400">Database</dt><dd className="text-slate-200">{health.data.database} ({health.data.database_dialect || "—"})</dd>
              <dt className="text-slate-400">Schema complete</dt><dd className="text-slate-200">{String(health.data.schema_ok)}</dd>
              {health.data.model_load_error && (<><dt className="text-slate-400">Model error</dt><dd className="text-risk-high">{health.data.model_load_error}</dd></>)}
            </dl>
          )}
        </Panel>

        <Panel title="Model files in use">
          {models.loading && !models.data && <Loading />}
          {models.error && <ErrorState error={models.error} onRetry={models.reload} />}
          {models.data?.models_loaded && (
            <dl className="grid grid-cols-1 gap-2 font-mono text-xs text-slate-300 sm:grid-cols-2">
              {Object.entries(models.data.fingerprints).map(([name, hash]) => (
                <div key={name} className="flex justify-between gap-3 rounded-md bg-slate-900 px-3 py-2">
                  <dt className="text-slate-400">{name}</dt><dd>{hash}</dd>
                </div>
              ))}
            </dl>
          )}
          {models.data && !models.data.models_loaded && <p className="text-sm text-risk-high">{models.data.reason}</p>}
        </Panel>
      </div>

      {models.data?.training_results && (
        <Panel title="Training results (held-out test set, as recorded by the training pipelines)">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {Object.entries(models.data.training_results).map(([name, metrics]) => (
              <div key={name}>
                <h3 className="mb-2 text-sm font-semibold text-slate-200">{name.replace("_", " ")}</h3>
                {metrics ? (
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-edge">
                      {Object.entries(metrics).filter(([k, v]) => typeof v === "number" && METRIC_LABELS[k]).map(([k, v]) => (
                        <tr key={k}>
                          <td className="py-1.5 text-slate-400">{METRIC_LABELS[k]}</td>
                          <td className="py-1.5 text-right font-mono text-slate-200">{k === "true_positives" ? v : formatNumber(v, 4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="text-sm text-slate-500">No recorded results.</p>}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">Read from the training output files by the backend. The dashboard does not compute or edit these numbers.</p>
        </Panel>
      )}
    </>
  );
}
