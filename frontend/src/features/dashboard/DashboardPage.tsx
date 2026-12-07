import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, BarChart3, RefreshCw } from 'lucide-react';
import { DynamicLiquidBackdrop } from '../../components/DynamicLiquidBackdrop';
import type { CSSVars } from '../../lib/motion';
import { loadMetricsSummary } from './metrics/source';
import type { MetricsQuery, MetricsSummary } from './metrics/types';
import { DailyPanel, DevicesPanel, FinishesPanel, FunnelPanel, KpiRow, LayoutsPanel, ModulesPanel, OrdersPanel, SpecsPanel, TimePanel } from './sections';

type LoadState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: MetricsSummary };

const RANGES: MetricsQuery['days'][] = [7, 30, 90];

const formatRange = (m: MetricsSummary) => {
  const fmt = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const lastDay = new Date(new Date(m.range.to).getTime() - 1).toISOString();
  return `${fmt(m.range.from)} – ${fmt(lastDay)}`;
};

/** /dashboard: how shoppers move through the configurator (docs/METRICS.md). */
export default function DashboardPage() {
  const [days, setDays] = useState<MetricsQuery['days']>(30);
  const [includeDemo, setIncludeDemo] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    document.title = 'STRATA · Team metrics';
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState((prev) => (prev.status === 'ready' ? prev : { status: 'loading' }));
    loadMetricsSummary({ days, includeDemo })
      .then((data) => !cancelled && setState({ status: 'ready', data }))
      .catch((err: unknown) => !cancelled && setState({ status: 'error', message: err instanceof Error ? err.message : String(err) }));
    return () => {
      cancelled = true;
    };
  }, [days, includeDemo, reloadKey]);

  const rangeIndex = RANGES.indexOf(days);

  return (
    <div className="strata min-h-screen relative">
      <DynamicLiquidBackdrop />

      {/* Header: title, range, demo toggle */}
      <header className="sticky top-0 z-50 px-3 sm:px-5 pt-3">
        <div className="lg lg-thick max-w-6xl mx-auto min-h-16 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2" style={{ '--r': '32px' } as CSSVars}>
          <Link to="/" className="btn flex items-center gap-2.5 text-left pl-1 pr-2" aria-label="Back to the configurator">
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white"
              style={{
                background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.55), rgba(255,255,255,0) 35%), linear-gradient(135deg, #B66B3E, #5A2E14 55%, #023e8a)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 6px 14px -4px rgba(0,0,0,0.6)'
              }}
            >
              S
            </span>
            <span>
              <span className="block text-[15px] font-bold tracking-[0.18em] leading-none">STRATA</span>
              <span className="block text-[12px] text-[var(--ink-3)] mt-0.5">Team metrics</span>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <div role="radiogroup" aria-label="Date range" className="seg grid w-[210px]" style={{ '--i': rangeIndex, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' } as CSSVars}>
              <span className="seg-thumb" style={{ width: 'calc((100% - 8px) / 3)' }} aria-hidden="true" />
              {RANGES.map((d) => (
                <button
                  key={d}
                  role="radio"
                  aria-checked={d === days}
                  onClick={() => setDays(d)}
                  className={`btn min-h-[36px] px-2 text-[13px] ${d === days ? 'text-white' : 'text-[var(--ink-2)] hover:text-white'}`}
                >
                  {d} days
                </button>
              ))}
            </div>

            <label htmlFor="demo-toggle" className="flex items-center gap-2 text-[13px] text-[var(--ink-2)] cursor-pointer">
              Include demo data
              <span className="switch">
                <input id="demo-toggle" type="checkbox" checked={includeDemo} onChange={(e) => setIncludeDemo(e.target.checked)} />
                <span className="track" />
                <span className="knob" />
              </span>
            </label>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5 stage-in">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-[13px] font-semibold text-[#8FB8F5]">Configurator analytics</span>
            <h1 className="display text-[clamp(1.9rem,4vw,2.8rem)] font-semibold mt-1">How shoppers move through STRATA</h1>
            <p className="text-[15px] text-[var(--ink-2)] mt-2 max-w-2xl">
              Each chart tests one assumption from the AHCI draft with behaviour data instead of the two synthetic interviews.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {state.status === 'ready' && <span className="chip px-3 py-1.5 text-[12px] font-semibold text-[var(--ink-2)] tabular-nums">{formatRange(state.data)}</span>}
            {includeDemo && <span className="chip px-3 py-1.5 text-[12px] font-semibold text-[#F2C9A2]">Synthetic demo data</span>}
          </div>
        </div>

        {state.status === 'loading' && (
          <div aria-busy="true" aria-label="Loading metrics" className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="lg h-[120px] animate-pulse motion-reduce:animate-none" style={{ '--r': '22px' } as CSSVars} />
            ))}
          </div>
        )}

        {state.status === 'error' && (
          <div role="alert" className="lg lg-leather p-5 flex flex-wrap items-center justify-between gap-3" style={{ '--r': '22px' } as CSSVars}>
            <span className="flex items-center gap-2 text-[14px]">
              <AlertCircle className="w-5 h-5 text-[#FFD9A8]" /> Couldn't load metrics: {state.message}
            </span>
            <button onClick={() => setReloadKey((k) => k + 1)} className="btn btn-glass px-4 text-[14px]">
              <RefreshCw className="w-4 h-4" /> Try again
            </button>
          </div>
        )}

        {state.status === 'ready' && state.data.sessions === 0 && (
          <div className="lg p-8 text-center max-w-xl mx-auto" style={{ '--r': '28px' } as CSSVars}>
            <BarChart3 className="w-10 h-10 mx-auto text-[#8FB8F5]" />
            <h2 className="text-[20px] font-semibold mt-3">No sessions in this range yet</h2>
            <p className="text-[14px] text-[var(--ink-2)] mt-2">
              Real shopper events are collected once event tracking and the backend are running. Turn on demo data to preview the dashboard.
            </p>
            {!includeDemo && (
              <button onClick={() => setIncludeDemo(true)} className="btn btn-primary mt-5 px-5 text-[14px]">
                Include demo data
              </button>
            )}
          </div>
        )}

        {state.status === 'ready' && state.data.sessions > 0 && (
          <>
            <KpiRow m={state.data} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <FunnelPanel m={state.data} />
              <TimePanel m={state.data} />
              <LayoutsPanel m={state.data} />
              <ModulesPanel m={state.data} />
              <SpecsPanel m={state.data} />
              <FinishesPanel m={state.data} />
              <DevicesPanel m={state.data} />
              <OrdersPanel m={state.data} />
            </div>
            <DailyPanel m={state.data} />
          </>
        )}

        <footer className="pt-4 pb-6 text-[13px] text-[var(--ink-3)] flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="btn btn-glass px-4 text-[14px]">
            <ArrowLeft className="w-4 h-4" /> Back to the configurator
          </Link>
          <span>Metric definitions: docs/METRICS.md</span>
        </footer>
      </main>
    </div>
  );
}
