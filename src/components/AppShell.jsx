import { NavLink, Outlet } from "react-router-dom";
import { useAsync } from "../hooks/useAsync";
import { getHealth } from "../api/endpoints";

const NAV = [
  { to: "/", label: "Machine overview", icon: "▦" },
  { to: "/alerts", label: "Maintenance alerts", icon: "⚠" },
  { to: "/system", label: "System & models", icon: "⚙" },
];

function BackendStatus() {
  const { data, error } = useAsync(getHealth, [], { intervalMs: 30000 });
  let tone = "bg-slate-500", text = "Checking backend…";
  if (error) { tone = "bg-risk-high"; text = "Backend unreachable"; }
  else if (data) {
    if (data.status === "ok") { tone = "bg-risk-low"; text = "Backend online · models loaded"; }
    else { tone = "bg-risk-medium"; text = data.models_loaded ? "Backend degraded · check schema" : "Backend online · models not loaded"; }
  }
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-edge bg-slate-900 px-3 py-1 text-xs text-slate-300">
      <span className={`h-2 w-2 rounded-full ${tone}`} />
      {text}
    </span>
  );
}

export default function AppShell() {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-edge bg-slate-950 px-4 py-6 md:flex">
        <div className="mb-8 px-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">Predictive</p>
          <p className="text-lg font-semibold text-slate-100">Maintenance</p>
        </div>
        <nav className="space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-500/30" : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                }`
              }
            >
              <span className="w-4 text-center">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto px-2 pt-8 text-xs leading-relaxed text-slate-600">
          Model scores are rankings for alerting, not calibrated probabilities. Demo data is synthetic.
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-edge bg-slate-950/80 px-6 py-4 backdrop-blur">
          <p className="text-sm text-slate-400">Industrial machine health monitoring</p>
          <BackendStatus />
        </header>
        <main className="flex-1 space-y-6 px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
