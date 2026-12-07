import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import DashboardPage from './features/dashboard/DashboardPage';
import { loadMetricsSummary } from './features/dashboard/metrics/source';
import { DailyPanel, DevicesPanel, FinishesPanel, FunnelPanel, KpiRow, LayoutsPanel, ModulesPanel, OrdersPanel, SpecsPanel, TimePanel } from './features/dashboard/sections';

// Smoke tests: every page and dashboard section renders without throwing.
describe('render smoke tests', () => {
  it('renders the configurator (step 1)', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('Start from an edition, or from the clean base shell');
    expect(html).toContain('415 RON');
  });

  it('renders the dashboard shell', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );
    expect(html).toContain('How shoppers move through STRATA');
  });

  it('renders every dashboard section with demo data', async () => {
    const m = await loadMetricsSummary({ days: 30, includeDemo: true });
    const html = renderToStaticMarkup(
      <>
        <KpiRow m={m} />
        <FunnelPanel m={m} />
        <TimePanel m={m} />
        <LayoutsPanel m={m} />
        <ModulesPanel m={m} />
        <SpecsPanel m={m} />
        <FinishesPanel m={m} />
        <DevicesPanel m={m} />
        <OrdersPanel m={m} />
        <DailyPanel m={m} />
      </>
    );
    for (const text of ['Conversion rate', 'Red-route funnel', 'Time to configure', 'Pocket modules', 'Specs &amp; fit drop-off', 'Orders by city']) {
      expect(html).toContain(text);
    }
  });
});
