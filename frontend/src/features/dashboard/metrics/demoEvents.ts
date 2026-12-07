import { EXTERIOR_FINISHES, POCKET_MODULES, STARTING_MODELS, findFinish, findModule, findSilhouette, modulesCapacity, modulesPrice } from '../../../data/catalog';
import type { FinishId, ModuleId, SilhouetteId, StartingModel } from '../../../data/types';
import type { AnalyticsEvent, Device, SpecCheck } from './types';

/*
 * Synthetic demo sessions (flagged `demo: true`) so the dashboard has something to show
 * before real traffic exists. Deterministic: the same day always yields the same data.
 * The rates below are invented placeholders, not findings; the dashboard labels them
 * "synthetic demo data". The backend DemoDataSeeder (step 2.3) should use the same shape.
 */

const DAY_MS = 86_400_000;

/** mulberry32: small, fast, seedable PRNG. */
const makeRng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
type Rng = () => number;

const pickWeighted = <T,>(rng: Rng, items: readonly (readonly [T, number])[]): T => {
  const total = items.reduce((n, [, w]) => n + w, 0);
  let r = rng() * total;
  for (const [item, w] of items) {
    r -= w;
    if (r <= 0) return item;
  }
  return items[items.length - 1][0];
};
const pick = <T,>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
/** Standard normal via Box–Muller. */
const normal = (rng: Rng) => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());

const CITIES = [
  ['Bucharest', 48],
  ['Cluj-Napoca', 18],
  ['Timisoara', 12],
  ['Iasi', 12],
  ['Brasov', 10]
] as const;

const MODEL_WEIGHTS: readonly (readonly [StartingModel, number])[] = [
  [STARTING_MODELS[0], 37],
  [STARTING_MODELS[1], 35],
  [STARTING_MODELS[2], 28]
];

const DEVICE_WEIGHTS = [
  ['mobile', 58],
  ['desktop', 30],
  ['tablet', 12]
] as const;

const uuidFrom = (rng: Rng) =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(rng() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

function simulateSession(rng: Rng, start: number): AnalyticsEvent[] {
  const sessionId = uuidFrom(rng);
  const device: Device = pickWeighted(rng, DEVICE_WEIGHTS);
  const out: AnalyticsEvent[] = [];
  let t = start;
  const emit = (e: Omit<AnalyticsEvent, 'sessionId' | 'occurredAt' | 'device' | 'demo'>) =>
    out.push({ ...e, sessionId, occurredAt: new Date(t).toISOString(), device, demo: true } as AnalyticsEvent);
  const wait = (minS: number, maxS: number) => {
    t += (minS + rng() * (maxS - minS)) * 1000;
  };

  emit({ type: 'session_started', payload: { path: '/' } });
  emit({ type: 'stage_viewed', payload: { stage: 'discover' } });
  wait(15, 140);
  if (rng() > 0.64) return out; // bounced on the hero / model cards

  const model = pickWeighted(rng, MODEL_WEIGHTS);
  emit({ type: 'model_selected', payload: { modelId: model.id, kind: model.kind } });
  const selectedAt = t;
  emit({ type: 'stage_viewed', payload: { stage: 'configure' } });

  let silhouetteId: SilhouetteId = model.silhouetteId;
  let finishId: FinishId = model.finishId;
  let modules: ModuleId[] = [...model.modules];

  const rotated = rng() < (device === 'desktop' ? 0.74 : device === 'tablet' ? 0.62 : 0.5);
  if (rotated) {
    wait(3, 25);
    emit({ type: 'bag_rotated', payload: {} });
  }

  // How long the studio takes: log-normal around a device median, longer for the clean base.
  const medianMin = (device === 'mobile' ? 3.7 : device === 'tablet' ? 3.3 : 2.8) * (model.kind === 'base' ? 1.45 : 1);
  const minutes = Math.max(0.4, medianMin * Math.exp(0.5 * normal(rng)));
  const lockAt = selectedAt + minutes * 60_000;

  // Studio actions spread over the session
  const actions: (() => void)[] = [];
  if (rng() < 0.3) {
    actions.push(() => {
      finishId = pick(rng, EXTERIOR_FINISHES.filter((f) => f.id !== finishId)).id;
      emit({ type: 'finish_changed', payload: { finishId } });
    });
  }
  if (rng() < 0.14) {
    actions.push(() => {
      const target = findSilhouette(silhouetteId === 'tote' ? 'carryall' : 'tote');
      const dropped: ModuleId[] = [];
      if (modulesCapacity(modules) > target.maxCapacityUnits) {
        let running = 0;
        const kept: ModuleId[] = [];
        for (const id of modules) {
          const cost = findModule(id)?.capacityCost ?? 0;
          if (running + cost <= target.maxCapacityUnits) {
            kept.push(id);
            running += cost;
          } else dropped.push(id);
        }
        modules = kept;
      }
      silhouetteId = target.id;
      emit({ type: 'silhouette_changed', payload: { silhouetteId, droppedModules: dropped } });
    });
  }
  const moduleActions = model.kind === 'base' ? 2 + Math.floor(rng() * 4) : pickWeighted(rng, [[0, 45], [1, 25], [2, 20], [3, 10]] as const);
  for (let i = 0; i < moduleActions; i++) {
    actions.push(() => {
      const wantsAdd = model.kind === 'base' || modules.length === 0 || rng() < 0.5;
      if (!wantsAdd) {
        const id = pick(rng, modules);
        modules = modules.filter((m) => m !== id);
        emit({ type: 'module_removed', payload: { moduleId: id, zone: findModule(id)!.zone } });
        return;
      }
      const candidates = POCKET_MODULES.filter((m) => !modules.includes(m.id));
      if (candidates.length === 0) return;
      // Wet modules are added a bit more often than dry ones.
      const mod = pickWeighted(rng, candidates.map((m) => [m, m.zone === 'wet' ? 1.4 : 1] as const));
      const max = findSilhouette(silhouetteId).maxCapacityUnits;
      const used = modulesCapacity(modules);
      if (used + mod.capacityCost > max) {
        emit({ type: 'capacity_blocked', payload: { moduleId: mod.id, usedPercent: Math.min(100, Math.round((used / max) * 100)) } });
        return;
      }
      modules = [...modules, mod.id];
      emit({ type: 'module_added', payload: { moduleId: mod.id, zone: mod.zone } });
    });
  }
  const step = (lockAt - t) / (actions.length + 1);
  for (const act of actions) {
    t += step * (0.6 + rng() * 0.8);
    act();
  }

  const lockChance = (model.kind === 'base' ? 0.58 : 0.64) * (rotated ? 1.08 : 0.88);
  if (rng() > lockChance) return out; // abandoned in the studio

  t = Math.max(t, lockAt);
  const sil = findSilhouette(silhouetteId);
  const total = sil.basePrice + findFinish(finishId).priceDelta + modulesPrice(modules);
  emit({
    type: 'config_locked',
    payload: { silhouetteId, finishId, moduleIds: modules, total, usedCapacity: Math.round((modulesCapacity(modules) / sil.maxCapacityUnits) * 100) }
  });
  emit({ type: 'stage_viewed', payload: { stage: 'evaluate' } });

  const checks: SpecCheck[] = ['laptopFit', 'weatherProof', 'returnTerms'];
  const verifies = rng() < (device === 'desktop' ? 0.78 : 0.68);
  if (verifies) {
    for (const check of checks) {
      wait(4, 25);
      emit({ type: 'spec_checked', payload: { check } });
    }
    emit({ type: 'specs_verified', payload: {} });
  } else {
    // Unsure shoppers leave a doubt open; device fit is the most common one.
    const ticked = checks.filter((c) => rng() < (c === 'laptopFit' ? 0.3 : c === 'weatherProof' ? 0.6 : 0.72));
    const open = ticked.length === checks.length ? ticked.filter((c) => c !== 'laptopFit') : ticked;
    for (const check of open) {
      wait(4, 30);
      emit({ type: 'spec_checked', payload: { check } });
    }
    return out;
  }

  wait(5, 40);
  emit({ type: 'stage_viewed', payload: { stage: 'checkout' } });
  if (rng() > (device === 'mobile' ? 0.15 : 0.21)) return out;
  wait(40, 180);
  emit({
    type: 'order_placed',
    payload: {
      orderNumber: `STR-${100000 + Math.floor(rng() * 900000)}`,
      total,
      city: pickWeighted(rng, CITIES),
      modelId: model.id,
      moduleIds: modules
    }
  });
  return out;
}

/** Demo events for the `days` calendar days ending today (local time). */
export function generateDemoEvents(now: Date = new Date(), days = 90): AnalyticsEvent[] {
  const events: AnalyticsEvent[] = [];
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let back = days - 1; back >= 0; back--) {
    const day = new Date(today);
    day.setDate(today.getDate() - back);
    const rng = makeRng(Math.floor(day.getTime() / DAY_MS) * 2654435761);
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    const count = Math.round((weekend ? 9 : 13) + normal(rng) * 3);
    for (let i = 0; i < Math.max(2, count); i++) {
      // Evening-heavy traffic, between 07:00 and 23:00
      const hour = 7 + Math.min(15.99, Math.abs(normal(rng)) * 4 + rng() * 9);
      const start = day.getTime() + hour * 3_600_000;
      if (start > now.getTime()) continue;
      events.push(...simulateSession(rng, start));
    }
  }
  return events;
}
