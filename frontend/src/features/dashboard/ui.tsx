import type { ReactNode } from 'react';
import type { CSSVars } from '../../lib/motion';
import { prefersReducedMotion } from '../../lib/motion';
import { sectionLabel } from '../ui';

export const pct = (x: number, digits = 1) => `${(x * 100).toFixed(digits)}%`;
export const minutes = (x: number | null) => (x === null ? '—' : `${x.toFixed(1)} min`);
export const ron = (x: number | null) => (x === null ? '—' : `${Math.round(x).toLocaleString('ro-RO')} RON`);
export const animate = () => !prefersReducedMotion();

interface PanelProps {
  title: string;
  /** One line: which assumption this chart tests. */
  caption: string;
  children: ReactNode;
  className?: string;
  aside?: ReactNode;
}

/** Glass panel with a leather section label and a one-line "what this tests" caption. */
export const Panel = ({ title, caption, children, className = '', aside }: PanelProps) => (
  <section className={`lg p-5 sm:p-6 flex flex-col gap-4 ${className}`} style={{ '--r': '26px' } as CSSVars}>
    <header className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <h2 className={sectionLabel}>{title}</h2>
        <p className="text-[13px] text-[var(--ink-3)] mt-0.5">{caption}</p>
      </div>
      {aside}
    </header>
    {children}
  </section>
);

interface KpiTileProps {
  label: string;
  value: string;
  detail: ReactNode;
  /** Optional 0–1 meter with a target tick. */
  meter?: { value: number; target: number; max: number; good: 'above' | 'below' };
}

/** Headline number with a comparison line and an optional meter against its target. */
export const KpiTile = ({ label, value, detail, meter }: KpiTileProps) => {
  const onTarget = meter ? (meter.good === 'above' ? meter.value >= meter.target : meter.value <= meter.target) : null;
  return (
    <div className="lg p-4 sm:p-5 flex flex-col gap-1.5" style={{ '--r': '22px' } as CSSVars}>
      <span className="text-[12px] font-semibold text-[var(--ink-3)]">{label}</span>
      <span className="text-[26px] sm:text-[30px] font-extrabold tracking-tight tabular-nums leading-none">{value}</span>
      {meter && (
        <div className="relative h-2 mt-1.5 rounded-full well !rounded-full overflow-visible" aria-hidden="true">
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${Math.min(100, (meter.value / meter.max) * 100)}%`,
              background: 'linear-gradient(90deg, #D08A5A, #4D8BE8)'
            }}
          />
          <div className="absolute -top-1 -bottom-1 w-[2px] rounded-full bg-[#F2C9A2]" style={{ left: `${Math.min(100, (meter.target / meter.max) * 100)}%` }} />
        </div>
      )}
      <span className="text-[12px] text-[var(--ink-2)] tabular-nums">
        {onTarget !== null && <span className={onTarget ? 'text-[#8FB8F5] font-semibold' : 'text-[#F2C9A2] font-semibold'}>{onTarget ? '✓ On target · ' : '△ Off target · '}</span>}
        {detail}
      </span>
    </div>
  );
};

interface GlassTooltipProps {
  active?: boolean;
  payload?: readonly { name?: unknown; value?: unknown; color?: string; payload?: unknown }[];
  label?: unknown;
  format?: (value: number, name: string) => string;
}

/** Recharts tooltip content in the glass style. */
export const GlassTooltip = ({ active, payload, label, format }: GlassTooltipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chip !rounded-2xl px-3 py-2 text-[12px] flex-col !items-start !gap-0.5" style={{ background: 'rgba(30, 16, 8, 0.92)' }}>
      {label !== undefined && <span className="font-semibold text-[var(--ink)]">{String(label)}</span>}
      {payload.map((p, i) => (
        <span key={i} className="flex items-center gap-1.5 text-[var(--ink-2)] tabular-nums">
          {p.color && <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />}
          {String(p.name ?? '')}: {format ? format(Number(p.value), String(p.name ?? '')) : String(p.value)}
        </span>
      ))}
    </div>
  );
};

interface DataTableProps {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}

/** Collapsible table view of a chart's numbers (screen readers, exact values). */
export const DataTable = ({ caption, columns, rows }: DataTableProps) => (
  <details className="text-[12px] text-[var(--ink-3)]">
    <summary className="cursor-pointer select-none w-fit hover:text-[var(--ink-2)]">Show data table</summary>
    <div className="well mt-2 p-3 overflow-x-auto">
      <table className="w-full text-left tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col" className="font-semibold text-[var(--ink-2)] pb-1.5 pr-3">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-white/5">
              {r.map((cell, j) => (
                <td key={j} className="py-1 pr-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
);

/** Legend row: colour dot + label, text in ink. */
export const Legend = ({ items }: { items: { label: string; color: string }[] }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--ink-2)]">
    {items.map((it) => (
      <li key={it.label} className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: it.color }} />
        {it.label}
      </li>
    ))}
  </ul>
);

/** Small stat used beside charts. */
export const Stat = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="well p-3">
    <span className="block text-[12px] text-[var(--ink-3)]">{label}</span>
    <span className="block text-[20px] font-extrabold tracking-tight tabular-nums">{value}</span>
    {hint && <span className="block text-[12px] text-[var(--ink-3)]">{hint}</span>}
  </div>
);
