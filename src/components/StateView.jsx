/** Shown in place of content while loading, when a request fails, or when there is nothing to show. */
export function Loading({ label = "Loading from the backend…" }) {
  return (
    <div className="flex items-center gap-3 py-8 text-sm text-slate-400">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" />
      {label}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="rounded-lg border border-risk-high/40 bg-risk-high/10 p-4 text-sm text-risk-high">
      <p className="font-semibold">The backend returned an error.</p>
      <p className="mt-1 text-slate-300">{error?.message || "Unknown error."}</p>
      {error?.details?.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-xs text-slate-400">
          {error.details.map((d, i) => (
            <li key={i}>{d.field}: {d.problem}</li>
          ))}
        </ul>
      )}
      {onRetry && (
        <button className="btn-ghost mt-3" onClick={onRetry}>Retry</button>
      )}
    </div>
  );
}

export function EmptyState({ children }) {
  return <p className="py-6 text-center text-sm text-slate-500">{children}</p>;
}
