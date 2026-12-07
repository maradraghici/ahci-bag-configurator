import type { CSSVars } from '../lib/motion';
import { WaveSVG } from './WaveSVG';

interface LiquidTankProps {
  /** 0–100 */
  usedPercent: number;
}

// --- LIQUID CAPACITY TANK ---
export const LiquidTank = ({ usedPercent }: LiquidTankProps) => (
  <div className="tank well" style={{ '--lvl': `${Math.max(4, usedPercent)}%` } as CSSVars}>
    <div className="tank-liquid">
      <div className="wave back">
        <WaveSVG fill="#3B5FA0" />
      </div>
      <div className="wave">
        <WaveSVG fill="#B66B3E" />
      </div>
      <div className="tank-body" />
    </div>
    {/* glass reflection over the liquid */}
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none rounded-[22px]"
      style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.14), rgba(255,255,255,0) 40%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)' }}
    />
  </div>
);
