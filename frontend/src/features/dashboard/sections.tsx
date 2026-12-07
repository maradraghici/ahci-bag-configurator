import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatRON } from '../../data/catalog';
import type { CSSVars } from '../../lib/motion';
import { CURSOR, DEVICE_COLOR, GRID, SERIES, TARGET, ZONE_COLOR, tick } from './chartTokens';
import type { MetricsSummary } from './metrics/types';
import { DataTable, GlassTooltip, KpiTile, Legend, Panel, Stat, animate, minutes, pct, ron } from './ui';

type Props = { m: MetricsSummary };

/** Revenue scenario from the business plan (base case, RON per year). */
const ANNUAL_REVENUE_PLAN = 35_700;

// 2. KPI row ------------------------------------------------------------------
export const KpiRow = ({ m }: Props) => (
  <section aria-label="Key figures" aria-live="polite" className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
    <KpiTile label="Sessions" value={m.sessions.toLocaleString('ro-RO')} detail={`last ${m.range.days} days`} />
    <KpiTile
      label="Conversion rate"
      value={pct(m.conversion.rate)}
      detail={`${m.conversion.orders} orders · target ${pct(m.conversion.target, 0)}`}
      meter={{ value: m.conversion.rate, target: m.conversion.target, max: Math.max(0.06, m.conversion.rate * 1.2), good: 'above' }}
    />
    <KpiTile
      label="Median time to configure"
      value={minutes(m.timeToConfigure.medianMinutes)}
      detail={`${pct(m.timeToConfigure.shareUnderTarget, 0)} under ${m.timeToConfigure.targetMinutes} min`}
      meter={
        m.timeToConfigure.medianMinutes === null
          ? undefined
          : { value: m.timeToConfigure.medianMinutes, target: m.timeToConfigure.targetMinutes, max: 10, good: 'below' }
      }
    />
    <KpiTile
      label="Average order value"
      value={ron(m.orderValue.mean)}
      detail={`median ${ron(m.orderValue.median)} · plan ${formatRON(m.orderValue.planningPrice)}`}
      meter={m.orderValue.mean === null ? undefined : { value: m.orderValue.mean, target: m.orderValue.planningPrice, max: 600, good: 'above' }}
    />
    <KpiTile
      label="Revenue"
      value={ron(m.revenue.total)}
      detail={`≈ ${ron((m.revenue.total * 365) / Math.max(1, m.range.days))} / year · plan ${ron(ANNUAL_REVENUE_PLAN)}`}
      meter={{
        value: (m.revenue.total * 365) / Math.max(1, m.range.days),
        target: ANNUAL_REVENUE_PLAN,
        max: Math.max(ANNUAL_REVENUE_PLAN * 2, ((m.revenue.total * 365) / Math.max(1, m.range.days)) * 1.1),
        good: 'above'
      }}
    />
  </section>
);

// 3. Funnel -------------------------------------------------------------------
export const FunnelPanel = ({ m }: Props) => (
  <Panel title="Red-route funnel" caption="Where shoppers drop off on the four red routes: models → 3D studio → specs & fit → checkout.">
    <ol className="space-y-3">
      {m.funnel.map((f, i) => {
        const drop = i === 0 ? null : m.funnel[i - 1].sessions - f.sessions;
        return (
          <li key={f.step}>
            <div className="flex items-baseline justify-between gap-3 text-[13px] mb-1">
              <span className="font-semibold">{f.label}</span>
              <span className="tabular-nums text-[var(--ink-2)]">
                <strong className="text-[var(--ink)]">{f.sessions}</strong> · {pct(f.pctOfSessions)} of sessions
              </span>
            </div>
            <div className="h-6 well !rounded-lg overflow-hidden" title={`${f.label}: ${f.sessions} sessions`}>
              <div
                className="h-full rounded-r-[4px] stage-in"
                style={{ width: `${Math.max(0.5, f.pctOfSessions * 100)}%`, background: `linear-gradient(90deg, ${SERIES.saddle}, ${SERIES.cobalt})` }}
              />
            </div>
            {drop !== null && (
              <p className="text-[12px] text-[var(--ink-3)] mt-1 tabular-nums">
                {pct(f.pctOfPrevious)} of previous step · −{drop} sessions
              </p>
            )}
          </li>
        );
      })}
    </ol>
  </Panel>
);

// 4. Time to configure --------------------------------------------------------
export const TimePanel = ({ m }: Props) => {
  const t = m.timeToConfigure;
  const targetLabel = t.histogram[t.targetMinutes]?.label;
  return (
    <Panel
      title="Time to configure"
      caption={`User story: customise in under ${t.targetMinutes} minutes on a phone. Minutes from model selected to config locked.`}
      aside={<span className="chip px-2.5 py-1 text-[12px] font-semibold text-[#BFD6FA] tabular-nums">p75 {minutes(t.p75Minutes)}</span>}
    >
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={t.histogram} margin={{ top: 18, right: 8, bottom: 0, left: -18 }} barCategoryGap={2}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={{ stroke: GRID }} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: CURSOR }} content={<GlassTooltip format={(v) => `${v} sessions`} />} />
            <Bar dataKey="count" name="Sessions" fill={SERIES.cobalt} radius={[4, 4, 0, 0]} isAnimationActive={animate()} />
            {targetLabel && (
              <ReferenceLine
                x={targetLabel}
                position="start"
                stroke={TARGET}
                strokeDasharray="4 4"
                label={{ value: `${t.targetMinutes} min`, position: 'top', fill: TARGET, fontSize: 12 }}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable caption="Sessions by minutes to configure" columns={['Minutes', 'Sessions']} rows={t.histogram.map((b) => [b.label, b.count])} />
    </Panel>
  );
};

// 5. Layouts ------------------------------------------------------------------
export const LayoutsPanel = ({ m }: Props) => {
  const kinds = m.startingModels.byKind.map((k) => ({
    name: k.kind === 'predefined' ? 'Ready layout' : 'Clean base',
    value: k.count,
    share: k.share,
    color: k.kind === 'predefined' ? SERIES.cobalt : SERIES.saddle
  }));
  return (
    <Panel title="Ready layouts vs clean base" caption="Interviews (A6): people prefer ready layouts over designing their own.">
      <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-5 items-center">
        <div className="relative h-[160px] w-[160px] mx-auto">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={kinds} dataKey="value" nameKey="name" innerRadius={52} outerRadius={76} paddingAngle={2} stroke="none" isAnimationActive={animate()}>
                {kinds.map((k) => (
                  <Cell key={k.name} fill={k.color} />
                ))}
              </Pie>
              <Tooltip content={<GlassTooltip format={(v) => `${v} selections`} />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 grid place-items-center pointer-events-none text-center">
            <span>
              <span className="block text-[22px] font-extrabold tabular-nums">{pct(kinds[0]?.share ?? 0, 0)}</span>
              <span className="block text-[11px] text-[var(--ink-3)]">ready layout</span>
            </span>
          </div>
        </div>
        <div className="space-y-3">
          <Legend items={kinds.map((k) => ({ label: `${k.name} · ${k.value} (${pct(k.share, 0)})`, color: k.color }))} />
          <ul className="space-y-2">
            {m.startingModels.byModel.map((mod) => (
              <li key={mod.modelId}>
                <div className="flex justify-between text-[13px] mb-1">
                  <span>{mod.title}</span>
                  <span className="tabular-nums text-[var(--ink-2)]">
                    {mod.count} · {pct(mod.share, 0)}
                  </span>
                </div>
                <div className="h-2.5 well !rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${mod.share * 100}%`, background: mod.kind === 'predefined' ? SERIES.cobalt : SERIES.saddle }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Changes per locked config" value={m.customisation.avgChangesPerConfig.toFixed(1)} hint="modules added + removed" />
        <Stat label="Locked unchanged" value={pct(m.customisation.identicalToStartShare, 0)} hint={`of ${m.customisation.lockedConfigs} locked configs`} />
      </div>
    </Panel>
  );
};

// 6. Modules + capacity friction ---------------------------------------------
export const ModulesPanel = ({ m }: Props) => {
  const data = m.modules.byModule;
  return (
    <Panel title="Pocket modules" caption="Wet/dry separation matters more than pocket count. Counted in locked configs.">
      <Legend
        items={[
          { label: `Wet zone · ${pct(m.modules.zoneShare.wet, 0)}`, color: ZONE_COLOR.wet },
          { label: `Dry zone · ${pct(m.modules.zoneShare.dry, 0)}`, color: ZONE_COLOR.dry }
        ]}
      />
      <div className="h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={6}>
            <CartesianGrid horizontal={false} stroke={GRID} />
            <XAxis type="number" allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="name" width={150} tick={tick} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: CURSOR }} content={<GlassTooltip format={(v) => `${v} locked configs`} />} />
            <Bar dataKey="count" name="In locked configs" radius={[0, 4, 4, 0]} isAnimationActive={animate()}>
              {data.map((d) => (
                <Cell key={d.moduleId} fill={ZONE_COLOR[d.zone]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Stat label="Capacity blocks" value={m.capacity.blockedPer100Sessions.toFixed(1)} hint="per 100 sessions" />
        <Stat label="Most blocked" value={m.capacity.topBlocked[0]?.name ?? '—'} hint={m.capacity.topBlocked[0] ? `${m.capacity.topBlocked[0].count} times` : 'no blocks'} />
        <Stat
          label="Silhouette switch dropped pockets"
          value={pct(m.capacity.dropShare, 0)}
          hint={`${m.capacity.silhouetteChangesWithDrops} of ${m.capacity.silhouetteChanges} switches`}
        />
      </div>
      <DataTable
        caption="Module popularity"
        columns={['Module', 'Zone', 'Locked configs', 'Share']}
        rows={data.map((d) => [d.name, d.zone, d.count, pct(d.shareOfLocked, 0)])}
      />
    </Panel>
  );
};

// 7. Specs & fit drop-off -----------------------------------------------------
export const SpecsPanel = ({ m }: Props) => {
  const s = m.specsDropOff;
  const max = Math.max(1, ...s.byCheck.map((c) => c.uncheckedSessions));
  return (
    <Panel
      title="Specs & fit drop-off"
      caption={`"Does my 16-inch laptop fit?" and material doubts block purchase. ${s.notVerified} of ${s.reachedEvaluate} sessions stopped here.`}
    >
      <ul className="space-y-3">
        {s.byCheck.map((c) => (
          <li key={c.check} title={`${c.label}: left open in ${c.uncheckedSessions} sessions`}>
            <div className="flex justify-between text-[13px] mb-1">
              <span>{c.label}</span>
              <span className="tabular-nums text-[var(--ink-2)]">
                {c.uncheckedSessions} · {pct(c.share, 0)}
              </span>
            </div>
            <div className="h-3 well !rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${(c.uncheckedSessions / max) * 100}%`, background: SERIES.saddle }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-[12px] text-[var(--ink-3)]">Share = of sessions that reached Specs &amp; fit and did not verify, with this check left unticked.</p>
    </Panel>
  );
};

// 8. Finishes -----------------------------------------------------------------
export const FinishesPanel = ({ m }: Props) => (
  <Panel title="Leather finishes" caption="Material and colour demand. Share of locked configs.">
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {m.finishes.map((f) => (
        <li key={f.finishId} className="well p-3 flex items-center gap-3">
          <span className="orb" style={{ '--c': f.hex } as CSSVars} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold truncate">{f.name}</span>
            <span className="block text-[12px] text-[var(--ink-3)] tabular-nums">{f.count} configs</span>
          </div>
          <span className="text-[18px] font-extrabold tabular-nums">{pct(f.share, 0)}</span>
        </li>
      ))}
    </ul>
  </Panel>
);

// 9. Devices ------------------------------------------------------------------
export const DevicesPanel = ({ m }: Props) => {
  const maxSessions = Math.max(1, ...m.devices.map((d) => d.sessions));
  return (
    <Panel title="Devices" caption="The product is phone-first: sessions and conversion per device.">
      <ul className="space-y-3">
        {m.devices.map((d) => (
          <li key={d.device}>
            <div className="flex justify-between text-[13px] mb-1">
              <span className="flex items-center gap-1.5 capitalize">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: DEVICE_COLOR[d.device] }} />
                {d.device}
              </span>
              <span className="tabular-nums text-[var(--ink-2)]">
                {d.sessions} sessions · <strong className="text-[var(--ink)]">{pct(d.conversion)}</strong> conv.
              </span>
            </div>
            <div className="h-3 well !rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${(d.sessions / maxSessions) * 100}%`, background: DEVICE_COLOR[d.device] }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Studio visits with a 3D spin" value={pct(m.engagement3d.rotateShare, 0)} hint={`${m.engagement3d.rotatedVisits} of ${m.engagement3d.studioVisits} visits`} />
        <Stat
          label="Conversion: spun vs not"
          value={`${pct(m.engagement3d.rotatorConversion)} / ${pct(m.engagement3d.nonRotatorConversion)}`}
          hint={`${m.engagement3d.rotatorSessions} vs ${m.engagement3d.nonRotatorSessions} sessions`}
        />
      </div>
    </Panel>
  );
};

// 10. Orders by city + daily trend -------------------------------------------
export const OrdersPanel = ({ m }: Props) => (
  <Panel title="Orders by city" caption="Revenue scenario: 35,700 RON / year base case, Bucharest first.">
    {m.revenue.byCity.length === 0 ? (
      <p className="text-[14px] text-[var(--ink-3)]">No orders in this range.</p>
    ) : (
      <table className="w-full text-[14px] tabular-nums">
        <thead>
          <tr className="text-left text-[12px] text-[var(--ink-3)]">
            <th scope="col" className="font-semibold pb-2">City</th>
            <th scope="col" className="font-semibold pb-2 text-right">Orders</th>
            <th scope="col" className="font-semibold pb-2 text-right">Revenue</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {m.revenue.byCity.map((c) => (
            <tr key={c.city}>
              <td className="py-2">{c.city}</td>
              <td className="py-2 text-right">{c.orders}</td>
              <td className="py-2 text-right font-semibold">{ron(c.revenue)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-white/20">
            <td className="pt-2 font-semibold">Total</td>
            <td className="pt-2 text-right">{m.orderValue.orders}</td>
            <td className="pt-2 text-right font-extrabold text-[#F2C9A2]">{ron(m.revenue.total)}</td>
          </tr>
        </tfoot>
      </table>
    )}
  </Panel>
);

const shortDate = (iso: string) => {
  const [, mo, d] = iso.split('-');
  return `${Number(d)}.${mo}`;
};

export const DailyPanel = ({ m }: Props) => (
  <Panel title="Daily sessions and orders" caption="Traffic baseline and whether orders follow it. Two charts, one scale each.">
    {(['sessions', 'orders'] as const).map((key) => (
      <div key={key}>
        <span className="text-[12px] font-semibold text-[var(--ink-2)] capitalize">{key} per day</span>
        <div className={key === 'sessions' ? 'h-[150px]' : 'h-[110px]'}>
          <ResponsiveContainer width="100%" height="100%">
            {key === 'sessions' ? (
              <LineChart data={m.daily} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="date" tickFormatter={shortDate} tick={tick} tickLine={false} axisLine={{ stroke: GRID }} minTickGap={24} />
                <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ stroke: 'rgba(246,238,229,0.3)' }} content={<GlassTooltip />} />
                <Line type="monotone" dataKey="sessions" name="Sessions" stroke={SERIES.cobalt} strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={animate()} />
              </LineChart>
            ) : (
              <BarChart data={m.daily} margin={{ top: 8, right: 8, bottom: 0, left: -18 }} barCategoryGap={1}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="date" tickFormatter={shortDate} tick={tick} tickLine={false} axisLine={{ stroke: GRID }} minTickGap={24} />
                <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: CURSOR }} content={<GlassTooltip />} />
                <Bar dataKey="orders" name="Orders" fill={SERIES.saddle} radius={[4, 4, 0, 0]} isAnimationActive={animate()} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    ))}
    <DataTable caption="Daily sessions and orders" columns={['Date', 'Sessions', 'Orders']} rows={m.daily.map((d) => [d.date, d.sessions, d.orders])} />
  </Panel>
);
