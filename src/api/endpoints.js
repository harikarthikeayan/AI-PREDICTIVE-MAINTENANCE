/**
 * One function per backend endpoint. Components call these; nothing in the UI invents data.
 * Paths match the FastAPI routes in backend/app/routers.
 */
import { api } from "./client";

const unwrap = (promise) => promise.then((response) => response.data);

export const getHealth = () => unwrap(api.get("/health"));
export const getModelInfo = () => unwrap(api.get("/models"));

export const listMachines = ({ limit = 200, offset = 0 } = {}) =>
  unwrap(api.get("/api/v1/machines", { params: { limit, offset } }));

export const getMachine = (machineId) => unwrap(api.get(`/api/v1/machines/${machineId}`));

export const createMachine = (machineId) =>
  unwrap(api.post("/api/v1/machines", { machine_id: machineId }));

export const getMachineHistory = (machineId, { limit = 200, offset = 0 } = {}) =>
  unwrap(api.get(`/api/v1/machines/${machineId}/history`, { params: { limit, offset } }));

export const getReadingExplanation = (machineId, readingId) =>
  unwrap(api.get(`/api/v1/machines/${machineId}/readings/${readingId}/explanation`));

export const submitReading = (machineId, reading) =>
  unwrap(api.post(`/api/v1/machines/${machineId}/readings`, reading));

export const getAnomalies = (machineId, { flaggedOnly = false, limit = 50 } = {}) =>
  unwrap(api.get(`/api/v1/machines/${machineId}/anomalies`, { params: { flagged_only: flaggedOnly, limit } }));

export const getRul = (machineId) => unwrap(api.get(`/api/v1/machines/${machineId}/rul`));

export const listAlerts = ({ status, machineId, alertType, limit = 100, offset = 0 } = {}) =>
  unwrap(
    api.get("/api/v1/alerts", {
      params: {
        ...(status ? { status } : {}),
        ...(machineId ? { machine_id: machineId } : {}),
        ...(alertType ? { alert_type: alertType } : {}),
        limit,
        offset,
      },
    })
  );

export const updateAlertStatus = (alertId, status) =>
  unwrap(api.patch(`/api/v1/alerts/${alertId}`, { status }));

export const listMaintenance = (machineId, { limit = 100 } = {}) =>
  unwrap(api.get(`/api/v1/machines/${machineId}/maintenance`, { params: { limit } }));

export const createMaintenance = (machineId, record) =>
  unwrap(api.post(`/api/v1/machines/${machineId}/maintenance`, record));
