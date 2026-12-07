# ahci-bag-configurator

STRATA: a configurator for a premium modular leather bag (AHCI university project),
with a metrics dashboard that shows how shoppers move through it.

- **Configurator** (`/`): choose a starting model, configure the interior pockets in a 3D
  studio, check specs and fit, place an order. Prices in RON, phone-first, liquid glass look.
- **Metrics dashboard** (`/dashboard`): funnel, conversion, time to configure, module and
  finish popularity, capacity friction, specs drop-off, devices, orders. Definitions in
  [`docs/METRICS.md`](docs/METRICS.md). It runs on synthetic demo data until the backend exists.

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 (configurator) and http://localhost:5173/dashboard.
More in [`frontend/README.md`](frontend/README.md).

## Repository

| Path | What |
|---|---|
| `frontend/` | Vite + React + TypeScript + Tailwind app |
| `docs/` | metric definitions and API shapes |
| `reference/` | the original single-file prototype (read-only) |
| `src/`, `pom.xml` | Java backend (Spring Boot, coming next) |
