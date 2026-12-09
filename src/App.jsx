import { Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import OverviewPage from "./pages/OverviewPage";
import MachineDetailPage from "./pages/MachineDetailPage";
import AlertsPage from "./pages/AlertsPage";
import SystemPage from "./pages/SystemPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/machines/:machineId" element={<MachineDetailPage />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/system" element={<SystemPage />} />
        <Route path="*" element={<p className="text-slate-400">Page not found.</p>} />
      </Route>
    </Routes>
  );
}
