/** Display helpers. They format values returned by the API and never create predictions. */

export const RISK_STYLE = {
  HIGH: { label: "High", text: "text-risk-high", bg: "bg-risk-high/15", ring: "ring-risk-high/40", hex: "#f43f5e" },
  MEDIUM: { label: "Medium", text: "text-risk-medium", bg: "bg-risk-medium/15", ring: "ring-risk-medium/40", hex: "#f59e0b" },
  LOW: { label: "Low", text: "text-risk-low", bg: "bg-risk-low/15", ring: "ring-risk-low/40", hex: "#10b981" },
};

export const riskStyle = (category) => RISK_STYLE[category] || { label: "Unknown", text: "text-slate-400", bg: "bg-slate-700/40", ring: "ring-slate-600", hex: "#64748b" };

export const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

export const formatShortTime = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString(undefined, { month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });
};

export const formatPercent = (probability, digits = 1) =>
  probability === null || probability === undefined ? "—" : `${(probability * 100).toFixed(digits)}%`;

export const formatNumber = (value, digits = 1) =>
  value === null || value === undefined || Number.isNaN(Number(value)) ? "—" : Number(value).toFixed(digits);

/** Find one model's prediction in a reading record returned by the API. */
export const predictionFor = (reading, modelName) =>
  reading?.predictions?.find((p) => p.model_name === modelName) || null;

export const MODEL_LABEL = { xgboost: "XGBoost (primary)", random_forest: "Random Forest" };

export const ACTION_LABEL = {
  INSPECTION: "Inspection",
  TOOL_REPLACEMENT: "Tool replacement",
  REPAIR: "Repair",
  SERVICE: "Service",
  OTHER: "Other",
};
