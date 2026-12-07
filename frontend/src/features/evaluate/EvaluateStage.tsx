import type { ReactNode } from 'react';
import { ArrowRight, Lock, Ruler, Umbrella } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TiltGlass } from '../../components/TiltGlass';
import { formatRON } from '../../data/catalog';
import type { ExteriorFinish, ModuleId, Silhouette } from '../../data/types';
import type { CSSVars } from '../../lib/motion';
import { eyebrow, sectionLabel } from '../ui';
import type { NavigateFn, SpecChecks } from '../ui';

interface EvaluateStageProps {
  silhouette: Silhouette;
  finish: ExteriorFinish;
  selectedModules: ModuleId[];
  usedPercent: number;
  totalPriceRON: number;
  checks: SpecChecks;
  onCheck: (check: keyof SpecChecks, value: boolean) => void;
  specsVerified: boolean;
  onNavigate: NavigateFn;
}

interface SpecCard {
  I: LucideIcon;
  tone: string;
  title: string;
  sub: string;
  rows: [string, string][];
}

interface CheckRow {
  id: string;
  check: keyof SpecChecks;
  body: ReactNode;
}

/** Step 3: specs, fit and the three required confirmations. */
export const EvaluateStage = ({
  silhouette,
  finish,
  selectedModules,
  usedPercent,
  totalPriceRON,
  checks,
  onCheck,
  specsVerified,
  onNavigate
}: EvaluateStageProps) => {
  const cards: SpecCard[] = [
    {
      I: Ruler,
      tone: 'lg-leather',
      title: 'Dimensions & device fit',
      sub: silhouette.name,
      rows: [
        ['Exterior dimensions', silhouette.dimensions],
        ['Configured capacity', `${silhouette.volumeLiters} (${usedPercent}% filled)`],
        ['Laptop support', selectedModules.includes('laptop-sleeve') ? '14"–16" Suspended Cradle Active' : 'Fits up to 16" (Unpadded Base)'],
        ['Empty shell weight', silhouette.weight]
      ]
    },
    {
      I: Umbrella,
      tone: 'lg-cobalt',
      title: 'Weather & liquid proofing',
      sub: finish.name,
      rows: [
        ['Heavy rain protection', '20-Min Continuous Downpour'],
        ['Wet-zone isolation', selectedModules.includes('wet-vault') ? 'Hermetic TPU Vault Installed' : 'Standard Hydro-Resistant Lining'],
        ['Delivery & returns', '24–48h Courier · 30-Day Trial'],
        ['Atelier warranty', '2-Year Seams & Modular Rails']
      ]
    }
  ];

  const checkRows: CheckRow[] = [
    {
      id: 'chk-fit',
      check: 'laptopFit',
      body: (
        <>
          I verified that <strong>{silhouette.name}</strong> ({silhouette.dimensions}) fits my daily devices and items.
        </>
      )
    },
    {
      id: 'chk-weather',
      check: 'weatherProof',
      body: (
        <>
          I reviewed my <strong>{selectedModules.length} selected interior modules</strong> and weather-sealed exterior finish ({finish.name}).
        </>
      )
    },
    {
      id: 'chk-returns',
      check: 'returnTerms',
      body: (
        <>
          I acknowledge the <strong>free 30-day home trial</strong> and 2-year modular hardware warranty.
        </>
      )
    }
  ];

  return (
    <main key="evaluate" className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 stage-in">
      <div className="mb-8 max-w-2xl">
        <span className={eyebrow}>Step 3 of 4 · Fit and protection check</span>
        <h1 className="display text-[clamp(2rem,4.2vw,3rem)] font-semibold mt-2">Verify dimensions, weather seal and returns</h1>
        <p className="text-[var(--ink-2)] mt-3 text-[16px]">Review your configured specifications and confirm all three checkpoints below to unlock checkout.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card) => (
          <TiltGlass key={card.title} tilt={4} className="p-6" style={{ '--r': '28px' } as CSSVars}>
            <div className="flex items-center gap-3 mb-2">
              <span
                className={`pop w-11 h-11 rounded-2xl grid place-items-center ${card.tone}`}
                style={{ '--z': '30px', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), 0 10px 20px -8px rgba(0,0,0,0.6)' } as CSSVars}
              >
                <card.I className="w-5 h-5 text-white" />
              </span>
              <div>
                <h2 className="text-[18px] font-semibold">{card.title}</h2>
                <p className="text-[13px] text-[var(--ink-3)]">{card.sub}</p>
              </div>
            </div>
            <dl className="divide-y divide-white/10 text-[15px]">
              {card.rows.map(([k, v]) => (
                <div key={k} className="py-3 flex justify-between gap-4">
                  <dt className="text-[var(--ink-3)]">{k}</dt>
                  <dd className="font-semibold text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </TiltGlass>
        ))}
      </div>

      <div className="lg mt-6 p-6" style={{ '--r': '28px' } as CSSVars}>
        <h3 className={`${sectionLabel} mb-2`}>Required checkpoints · complete all 3 to unlock checkout</h3>
        <div className="divide-y divide-white/10">
          {checkRows.map((row) => (
            <label key={row.id} htmlFor={row.id} className="flex items-center justify-between gap-4 py-3.5 cursor-pointer text-[15px] text-[var(--ink-2)]">
              <span>{row.body}</span>
              <span className="switch">
                <input id={row.id} type="checkbox" checked={checks[row.check]} onChange={(e) => onCheck(row.check, e.target.checked)} />
                <span className="track" />
                <span className="knob" />
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button onClick={() => onNavigate('configure')} className="btn btn-glass px-5 text-[14px]">
          ← Back to 3D studio
        </button>
        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <div className="text-right">
            <span className="text-[12px] text-[var(--ink-3)] block">Total payable</span>
            <span className="text-[26px] font-extrabold tracking-tight tabular-nums whitespace-nowrap">{formatRON(totalPriceRON)}</span>
          </div>
          <button onClick={() => onNavigate('checkout')} disabled={!specsVerified} className="btn btn-primary px-6 text-[14px]">
            {!specsVerified && <Lock className="w-4 h-4" />}
            Proceed to checkout
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </main>
  );
};
