# Metrics dashboard

Purpose: let the team see how shoppers use the configurator and test the assumptions
from the AHCI draft with data instead of the two synthetic interviews. Every metric
below names the assumption or user story it checks.

## Events (sent by the frontend, step 2.2)

Every event: `sessionId` (anonymous UUID), `type`, `occurredAt` (ISO time),
`device` (`mobile` < 768px ≤ `tablet` < 1024px ≤ `desktop`), `payload` (JSON, may be empty).

| type | when | payload |
|---|---|---|
| `session_started` | first load of the configurator in a session | `{ "path": "/" }` |
| `stage_viewed` | a red-route stage becomes active | `{ "stage": "discover" \| "configure" \| "evaluate" \| "checkout" }` |
| `model_selected` | step 1, a starting model is chosen | `{ "modelId": "work-pro", "kind": "predefined" \| "base" }` |
| `finish_changed` | exterior finish changed | `{ "finishId": "cobalt-storm" }` |
| `silhouette_changed` | tote ↔ carryall | `{ "silhouetteId": "carryall", "droppedModules": ["..."] }` |
| `module_added` | a pocket module added | `{ "moduleId": "wet-vault", "zone": "wet" }` |
| `module_removed` | a pocket module removed | `{ "moduleId": "a4-folio", "zone": "dry" }` |
| `capacity_blocked` | adding a module was refused (over capacity) | `{ "moduleId": "...", "usedPercent": 92 }` |
| `bag_rotated` | first drag of the 3D bag in a stage visit | `{}` |
| `config_locked` | step 2 confirmed | `{ "silhouetteId", "finishId", "moduleIds": [...], "total": 415, "usedCapacity": 66 }` |
| `spec_checked` | a step 3 confirmation ticked | `{ "check": "laptopFit" \| "weatherProof" \| "returnTerms" }` |
| `specs_verified` | step 3 completed | `{}` |
| `order_placed` | step 4 order submitted | `{ "orderNumber", "total", "city", "modelId", "moduleIds": [...] }` |

Never put name, email or street address in a payload.

## Metrics (computed by `MetricsService`, step 2.3)

A "session" is a distinct `sessionId` with `session_started` in the date range.

| # | Metric | Definition | Why it matters (from the draft) |
|---|---|---|---|
| 1 | Sessions | count of sessions | traffic baseline |
| 2 | Red-route funnel | sessions reaching each stage: discover → model selected → config locked → specs verified → order placed; % of previous step and % of sessions | the four red routes; where shoppers drop off |
| 3 | Conversion rate | orders ÷ sessions | business plan assumes **2%** conversion |
| 4 | Time to configure | median and p75 minutes from `model_selected` to `config_locked` | user story: customise in **under 5 minutes** on a phone; show share of sessions under 5 min |
| 5 | Predefined vs base | share of `model_selected` by kind, and by model id | interviews: people prefer **ready layouts** over designing (A6) |
| 6 | Customisation depth | average modules added + removed per locked config; % of locked configs identical to their starting model | how much people actually customise |
| 7 | Module popularity | count of each module in locked configs; wet vs dry share | wet/dry separation matters more than pocket count |
| 8 | Capacity friction | `capacity_blocked` per 100 sessions, top modules blocked; % of `silhouette_changed` with dropped modules | is the capacity rule confusing? |
| 9 | Specs & fit drop-off | sessions that reached evaluate but didn't verify, split by which check was left unticked | "does my 16-inch laptop fit?" and material doubts block purchase |
| 10 | Finish popularity | share of each finish in locked configs | material/colour demand |
| 11 | Average order value | mean and median `total` of orders, vs the **300 RON** planning price | pricing assumption |
| 12 | Revenue | sum of order totals; orders by city (Bucharest first) | revenue scenario (35,700 RON / year base case) |
| 13 | Device split | sessions and conversion by device | the product is **phone-first** |
| 14 | 3D engagement | % of studio visits with `bag_rotated`; conversion of rotators vs non-rotators | does the 3D preview help? |

## Dashboard layout (step 2.4, route `/dashboard`)

Liquid glass panels, same tokens as the configurator. Phone: one column; desktop: grid.

1. **Header:** title, date range (7 / 30 / 90 days), "include demo data" toggle.
2. **KPI row** (glass tiles): Sessions, Conversion rate (with 2% target marker), Median
   time to configure (with 5 min target), Average order value (vs 300 RON), Revenue.
3. **Funnel:** horizontal bar funnel of the red route with % and drop-off between steps.
4. **Time to configure:** histogram in 1-minute buckets with a 5-minute reference line.
5. **Layouts:** donut predefined vs base; bar of starting models.
6. **Modules:** horizontal bars per module, coloured by zone (wet = cobalt, dry = leather);
   capacity friction numbers beside it. On the dark glass the marks use the lighter steps
   of those hues (wet `#4D8BE8`, dry `#D08A5A`), because `#023e8a` and `#8B4A24` fall
   below 3:1 contrast there. Chart colours live in
   `frontend/src/features/dashboard/chartTokens.ts`.
7. **Specs & fit drop-off:** bars per unticked check.
8. **Finishes:** swatches with share (use each finish's hex).
9. **Devices:** sessions and conversion per device.
10. **Orders by city** table and **daily sessions / orders** line chart.

Each chart has a one-line caption that says what assumption it tests.

## Current implementation

Until the backend exists (steps 2.1–2.3), the dashboard computes every metric in the
browser: `frontend/src/features/dashboard/metrics/computeMetrics.ts` runs over synthetic
sessions from `demoEvents.ts` (about 11 a day for 90 days, flagged `demo: true`, deterministic
per day). With "include demo data" off, the dashboard shows its empty state. The page
is labelled "Synthetic demo data" whenever demo events are included. `computeMetrics.test.ts`
pins every metric on a hand-made event set and is the reference for `MetricsService`.
To switch to the API, replace the body of `metrics/source.ts` with a `fetch` of
`GET /api/metrics/summary` (shape: `docs/API.md`).

Extra figures shown beside the charts: annualised revenue run-rate vs the 35,700 RON
base case, and 3D engagement (#14) and customisation depth (#6) as stat tiles.
