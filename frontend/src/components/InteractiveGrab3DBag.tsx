import { useEffect, useRef } from 'react';
import type { Dispatch, PointerEvent as ReactPointerEvent, SetStateAction } from 'react';
import { Hand, Rotate3d } from 'lucide-react';
import type { ExteriorFinish, ModuleId, Silhouette } from '../data/types';
import { prefersReducedMotion } from '../lib/motion';

interface InteractiveGrab3DBagProps {
  finish: ExteriorFinish;
  silhouette: Silhouette;
  selectedModuleIds: readonly ModuleId[];
  yawAngle: number;
  setYawAngle: Dispatch<SetStateAction<number>>;
  pitchAngle: number;
  setPitchAngle: Dispatch<SetStateAction<number>>;
  isGrabbing: boolean;
  setIsGrabbing: Dispatch<SetStateAction<boolean>>;
}

// --- 3D CURSOR-GRAB INTERACTIVE BAG STAGE (with momentum spin after release) ---
export const InteractiveGrab3DBag = ({
  finish,
  silhouette,
  selectedModuleIds,
  yawAngle,
  setYawAngle,
  pitchAngle,
  setPitchAngle,
  isGrabbing,
  setIsGrabbing
}: InteractiveGrab3DBagProps) => {
  const lastPointRef = useRef({ x: 0, y: 0, t: 0 });
  const velocityRef = useRef(0);
  const inertiaRef = useRef(0);

  const stopInertia = () => {
    if (inertiaRef.current) cancelAnimationFrame(inertiaRef.current);
    inertiaRef.current = 0;
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    stopInertia(); // interruptible: grabbing a spinning bag stops it under the finger
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsGrabbing(true);
    lastPointRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isGrabbing) return;
    const now = performance.now();
    const dx = e.clientX - lastPointRef.current.x;
    const dy = e.clientY - lastPointRef.current.y;
    const dt = Math.max(1, now - lastPointRef.current.t);
    lastPointRef.current = { x: e.clientX, y: e.clientY, t: now };
    // blended velocity (deg per ms) for a seamless hand-off on release
    velocityRef.current = velocityRef.current * 0.6 + ((dx * 0.75) / dt) * 0.4;

    setYawAngle((prev) => (prev + dx * 0.75 + 360) % 360);
    setPitchAngle((prev) => Math.max(-24, Math.min(28, prev - dy * 0.45)));
  };

  const handlePointerUp = () => {
    if (!isGrabbing) return;
    setIsGrabbing(false);
    if (prefersReducedMotion()) return;
    let v = velocityRef.current * 16; // deg per frame
    if (Math.abs(v) < 0.3) return;
    const tick = () => {
      v *= 0.94; // exponential decay, like scroll deceleration
      setYawAngle((prev) => (prev + v + 360) % 360);
      if (Math.abs(v) > 0.05) inertiaRef.current = requestAnimationFrame(tick);
      else inertiaRef.current = 0;
    };
    inertiaRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => stopInertia(), []);

  const radYaw = (yawAngle * Math.PI) / 180;
  const sinY = Math.sin(radYaw);
  const cosY = Math.cos(radYaw);
  const absCos = Math.abs(cosY);
  const absSin = Math.abs(sinY);
  const isBackView = cosY < 0;

  const dynamicSpread = isGrabbing ? 1.15 : 1;
  const sideRevealFactor = absSin;

  const baseWidth = silhouette.id === 'carryall' ? 236 : 206;
  const baseDepth = silhouette.id === 'carryall' ? 98 : 80;
  const bagHeight = silhouette.id === 'carryall' ? 214 : 196;

  const frontFaceW = Math.max(28, baseWidth * absCos);
  const sideFaceW = Math.max(16, baseDepth * absSin);
  const totalSpanW = frontFaceW + sideFaceW;

  const centerX = 260;
  const topY = 92 + pitchAngle * 0.5;
  const showSideOnRight = sinY >= 0;
  const startX = centerX - totalSpanW / 2;

  const frontX = showSideOnRight ? startX : startX + sideFaceW;
  const sideX = showSideOnRight ? startX + frontFaceW : startX;

  const topOpeningRy = Math.max(6, (14 + pitchAngle * 0.65) * (0.55 + 0.45 * absCos));

  const hasLaptop = selectedModuleIds.includes('laptop-sleeve');
  const hasFolio = selectedModuleIds.includes('a4-folio');
  const hasWetVault = selectedModuleIds.includes('wet-vault');
  const hasCablePod = selectedModuleIds.includes('cable-pod');
  const hasBottle = selectedModuleIds.includes('bottle-holster');
  const hasLeash = selectedModuleIds.includes('quick-leash');

  const moduleExplodeX = (showSideOnRight ? 1 : -1) * (42 + sideRevealFactor * 44) * dynamicSpread;

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full h-full flex flex-col items-center justify-center select-none touch-none ${
        isGrabbing ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* studio floor light */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-2/3 pointer-events-none"
        style={{ background: 'radial-gradient(60% 55% at 50% 85%, rgba(77,139,232,0.28), rgba(139,74,36,0.12) 45%, rgba(0,0,0,0) 75%)' }}
      />

      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
        <span className="chip px-3 py-1.5 text-xs font-medium text-[var(--ink)]">
          <Hand className="w-3.5 h-3.5 text-[#8FB8F5]" />
          {isGrabbing ? 'Rotating…' : 'Grab and drag to spin 360°'}
        </span>
        <span className="chip px-3 py-1.5 text-[11px] font-semibold text-[#BFD6FA] tabular-nums">
          <Rotate3d className="w-3.5 h-3.5" />
          {Math.round(yawAngle)}° yaw · {Math.round(pitchAngle)}° tilt
        </span>
      </div>

      <svg viewBox="0 0 520 350" className="relative w-full max-w-[520px] overflow-visible">
        <defs>
          <radialGradient id="studioShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#023e8a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="leather3DMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={finish.lightHex} />
            <stop offset="52%" stopColor={finish.hex} />
            <stop offset="100%" stopColor={finish.darkHex} />
          </linearGradient>
          <linearGradient id="leatherSheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="35%" stopColor="#fff" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="glassCutaway" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#BFD6FA" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <ellipse cx={centerX} cy={topY + bagHeight + 22} rx={totalSpanW * 0.65 + 36} ry="15" fill="url(#studioShadow)" />

        {/* FLOATING MODULAR POCKET STACK */}
        <g transform={`translate(${moduleExplodeX}, ${-pitchAngle * 0.25})`} style={{ transition: 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)' }}>
          <line x1={centerX} y1={topY + 46} x2={centerX - moduleExplodeX * 0.65} y2={topY + 46} stroke="#8FB8F5" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="3 3" />

          {hasLaptop && (
            <g transform="translate(0, -8)">
              <rect x={centerX - 64} y={topY + 18} width="128" height="122" rx="10" fill="rgba(254, 243, 199, 0.94)" stroke="#8B4A24" strokeWidth="2" />
              <text x={centerX} y={topY + 38} textAnchor="middle" fill="#5A2E14" fontSize="9.5" fontWeight="800">16&quot; Laptop Cradle</text>
              <text x={centerX} y={topY + 51} textAnchor="middle" fill="#8B4A24" fontSize="7.5" fontWeight="600">25mm Floor Suspension</text>
            </g>
          )}
          {hasFolio && (
            <g transform="translate(8, 12)">
              <rect x={centerX - 58} y={topY + 34} width="116" height="96" rx="9" fill="rgba(255, 237, 213, 0.94)" stroke="#A85D32" strokeWidth="1.8" />
              <text x={centerX} y={topY + 52} textAnchor="middle" fill="#7C2D12" fontSize="9" fontWeight="700">A4 Document Folio</text>
            </g>
          )}
          {hasWetVault && (
            <g transform="translate(16, 28)">
              <rect x={centerX - 52} y={topY + 46} width="104" height="92" rx="10" fill="rgba(219, 234, 254, 0.95)" stroke="#023e8a" strokeWidth="2.2" />
              <text x={centerX} y={topY + 67} textAnchor="middle" fill="#023e8a" fontSize="9.5" fontWeight="800">Waterproof Wet Vault</text>
              <text x={centerX} y={topY + 80} textAnchor="middle" fill="#0353A4" fontSize="7.5" fontWeight="600">Hermetic TPU Spill Barrier</text>
            </g>
          )}
          {hasCablePod && (
            <g transform="translate(-14, 48)">
              <rect x={centerX - 54} y={topY + 56} width="74" height="46" rx="8" fill="rgba(245, 235, 224, 0.97)" stroke="#6E391B" strokeWidth="1.8" />
              <text x={centerX - 17} y={topY + 76} textAnchor="middle" fill="#4A2511" fontSize="8.5" fontWeight="800">Cable Pod</text>
              <text x={centerX - 17} y={topY + 88} textAnchor="middle" fill="#8B4A24" fontSize="7">Upper-Rail Dock</text>
            </g>
          )}
          {hasBottle && (
            <g transform="translate(26, 52)">
              <rect x={centerX + 12} y={topY + 52} width="38" height="66" rx="10" fill="rgba(186, 230, 253, 0.96)" stroke="#023e8a" strokeWidth="2" />
              <text x={centerX + 31} y={topY + 84} textAnchor="middle" fill="#023e8a" fontSize="8" fontWeight="800">750ml</text>
              <text x={centerX + 31} y={topY + 95} textAnchor="middle" fill="#0353A4" fontSize="7">Bottle</text>
            </g>
          )}
          {hasLeash && (
            <g transform="translate(-10, 96)">
              <rect x={centerX - 48} y={topY + 56} width="68" height="30" rx="7" fill="rgba(255, 255, 255, 0.97)" stroke="#5A2E14" strokeWidth="1.6" />
              <text x={centerX - 14} y={topY + 74} textAnchor="middle" fill="#1D1D1F" fontSize="8" fontWeight="700">Mag-Key Leash</text>
            </g>
          )}
          {selectedModuleIds.length === 0 && (
            <g>
              <rect x={centerX - 56} y={topY + 34} width="112" height="118" rx="12" fill="rgba(255,255,255,0.12)" stroke="#8FB8F5" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="4 4" />
              <text x={centerX} y={topY + 88} textAnchor="middle" fill="#BFD6FA" fontSize="9.5" fontWeight="700">Open 100% Cavity</text>
              <text x={centerX} y={topY + 102} textAnchor="middle" fill="#E8C3A4" fontSize="8">Add pockets on the right</text>
            </g>
          )}
        </g>

        {/* MAIN 3D EXTERIOR LEATHER SHELL */}
        <g>
          <path
            d={`M ${frontX + frontFaceW * 0.26} ${topY + 6} C ${frontX + frontFaceW * 0.26} ${topY - 62 - pitchAngle * 0.3}, ${frontX + frontFaceW * 0.74} ${topY - 62 - pitchAngle * 0.3}, ${frontX + frontFaceW * 0.74} ${topY + 6}`}
            fill="none"
            stroke={finish.darkHex}
            strokeWidth={Math.max(4, 6.5 * absCos)}
            strokeLinecap="round"
            opacity="0.8"
          />
          <ellipse cx={startX + totalSpanW / 2} cy={topY + 4} rx={totalSpanW * 0.47} ry={topOpeningRy} fill="#2A1A10" stroke={finish.darkHex} strokeWidth="2" />
          <rect x={sideX} y={topY + 4} width={sideFaceW} height={bagHeight - 5} rx="10" fill={finish.darkHex} stroke={finish.darkHex} strokeWidth="2" />
          <rect x={frontX} y={topY} width={frontFaceW} height={bagHeight} rx="16" fill="url(#leather3DMain)" stroke={finish.darkHex} strokeWidth="2.5" />
          <rect x={frontX} y={topY} width={frontFaceW} height={bagHeight} rx="16" fill="url(#leatherSheen)" />

          {frontFaceW > 75 && (
            <g>
              <rect x={frontX + 14} y={topY + 48} width={frontFaceW - 28} height={bagHeight - 74} rx="11" fill="url(#glassCutaway)" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
              {hasLaptop && <rect x={frontX + 20} y={topY + 56} width={frontFaceW - 40} height="22" rx="5" fill="#FEF3C7" stroke="#8B4A24" strokeWidth="1.2" />}
              {hasWetVault && <rect x={frontX + 20} y={topY + 84} width={(frontFaceW - 44) * 0.55} height="48" rx="6" fill="#DBEAFE" stroke="#023e8a" strokeWidth="1.3" />}
              {hasCablePod && (
                <rect x={frontX + frontFaceW - 20 - (frontFaceW - 44) * 0.4} y={topY + 84} width={(frontFaceW - 44) * 0.4} height="32" rx="6" fill="#F3E8D8" stroke="#6E391B" strokeWidth="1.2" />
              )}
            </g>
          )}

          {frontFaceW > 55 && (
            <g opacity="0.9">
              <line x1={frontX + frontFaceW * 0.24} y1={topY + 8} x2={frontX + frontFaceW * 0.24} y2={topY + bagHeight - 8} stroke={finish.lightHex} strokeWidth="1.3" strokeDasharray="4 3" />
              <line x1={frontX + frontFaceW * 0.76} y1={topY + 8} x2={frontX + frontFaceW * 0.76} y2={topY + bagHeight - 8} stroke={finish.lightHex} strokeWidth="1.3" strokeDasharray="4 3" />
              {!isBackView ? (
                <g>
                  <rect x={frontX + frontFaceW / 2 - 16} y={topY + 22} width="32" height="6" rx="3" fill={finish.hardware} />
                  <text x={frontX + frontFaceW / 2} y={topY + bagHeight - 10} textAnchor="middle" fill={finish.lightHex} fontSize="8" letterSpacing="2.2" fontWeight="700">
                    STRATA
                  </text>
                </g>
              ) : (
                <rect x={frontX + 16} y={topY + 62} width={Math.max(12, frontFaceW - 32)} height="52" rx="6" fill="rgba(255,255,255,0.12)" stroke={finish.lightHex} strokeWidth="1.5" strokeDasharray="5 3" />
              )}
            </g>
          )}

          <path
            d={`M ${frontX + frontFaceW * 0.24} ${topY + 10} C ${frontX + frontFaceW * 0.24} ${topY - 56 + pitchAngle * 0.3}, ${frontX + frontFaceW * 0.76} ${topY - 56 + pitchAngle * 0.3}, ${frontX + frontFaceW * 0.76} ${topY + 10}`}
            fill="none"
            stroke={finish.hex}
            strokeWidth={Math.max(4.5, 7 * absCos)}
            strokeLinecap="round"
          />
        </g>
      </svg>

      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-center pointer-events-none">
        <span className="chip px-3.5 py-1.5 text-[12px] text-[var(--ink-2)] text-center">Drag sideways to spin · drag up or down to tilt the opening</span>
      </div>
    </div>
  );
};
