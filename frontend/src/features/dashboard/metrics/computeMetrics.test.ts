import { describe, expect, it } from 'vitest';
import { computeMetrics, percentile } from './computeMetrics';
import { generateDemoEvents } from './demoEvents';
import { rangeFor } from './source';
import type { AnalyticsEvent, Device } from './types';

const at = (h: number, m = 0, day = 10) => new Date(2026, 2, day, h, m).toISOString();
const ev = (sessionId: string, device: Device, occurredAt: string, e: Pick<AnalyticsEvent, 'type' | 'payload'>) =>
  ({ sessionId, device, occurredAt, ...e }) as AnalyticsEvent;

// Hand-made day with known answers.
const s1 = (t: (h: number, m?: number) => string): AnalyticsEvent[] => [
  ev('s1', 'mobile', t(10, 0), { type: 'session_started', payload: { path: '/' } }),
  ev('s1', 'mobile', t(10, 0), { type: 'stage_viewed', payload: { stage: 'discover' } }),
  ev('s1', 'mobile', t(10, 1), { type: 'model_selected', payload: { modelId: 'work-pro', kind: 'predefined' } }),
  ev('s1', 'mobile', t(10, 1), { type: 'stage_viewed', payload: { stage: 'configure' } }),
  ev('s1', 'mobile', t(10, 2), { type: 'bag_rotated', payload: {} }),
  ev('s1', 'mobile', t(10, 4), {
    type: 'config_locked',
    payload: { silhouetteId: 'tote', finishId: 'saddle-cognac', moduleIds: ['laptop-sleeve', 'a4-folio', 'cable-pod', 'quick-leash'], total: 415, usedCapacity: 66 }
  }),
  ev('s1', 'mobile', t(10, 4), { type: 'stage_viewed', payload: { stage: 'evaluate' } }),
  ev('s1', 'mobile', t(10, 5), { type: 'spec_checked', payload: { check: 'laptopFit' } }),
  ev('s1', 'mobile', t(10, 5), { type: 'spec_checked', payload: { check: 'weatherProof' } }),
  ev('s1', 'mobile', t(10, 5), { type: 'spec_checked', payload: { check: 'returnTerms' } }),
  ev('s1', 'mobile', t(10, 5), { type: 'specs_verified', payload: {} }),
  ev('s1', 'mobile', t(10, 6), { type: 'stage_viewed', payload: { stage: 'checkout' } }),
  ev('s1', 'mobile', t(10, 8), {
    type: 'order_placed',
    payload: { orderNumber: 'STR-100001', total: 415, city: 'Bucharest', modelId: 'work-pro', moduleIds: ['laptop-sleeve', 'a4-folio', 'cable-pod', 'quick-leash'] }
  })
];

const events: AnalyticsEvent[] = [
  ...s1((h, m) => at(h, m)),
  // s2: clean base, two changes, one capacity block, stops at specs with two checks open
  ev('s2', 'desktop', at(11, 0), { type: 'session_started', payload: { path: '/' } }),
  ev('s2', 'desktop', at(11, 0), { type: 'stage_viewed', payload: { stage: 'discover' } }),
  ev('s2', 'desktop', at(11, 1), { type: 'model_selected', payload: { modelId: 'clean-base', kind: 'base' } }),
  ev('s2', 'desktop', at(11, 1), { type: 'stage_viewed', payload: { stage: 'configure' } }),
  ev('s2', 'desktop', at(11, 2), { type: 'module_added', payload: { moduleId: 'wet-vault', zone: 'wet' } }),
  ev('s2', 'desktop', at(11, 3), { type: 'module_added', payload: { moduleId: 'a4-folio', zone: 'dry' } }),
  ev('s2', 'desktop', at(11, 4), { type: 'capacity_blocked', payload: { moduleId: 'laptop-sleeve', usedPercent: 90 } }),
  ev('s2', 'desktop', at(11, 5), { type: 'silhouette_changed', payload: { silhouetteId: 'tote', droppedModules: [] } }),
  ev('s2', 'desktop', at(11, 8), {
    type: 'config_locked',
    payload: { silhouetteId: 'tote', finishId: 'espresso-hide', moduleIds: ['wet-vault', 'a4-folio'], total: 370, usedCapacity: 42 }
  }),
  ev('s2', 'desktop', at(11, 8), { type: 'stage_viewed', payload: { stage: 'evaluate' } }),
  ev('s2', 'desktop', at(11, 9), { type: 'spec_checked', payload: { check: 'weatherProof' } }),
  // s3: bounced
  ev('s3', 'mobile', at(12, 0), { type: 'session_started', payload: { path: '/' } }),
  ev('s3', 'mobile', at(12, 0), { type: 'stage_viewed', payload: { stage: 'discover' } }),
  // s4: the day before, out of range
  ...s1((h, m) => at(h, m, 9)).map((e) => ({ ...e, sessionId: 's4' }))
];

const from = new Date(2026, 2, 10);
const to = new Date(2026, 2, 11);
const m = computeMetrics(events, from, to, true);

describe('computeMetrics on a hand-made day', () => {
  it('#1 counts sessions that started in range', () => {
    expect(m.sessions).toBe(3);
    expect(m.daily).toEqual([{ date: '2026-03-10', sessions: 3, orders: 1 }]);
  });

  it('#2 funnel with step and session percentages', () => {
    expect(m.funnel.map((f) => f.sessions)).toEqual([3, 2, 2, 1, 1]);
    expect(m.funnel[3].pctOfPrevious).toBeCloseTo(0.5);
    expect(m.funnel[4].pctOfSessions).toBeCloseTo(1 / 3);
  });

  it('#3 conversion', () => {
    expect(m.conversion.rate).toBeCloseTo(1 / 3);
    expect(m.conversion.target).toBe(0.02);
  });

  it('#4 time to configure', () => {
    expect(m.timeToConfigure.samples).toBe(2);
    expect(m.timeToConfigure.medianMinutes).toBeCloseTo(5);
    expect(m.timeToConfigure.p75Minutes).toBeCloseTo(6);
    expect(m.timeToConfigure.shareUnderTarget).toBeCloseTo(0.5);
    expect(m.timeToConfigure.histogram[3].count).toBe(1);
    expect(m.timeToConfigure.histogram[7].count).toBe(1);
  });

  it('#5 predefined vs base', () => {
    expect(m.startingModels.byKind).toEqual([
      { kind: 'predefined', count: 1, share: 0.5 },
      { kind: 'base', count: 1, share: 0.5 }
    ]);
  });

  it('#6 customisation depth', () => {
    expect(m.customisation.lockedConfigs).toBe(2);
    expect(m.customisation.avgChangesPerConfig).toBeCloseTo(1);
    expect(m.customisation.identicalToStartShare).toBeCloseTo(0.5);
  });

  it('#7 module popularity and wet share', () => {
    const counts = Object.fromEntries(m.modules.byModule.map((x) => [x.moduleId, x.count]));
    expect(counts).toMatchObject({ 'a4-folio': 2, 'wet-vault': 1, 'laptop-sleeve': 1, 'bottle-holster': 0 });
    expect(m.modules.zoneShare.wet).toBeCloseTo(1 / 6);
  });

  it('#8 capacity friction', () => {
    expect(m.capacity.blockedPer100Sessions).toBeCloseTo(100 / 3);
    expect(m.capacity.topBlocked[0]).toMatchObject({ moduleId: 'laptop-sleeve', count: 1 });
    expect(m.capacity.dropShare).toBe(0);
  });

  it('#9 specs drop-off by open check', () => {
    expect(m.specsDropOff).toMatchObject({ reachedEvaluate: 2, verified: 1, notVerified: 1 });
    expect(m.specsDropOff.byCheck.map((c) => c.uncheckedSessions)).toEqual([1, 0, 1]);
  });

  it('#10 finishes', () => {
    const shares = Object.fromEntries(m.finishes.map((f) => [f.finishId, f.share]));
    expect(shares).toMatchObject({ 'saddle-cognac': 0.5, 'espresso-hide': 0.5, 'cobalt-storm': 0 });
  });

  it('#11/#12 order value and revenue', () => {
    expect(m.orderValue).toMatchObject({ orders: 1, mean: 415, median: 415, planningPrice: 300 });
    expect(m.revenue).toEqual({ total: 415, byCity: [{ city: 'Bucharest', orders: 1, revenue: 415 }] });
  });

  it('#13 devices', () => {
    expect(m.devices).toEqual([
      { device: 'mobile', sessions: 2, orders: 1, conversion: 0.5 },
      { device: 'tablet', sessions: 0, orders: 0, conversion: 0 },
      { device: 'desktop', sessions: 1, orders: 0, conversion: 0 }
    ]);
  });

  it('#14 3D engagement', () => {
    expect(m.engagement3d).toMatchObject({
      studioVisits: 2,
      rotatedVisits: 1,
      rotateShare: 0.5,
      rotatorSessions: 1,
      rotatorConversion: 1,
      nonRotatorSessions: 1,
      nonRotatorConversion: 0
    });
  });

  it('excludes demo events when includeDemo is false', () => {
    const demo = events.map((e) => ({ ...e, demo: true }));
    expect(computeMetrics(demo, from, to, false).sessions).toBe(0);
  });
});

describe('percentile', () => {
  it('interpolates', () => {
    expect(percentile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(percentile([], 0.5)).toBeNull();
  });
});

describe('demo data', () => {
  it('gives a plausible, deterministic 30-day picture', () => {
    const now = new Date(2026, 11, 7, 18, 0);
    const a = generateDemoEvents(now, 90);
    const b = generateDemoEvents(now, 90);
    expect(a).toEqual(b);
    const { from: f, to: t } = rangeFor(30, now);
    const s = computeMetrics(a, f, t, true);
    expect(s.sessions).toBeGreaterThan(250);
    expect(s.sessions).toBeLessThan(450);
    expect(s.conversion.rate).toBeGreaterThan(0.01);
    expect(s.conversion.rate).toBeLessThan(0.08);
    // the funnel only ever narrows
    s.funnel.slice(1).forEach((step, i) => expect(step.sessions).toBeLessThanOrEqual(s.funnel[i].sessions));
  });
});
