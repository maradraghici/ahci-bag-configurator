import { computeMetrics } from './computeMetrics';
import { generateDemoEvents } from './demoEvents';
import type { AnalyticsEvent, MetricsQuery, MetricsSummary } from './types';

/*
 * Where the dashboard gets its numbers. Today: computed in the browser from synthetic demo
 * events (there is no backend yet, and no real events are collected). Once step 2.3 ships,
 * replace the body with:
 *
 *   const res = await fetch(`/api/metrics/summary?from=${from}&to=${to}&includeDemo=${includeDemo}`);
 *   if (!res.ok) throw new Error(`Metrics API ${res.status}`);
 *   return res.json() as Promise<MetricsSummary>;
 */

let demoCache: { day: string; events: AnalyticsEvent[] } | null = null;

const demoEvents = (now: Date) => {
  const day = now.toDateString();
  if (!demoCache || demoCache.day !== day) demoCache = { day, events: generateDemoEvents(now, 90) };
  return demoCache.events;
};

/** Range = the last `days` calendar days including today, local time. */
export const rangeFor = (days: number, now: Date = new Date()) => {
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const to = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return { from, to };
};

export async function loadMetricsSummary({ days, includeDemo }: MetricsQuery): Promise<MetricsSummary> {
  const now = new Date();
  const { from, to } = rangeFor(days, now);
  // Real (non-demo) events will come from the backend; there are none in the browser.
  const events = includeDemo ? demoEvents(now) : [];
  return computeMetrics(events, from, to, includeDemo);
}
