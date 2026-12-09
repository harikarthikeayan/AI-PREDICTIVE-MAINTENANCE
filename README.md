# Predictive Maintenance Dashboard

React dashboard for the predictive maintenance API. Every value on screen comes from a backend response. Nothing in the UI computes a prediction.

## Stack

React 18 · Vite 5 · Tailwind CSS 3 · Recharts 2 · Axios · React Router 6

## Run it

Start the backend first (see `documentation/report/backend_api_report.md`), then:

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

The dev server proxies `/api`, `/health` and `/models` to the backend at `http://127.0.0.1:8000`.
To use another backend address: `API_TARGET=http://host:port npm run dev`.

To serve a built copy:

```bash
npm run build
npm run preview      # http://localhost:4173
```

To load demonstration data through the API (synthetic values, real predictions):

```bash
python database/scripts/seed_demo_data.py --api http://127.0.0.1:8000
```

## Pages

| Route | Shows | Backend endpoints |
|---|---|---|
| `/` | Fleet KPIs, machines sorted by risk, add machine | `GET /api/v1/machines`, `GET /api/v1/alerts`, `POST /api/v1/machines` |
| `/machines/:id` | Failure risk (XGBoost and Random Forest), anomaly result, SHAP explanation, RUL status, sensor trends, risk history, anomaly table, alerts, maintenance history and forms, reading submission | `GET /api/v1/machines/:id`, `/history`, `/readings/:rid/explanation`, `/anomalies`, `/rul`, `/maintenance`; `POST` readings and maintenance; alerts via `PATCH` |
| `/alerts` | Alerts filtered by status, acknowledge and resolve | `GET /api/v1/alerts`, `PATCH /api/v1/alerts/:id` |
| `/system` | Backend health, model fingerprints, recorded training results | `GET /health`, `GET /models` |

## Layout

```
src/
  api/          axios client (error normalisation) and one function per endpoint
  hooks/        useAsync: loads data, refreshes on an interval, ignores stale responses
  utils/        display formatting; no prediction logic
  components/   panels, charts (Recharts), alert list, forms, state views
  pages/        one component per route
  styles/       Tailwind base plus shared component classes
```

## Notes for users

- **Scores are rankings, not probabilities.** The models were trained with class weights, so the percentages show how strongly a model ranks a reading. Use the category and the trend.
- **Remaining useful life** is reported by the backend. The RUL model was trained on NASA C-MAPSS engine histories, which use different sensors, so it gives no estimate for these machines and the panel says why.
- **Demo data is synthetic.** It describes a simulated tool wearing out, for demonstrating the dashboard.
