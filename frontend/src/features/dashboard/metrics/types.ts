import type { FinishId, ModuleId, SilhouetteId, StartKind, StartingModelId, Zone } from '../../../data/types';

// ---------- Events (docs/METRICS.md § Events) ----------

export type Device = 'mobile' | 'tablet' | 'desktop';
export type SpecCheck = 'laptopFit' | 'weatherProof' | 'returnTerms';
export type TrackedStage = 'discover' | 'configure' | 'evaluate' | 'checkout';

interface EventBase {
  sessionId: string;
  /** ISO-8601 time. */
  occurredAt: string;
  device: Device;
  /** Synthetic event from the demo generator / seeder. */
  demo?: boolean;
}

export type AnalyticsEvent = EventBase &
  (
    | { type: 'session_started'; payload: { path: string } }
    | { type: 'stage_viewed'; payload: { stage: TrackedStage } }
    | { type: 'model_selected'; payload: { modelId: StartingModelId; kind: StartKind } }
    | { type: 'finish_changed'; payload: { finishId: FinishId } }
    | { type: 'silhouette_changed'; payload: { silhouetteId: SilhouetteId; droppedModules: ModuleId[] } }
    | { type: 'module_added'; payload: { moduleId: ModuleId; zone: Zone } }
    | { type: 'module_removed'; payload: { moduleId: ModuleId; zone: Zone } }
    | { type: 'capacity_blocked'; payload: { moduleId: ModuleId; usedPercent: number } }
    | { type: 'bag_rotated'; payload: Record<string, never> }
    | {
        type: 'config_locked';
        payload: { silhouetteId: SilhouetteId; finishId: FinishId; moduleIds: ModuleId[]; total: number; usedCapacity: number };
      }
    | { type: 'spec_checked'; payload: { check: SpecCheck } }
    | { type: 'specs_verified'; payload: Record<string, never> }
    | {
        type: 'order_placed';
        payload: { orderNumber: string; total: number; city: string; modelId: StartingModelId | null; moduleIds: ModuleId[] };
      }
  );

export type EventType = AnalyticsEvent['type'];

// ---------- Metrics summary (shape of GET /api/metrics/summary, docs/API.md) ----------

export type FunnelStepId = 'discover' | 'model_selected' | 'config_locked' | 'specs_verified' | 'order_placed';

export interface FunnelStep {
  step: FunnelStepId;
  label: string;
  sessions: number;
  /** 0–1, share of the previous step (first step: share of all sessions). */
  pctOfPrevious: number;
  /** 0–1, share of all sessions. */
  pctOfSessions: number;
}

export interface MetricsSummary {
  range: { from: string; to: string; days: number };
  includeDemo: boolean;
  /** #1 */
  sessions: number;
  /** #2 */
  funnel: FunnelStep[];
  /** #3 */
  conversion: { orders: number; sessions: number; rate: number; target: number };
  /** #4 */
  timeToConfigure: {
    samples: number;
    medianMinutes: number | null;
    p75Minutes: number | null;
    /** 0–1 share of configured sessions under the target. */
    shareUnderTarget: number;
    targetMinutes: number;
    /** 1-minute buckets; the last bucket collects everything at or above `minute`. */
    histogram: { minute: number; label: string; count: number }[];
  };
  /** #5 */
  startingModels: {
    total: number;
    byKind: { kind: StartKind; count: number; share: number }[];
    byModel: { modelId: StartingModelId; title: string; kind: StartKind; count: number; share: number }[];
  };
  /** #6 */
  customisation: { lockedConfigs: number; avgChangesPerConfig: number; identicalToStartShare: number };
  /** #7 */
  modules: {
    byModule: { moduleId: ModuleId; name: string; zone: Zone; count: number; shareOfLocked: number }[];
    zoneShare: { wet: number; dry: number };
  };
  /** #8 */
  capacity: {
    blocked: number;
    blockedPer100Sessions: number;
    topBlocked: { moduleId: ModuleId; name: string; count: number }[];
    silhouetteChanges: number;
    silhouetteChangesWithDrops: number;
    dropShare: number;
  };
  /** #9 */
  specsDropOff: {
    reachedEvaluate: number;
    verified: number;
    notVerified: number;
    byCheck: { check: SpecCheck; label: string; uncheckedSessions: number; share: number }[];
  };
  /** #10 */
  finishes: { finishId: FinishId; name: string; hex: string; count: number; share: number }[];
  /** #11 */
  orderValue: { orders: number; mean: number | null; median: number | null; planningPrice: number };
  /** #12 */
  revenue: { total: number; byCity: { city: string; orders: number; revenue: number }[] };
  /** #13 */
  devices: { device: Device; sessions: number; orders: number; conversion: number }[];
  /** #14 */
  engagement3d: {
    studioVisits: number;
    rotatedVisits: number;
    rotateShare: number;
    rotatorSessions: number;
    rotatorConversion: number;
    nonRotatorSessions: number;
    nonRotatorConversion: number;
  };
  daily: { date: string; sessions: number; orders: number }[];
}

export interface MetricsQuery {
  days: 7 | 30 | 90;
  includeDemo: boolean;
}
