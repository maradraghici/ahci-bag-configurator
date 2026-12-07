# STRATA frontend

Vite + React 19 + TypeScript + Tailwind CSS 4. Two routes:

- `/`: the bag configurator (choose model → 3D studio → specs & fit → checkout)
- `/dashboard`: team metrics dashboard (Recharts), currently on synthetic demo data

## Run

```bash
npm install
npm run dev        # http://localhost:5173 and http://localhost:5173/dashboard
```

Node 20.19+ is required (Vite 8).

| Task | Command |
|---|---|
| Type check | `npm run typecheck` |
| Tests (Vitest) | `npm test` |
| Production build → `dist/` | `npm run build` |
| Preview the build | `npm run preview` |

## Layout

```
src/
  main.tsx                 router: / and /dashboard (lazy)
  App.tsx                  configurator state + layout
  styles/global.css        liquid glass design system (from the prototype)
  data/                    catalog (finishes, silhouettes, modules, starting models) + types
  components/              backdrop, exploded stack, 3D bag, miniature, liquid tank, tilt glass
  hooks/useTilt.ts
  lib/motion.ts            reduced-motion check, grain texture, CSS-variable style type
  features/
    RedRouteNav.tsx        toolbar stepper + mobile tab bar
    discover/ studio/ evaluate/ checkout/   one folder per red-route stage
    dashboard/             page, sections, chart tokens
      metrics/             event + summary types, computeMetrics, demo data, data source
```

The original single-file prototype is kept in `../reference/` for comparison.
