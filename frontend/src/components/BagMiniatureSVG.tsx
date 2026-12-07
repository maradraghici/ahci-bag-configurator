import type { ExteriorFinish, ModuleId, SilhouetteId } from '../data/types';
import type { CSSVars } from '../lib/motion';

interface BagMiniatureSVGProps {
  finish: ExteriorFinish;
  silhouetteId: SilhouetteId;
  modules: readonly ModuleId[];
}

// --- BESPOKE 3D BAG MINIATURE FOR PAGE 1 MODEL CARDS ---
export const BagMiniatureSVG = ({ finish, silhouetteId, modules }: BagMiniatureSVGProps) => {
  const isCarryall = silhouetteId === 'carryall';
  const hasWet = modules.includes('wet-vault');
  const hasLaptop = modules.includes('laptop-sleeve');
  const hasBottle = modules.includes('bottle-holster');

  return (
    <div className="pop relative w-28 h-32 shrink-0 rounded-3xl well flex items-center justify-center p-2" style={{ '--z': '44px' } as CSSVars}>
      <svg viewBox="0 0 120 130" className="w-full h-full overflow-visible" style={{ filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.55))' }}>
        <defs>
          <linearGradient id={`miniGrad-${finish.id}-${silhouetteId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={finish.lightHex} />
            <stop offset="55%" stopColor={finish.hex} />
            <stop offset="100%" stopColor={finish.darkHex} />
          </linearGradient>
          <linearGradient id={`miniSheen-${finish.id}-${silhouetteId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="40%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <ellipse cx="60" cy="118" rx={isCarryall ? 44 : 38} ry="6" fill="#000" fillOpacity="0.4" />

        <path
          d={isCarryall ? 'M 36 38 C 36 10, 76 10, 76 38' : 'M 40 40 C 40 12, 74 12, 74 40'}
          fill="none"
          stroke={finish.darkHex}
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        <polygon points={isCarryall ? '86,38 102,44 102,110 86,114' : '82,40 96,46 96,110 82,114'} fill={finish.darkHex} />

        <rect
          x={isCarryall ? '22' : '26'}
          y={isCarryall ? '36' : '38'}
          width={isCarryall ? '66' : '58'}
          height={isCarryall ? '78' : '76'}
          rx="9"
          fill={`url(#miniGrad-${finish.id}-${silhouetteId})`}
          stroke={finish.darkHex}
          strokeWidth="1.5"
        />
        <rect
          x={isCarryall ? '22' : '26'}
          y={isCarryall ? '36' : '38'}
          width={isCarryall ? '66' : '58'}
          height={isCarryall ? '78' : '76'}
          rx="9"
          fill={`url(#miniSheen-${finish.id}-${silhouetteId})`}
        />

        <line x1={isCarryall ? '38' : '41'} y1="42" x2={isCarryall ? '38' : '41'} y2="110" stroke={finish.lightHex} strokeWidth="1" strokeDasharray="2.5 2" />
        <line x1={isCarryall ? '72' : '69'} y1="42" x2={isCarryall ? '72' : '69'} y2="110" stroke={finish.lightHex} strokeWidth="1" strokeDasharray="2.5 2" />

        <rect x="48" y="48" width="14" height="3.5" rx="1.75" fill={finish.hardware} />

        {modules.length > 0 ? (
          <g transform="translate(12, 74)">
            <rect x="0" y="0" width="48" height="34" rx="6" fill="rgba(255,255,255,0.92)" stroke={hasWet ? '#023e8a' : '#8B4A24'} strokeWidth="1.5" />
            {hasLaptop && <rect x="5" y="5" width="38" height="7" rx="2" fill="#FDE68A" stroke="#8B4A24" strokeWidth="0.8" />}
            {hasWet && <rect x="5" y="15" width="22" height="14" rx="2.5" fill="#DBEAFE" stroke="#023e8a" strokeWidth="0.9" />}
            {hasBottle && <circle cx="36" cy="22" r="6" fill="#BAE6FD" stroke="#023e8a" strokeWidth="0.9" />}
            {!hasWet && !hasBottle && <rect x="5" y="15" width="38" height="13" rx="2.5" fill="#F3E8D8" stroke="#8B4A24" strokeWidth="0.8" />}
          </g>
        ) : (
          <g transform="translate(14, 82)">
            <rect x="0" y="0" width="44" height="22" rx="6" fill="rgba(255,255,255,0.88)" stroke="#5A2E14" strokeWidth="1" strokeDasharray="2 2" />
            <text x="22" y="13.5" textAnchor="middle" fill="#5A2E14" fontSize="6.5" fontWeight="700">
              EMPTY SHELL
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
