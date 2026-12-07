import { EXTERIOR_FINISHES, POCKET_MODULES, STARTING_MODELS, findModule } from '../../../data/catalog';
import type { ModuleId, StartKind } from '../../../data/types';
import type { AnalyticsEvent, Device, FunnelStepId, MetricsSummary, SpecCheck } from './types';

/*
 * Client-side reference implementation of every metric in docs/METRICS.md.
 * The backend MetricsService (step 2.3) computes the same numbers with SQL; until then the
 * dashboard runs this over the demo events. Keep the two in step.
 */

export const CONVERSION_TARGET = 0.02;
export const TIME_TARGET_MINUTES = 5;
export const PLANNING_PRICE_RON = 300;
const HISTOGRAM_BUCKETS = 15; // 0–1 … 13–14, then "14+"

const FUNNEL_LABELS: Record<FunnelStepId, string> = {
  discover: 'Viewed models',
  model_selected: 'Model selected',
  config_locked: 'Config locked',
  specs_verified: 'Specs verified',
  order_placed: 'Order placed'
};

export const CHECK_LABELS: Record<SpecCheck, string> = {
  laptopFit: 'Dimensions & device fit',
  weatherProof: 'Modules & weather seal',
  returnTerms: '30-day trial & warranty'
};

const DEVICES: Device[] = ['mobile', 'tablet', 'desktop'];
const CHECKS: SpecCheck[] = ['laptopFit', 'weatherProof', 'returnTerms'];

const ratio = (a: number, b: number) => (b > 0 ? a / b : 0);

/** Linear-interpolated percentile of an ascending-sorted list (p in 0–1). */
export const percentile = (sorted: readonly number[], p: number): number | null => {
  if (sorted.length === 0) return null;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
};

const localDateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

type Of<T extends AnalyticsEvent['type']> = Extract<AnalyticsEvent, { type: T }>;

/**
 * @param events any events; only sessions with `session_started` in [from, to) are counted,
 *               and all of those sessions' events are used.
 */
export function computeMetrics(events: readonly AnalyticsEvent[], from: Date, to: Date, includeDemo: boolean): MetricsSummary {
  const fromMs = from.getTime();
  const toMs = to.getTime();

  // Group by session, keep sessions that started in range.
  const bySession = new Map<string, AnalyticsEvent[]>();
  for (const e of events) {
    if (!includeDemo && e.demo) continue;
    const list = bySession.get(e.sessionId);
    if (list) list.push(e);
    else bySession.set(e.sessionId, [e]);
  }
  const sessions: { id: string; device: Device; start: number; events: AnalyticsEvent[] }[] = [];
  for (const [id, list] of bySession) {
    const start = list.find((e) => e.type === 'session_started');
    if (!start) continue;
    const t = Date.parse(start.occurredAt);
    if (t < fromMs || t >= toMs) continue;
    list.sort((a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt));
    sessions.push({ id, device: start.device, start: t, events: list });
  }
  const sessionCount = sessions.length;

  const has = (s: (typeof sessions)[number], type: AnalyticsEvent['type']) => s.events.some((e) => e.type === type);
  const ofType = <T extends AnalyticsEvent['type']>(s: (typeof sessions)[number], type: T) =>
    s.events.filter((e): e is Of<T> => e.type === type);

  // #2 Funnel
  const funnelCounts: [FunnelStepId, number][] = [
    ['discover', sessions.filter((s) => s.events.some((e) => e.type === 'stage_viewed' && e.payload.stage === 'discover')).length],
    ['model_selected', sessions.filter((s) => has(s, 'model_selected')).length],
    ['config_locked', sessions.filter((s) => has(s, 'config_locked')).length],
    ['specs_verified', sessions.filter((s) => has(s, 'specs_verified')).length],
    ['order_placed', sessions.filter((s) => has(s, 'order_placed')).length]
  ];
  const funnel = funnelCounts.map(([step, count], i) => ({
    step,
    label: FUNNEL_LABELS[step],
    sessions: count,
    pctOfPrevious: ratio(count, i === 0 ? sessionCount : funnelCounts[i - 1][1]),
    pctOfSessions: ratio(count, sessionCount)
  }));

  // Orders (#3, #11, #12, #13)
  const orders = sessions.flatMap((s) => ofType(s, 'order_placed').map((o) => ({ ...o.payload, device: s.device })));
  const orderSessions = new Set(sessions.filter((s) => has(s, 'order_placed')).map((s) => s.id));

  // #4 Time to configure
  const durations: number[] = [];
  for (const s of sessions) {
    const sel = s.events.find((e) => e.type === 'model_selected');
    if (!sel) continue;
    const selT = Date.parse(sel.occurredAt);
    const lock = s.events.find((e) => e.type === 'config_locked' && Date.parse(e.occurredAt) >= selT);
    if (!lock) continue;
    durations.push((Date.parse(lock.occurredAt) - selT) / 60000);
  }
  durations.sort((a, b) => a - b);
  const histogram = Array.from({ length: HISTOGRAM_BUCKETS }, (_, m) => ({
    minute: m,
    label: m === HISTOGRAM_BUCKETS - 1 ? `${m}+` : `${m}–${m + 1}`,
    count: 0
  }));
  for (const d of durations) histogram[Math.min(HISTOGRAM_BUCKETS - 1, Math.floor(d))].count += 1;

  // #5 Predefined vs base
  const selections = sessions.flatMap((s) => ofType(s, 'model_selected').map((e) => e.payload));
  const kinds: StartKind[] = ['predefined', 'base'];

  // #6, #7, #10 Locked configs: the last lock of each session, with the model chosen before it
  const locked: { moduleIds: ModuleId[]; finishId: string; silhouetteId: string; changes: number; identical: boolean }[] = [];
  for (const s of sessions) {
    const locks = ofType(s, 'config_locked');
    if (locks.length === 0) continue;
    const lock = locks[locks.length - 1];
    const lockT = Date.parse(lock.occurredAt);
    const before = s.events.filter((e) => Date.parse(e.occurredAt) <= lockT);
    const models = before.filter((e): e is Of<'model_selected'> => e.type === 'model_selected');
    const model = STARTING_MODELS.find((m) => m.id === models[models.length - 1]?.payload.modelId);
    const firstSelT = models.length ? Date.parse(models[0].occurredAt) : -Infinity;
    const changes = before.filter(
      (e) => (e.type === 'module_added' || e.type === 'module_removed') && Date.parse(e.occurredAt) >= firstSelT
    ).length;
    const identical =
      !!model &&
      model.finishId === lock.payload.finishId &&
      model.silhouetteId === lock.payload.silhouetteId &&
      sameSet(model.modules, lock.payload.moduleIds);
    locked.push({ ...lock.payload, changes, identical });
  }
  const moduleCounts = POCKET_MODULES.map((m) => ({
    moduleId: m.id,
    name: m.shortName,
    zone: m.zone,
    count: locked.filter((c) => c.moduleIds.includes(m.id)).length,
    shareOfLocked: 0
  }))
    .map((m) => ({ ...m, shareOfLocked: ratio(m.count, locked.length) }))
    .sort((a, b) => b.count - a.count);
  const wetCount = moduleCounts.filter((m) => m.zone === 'wet').reduce((n, m) => n + m.count, 0);
  const allModuleCount = moduleCounts.reduce((n, m) => n + m.count, 0);

  // #8 Capacity friction
  const blockedEvents = sessions.flatMap((s) => ofType(s, 'capacity_blocked'));
  const blockedByModule = new Map<ModuleId, number>();
  for (const b of blockedEvents) blockedByModule.set(b.payload.moduleId, (blockedByModule.get(b.payload.moduleId) ?? 0) + 1);
  const silhouetteChanges = sessions.flatMap((s) => ofType(s, 'silhouette_changed'));
  const silhouetteDrops = silhouetteChanges.filter((e) => e.payload.droppedModules.length > 0).length;

  // #9 Specs & fit drop-off
  const reachedEvaluate = sessions.filter((s) => s.events.some((e) => e.type === 'stage_viewed' && e.payload.stage === 'evaluate'));
  const notVerified = reachedEvaluate.filter((s) => !has(s, 'specs_verified'));
  const byCheck = CHECKS.map((check) => {
    const unchecked = notVerified.filter((s) => !s.events.some((e) => e.type === 'spec_checked' && e.payload.check === check)).length;
    return { check, label: CHECK_LABELS[check], uncheckedSessions: unchecked, share: ratio(unchecked, notVerified.length) };
  });

  // #11 AOV
  const totals = orders.map((o) => o.total).sort((a, b) => a - b);
  const revenueTotal = totals.reduce((n, t) => n + t, 0);

  // #12 Orders by city
  const cityMap = new Map<string, { orders: number; revenue: number }>();
  for (const o of orders) {
    const c = cityMap.get(o.city) ?? { orders: 0, revenue: 0 };
    c.orders += 1;
    c.revenue += o.total;
    cityMap.set(o.city, c);
  }

  // #14 3D engagement
  const studioVisits = sessions.reduce((n, s) => n + s.events.filter((e) => e.type === 'stage_viewed' && e.payload.stage === 'configure').length, 0);
  const rotatedVisits = sessions.reduce((n, s) => n + ofType(s, 'bag_rotated').length, 0);
  const studioSessions = sessions.filter((s) => s.events.some((e) => e.type === 'stage_viewed' && e.payload.stage === 'configure'));
  const rotators = studioSessions.filter((s) => has(s, 'bag_rotated'));
  const nonRotators = studioSessions.filter((s) => !has(s, 'bag_rotated'));
  const conv = (list: typeof sessions) => ratio(list.filter((s) => orderSessions.has(s.id)).length, list.length);

  // Daily series: one row per local calendar day in range
  const daily: MetricsSummary['daily'] = [];
  const dayIndex = new Map<string, number>();
  for (let d = new Date(from); d.getTime() < toMs; d.setDate(d.getDate() + 1)) {
    dayIndex.set(localDateKey(d), daily.length);
    daily.push({ date: localDateKey(d), sessions: 0, orders: 0 });
  }
  for (const s of sessions) {
    const i = dayIndex.get(localDateKey(new Date(s.start)));
    if (i === undefined) continue;
    daily[i].sessions += 1;
    daily[i].orders += ofType(s, 'order_placed').length;
  }

  return {
    range: { from: from.toISOString(), to: to.toISOString(), days: daily.length },
    includeDemo,
    sessions: sessionCount,
    funnel,
    conversion: { orders: orders.length, sessions: sessionCount, rate: ratio(orderSessions.size, sessionCount), target: CONVERSION_TARGET },
    timeToConfigure: {
      samples: durations.length,
      medianMinutes: percentile(durations, 0.5),
      p75Minutes: percentile(durations, 0.75),
      shareUnderTarget: ratio(durations.filter((d) => d < TIME_TARGET_MINUTES).length, durations.length),
      targetMinutes: TIME_TARGET_MINUTES,
      histogram
    },
    startingModels: {
      total: selections.length,
      byKind: kinds.map((kind) => {
        const count = selections.filter((s) => s.kind === kind).length;
        return { kind, count, share: ratio(count, selections.length) };
      }),
      byModel: STARTING_MODELS.map((m) => {
        const count = selections.filter((s) => s.modelId === m.id).length;
        return { modelId: m.id, title: m.title, kind: m.kind, count, share: ratio(count, selections.length) };
      })
    },
    customisation: {
      lockedConfigs: locked.length,
      avgChangesPerConfig: ratio(
        locked.reduce((n, c) => n + c.changes, 0),
        locked.length
      ),
      identicalToStartShare: ratio(locked.filter((c) => c.identical).length, locked.length)
    },
    modules: { byModule: moduleCounts, zoneShare: { wet: ratio(wetCount, allModuleCount), dry: ratio(allModuleCount - wetCount, allModuleCount) } },
    capacity: {
      blocked: blockedEvents.length,
      blockedPer100Sessions: ratio(blockedEvents.length * 100, sessionCount),
      topBlocked: [...blockedByModule.entries()]
        .map(([moduleId, count]) => ({ moduleId, name: findModule(moduleId)?.shortName ?? moduleId, count }))
        .sort((a, b) => b.count - a.count),
      silhouetteChanges: silhouetteChanges.length,
      silhouetteChangesWithDrops: silhouetteDrops,
      dropShare: ratio(silhouetteDrops, silhouetteChanges.length)
    },
    specsDropOff: {
      reachedEvaluate: reachedEvaluate.length,
      verified: reachedEvaluate.length - notVerified.length,
      notVerified: notVerified.length,
      byCheck
    },
    finishes: EXTERIOR_FINISHES.map((f) => {
      const count = locked.filter((c) => c.finishId === f.id).length;
      return { finishId: f.id, name: f.name, hex: f.hex, count, share: ratio(count, locked.length) };
    }).sort((a, b) => b.count - a.count),
    orderValue: {
      orders: totals.length,
      mean: totals.length ? revenueTotal / totals.length : null,
      median: percentile(totals, 0.5),
      planningPrice: PLANNING_PRICE_RON
    },
    revenue: {
      total: revenueTotal,
      byCity: [...cityMap.entries()].map(([city, v]) => ({ city, ...v })).sort((a, b) => b.orders - a.orders || b.revenue - a.revenue)
    },
    devices: DEVICES.map((device) => {
      const list = sessions.filter((s) => s.device === device);
      const deviceOrders = list.filter((s) => orderSessions.has(s.id)).length;
      return { device, sessions: list.length, orders: deviceOrders, conversion: ratio(deviceOrders, list.length) };
    }),
    engagement3d: {
      studioVisits,
      rotatedVisits,
      rotateShare: ratio(rotatedVisits, studioVisits),
      rotatorSessions: rotators.length,
      rotatorConversion: conv(rotators),
      nonRotatorSessions: nonRotators.length,
      nonRotatorConversion: conv(nonRotators)
    },
    daily
  };
}
