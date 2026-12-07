# API

All endpoints are under `/api`. JSON, money in whole RON, times in ISO-8601. Errors are
RFC 9457 `ProblemDetail`.

## `POST /api/events` (step 2.2)

Batch of analytics events. Body: `{ "events": AnalyticsEvent[] }`, `202 Accepted`.
Event types and payloads: `docs/METRICS.md`. TypeScript shape:
`frontend/src/features/dashboard/metrics/types.ts` (`AnalyticsEvent`).

## `GET /api/metrics/summary?from=&to=&includeDemo=` (step 2.3)

- `from`, `to`: ISO dates, `to` exclusive. Default: the last 30 days including today.
- `includeDemo`: `true` | `false` (default `false`).

Response: `MetricsSummary` in `frontend/src/features/dashboard/metrics/types.ts`. The
browser reference implementation is `computeMetrics.ts` and must give the same numbers.
Example (illustrative values, arrays shortened):

```jsonc
{
  "range": { "from": "2026-11-08T00:00:00Z", "to": "2026-12-08T00:00:00Z", "days": 30 },
  "includeDemo": true,
  "sessions": 326,                                  // #1
  "funnel": [                                       // #2
    { "step": "discover", "label": "Viewed models", "sessions": 326, "pctOfPrevious": 1, "pctOfSessions": 1 },
    { "step": "model_selected", "label": "Model selected", "sessions": 226, "pctOfPrevious": 0.69, "pctOfSessions": 0.69 }
    // config_locked, specs_verified, order_placed
  ],
  "conversion": { "orders": 14, "sessions": 326, "rate": 0.043, "target": 0.02 },          // #3
  "timeToConfigure": {                              // #4
    "samples": 129, "medianMinutes": 3.4, "p75Minutes": 4.9, "shareUnderTarget": 0.73, "targetMinutes": 5,
    "histogram": [{ "minute": 0, "label": "0–1", "count": 3 } /* … "14+" */]
  },
  "startingModels": {                               // #5
    "total": 226,
    "byKind": [{ "kind": "predefined", "count": 160, "share": 0.71 }, { "kind": "base", "count": 66, "share": 0.29 }],
    "byModel": [{ "modelId": "work-pro", "title": "The Executive Work Tote", "kind": "predefined", "count": 84, "share": 0.37 }]
  },
  "customisation": { "lockedConfigs": 129, "avgChangesPerConfig": 1.6, "identicalToStartShare": 0.31 },  // #6
  "modules": {                                      // #7
    "byModule": [{ "moduleId": "laptop-sleeve", "name": "16\" Laptop Cradle", "zone": "dry", "count": 80, "shareOfLocked": 0.62 }],
    "zoneShare": { "wet": 0.33, "dry": 0.67 }
  },
  "capacity": {                                     // #8
    "blocked": 9, "blockedPer100Sessions": 2.8,
    "topBlocked": [{ "moduleId": "laptop-sleeve", "name": "16\" Laptop Cradle", "count": 4 }],
    "silhouetteChanges": 18, "silhouetteChangesWithDrops": 3, "dropShare": 0.17
  },
  "specsDropOff": {                                 // #9
    "reachedEvaluate": 129, "verified": 82, "notVerified": 47,
    "byCheck": [{ "check": "laptopFit", "label": "Dimensions & device fit", "uncheckedSessions": 40, "share": 0.85 }]
  },
  "finishes": [{ "finishId": "saddle-cognac", "name": "Saddle Cognac Leather", "hex": "#8B4A24", "count": 50, "share": 0.39 }],  // #10
  "orderValue": { "orders": 14, "mean": 434, "median": 415, "planningPrice": 300 },     // #11
  "revenue": { "total": 6075, "byCity": [{ "city": "Bucharest", "orders": 7, "revenue": 3010 }] },  // #12
  "devices": [{ "device": "mobile", "sessions": 190, "orders": 6, "conversion": 0.032 }],            // #13
  "engagement3d": {                                 // #14
    "studioVisits": 226, "rotatedVisits": 135, "rotateShare": 0.6,
    "rotatorSessions": 135, "rotatorConversion": 0.07, "nonRotatorSessions": 91, "nonRotatorConversion": 0.03
  },
  "daily": [{ "date": "2026-11-08", "sessions": 12, "orders": 0 }]
}
```

Shares and rates are fractions (0–1); the UI formats them as percentages.

Catalog, quote and order endpoints arrive in step 3.
