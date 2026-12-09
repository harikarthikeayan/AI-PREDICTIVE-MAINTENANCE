import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Load data from the API and keep it fresh.
 *
 * - Returns { data, error, loading, reload }.
 * - Re-runs when `deps` change, and every `intervalMs` if given (live refresh).
 * - Ignores responses from requests that were superseded, so a slow old response
 *   cannot overwrite newer data.
 */
export function useAsync(fetcher, deps = [], { intervalMs = null } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const requestId = useRef(0);

  const run = useCallback(async () => {
    const id = ++requestId.current;
    setState((prev) => ({ ...prev, loading: prev.data === null }));
    try {
      const data = await fetcher();
      if (id === requestId.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (id === requestId.current) setState((prev) => ({ ...prev, error, loading: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
    if (!intervalMs) return undefined;
    const timer = setInterval(run, intervalMs);
    return () => clearInterval(timer);
  }, [run, intervalMs]);

  return { ...state, reload: run };
}
