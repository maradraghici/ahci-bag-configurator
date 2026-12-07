import type { Dispatch, SetStateAction } from 'react';
import { AlertCircle, ArrowRight, Check, CheckCircle2, Droplets, Laptop, Plus, RefreshCw, Sparkles, X } from 'lucide-react';
import { InteractiveGrab3DBag } from '../../components/InteractiveGrab3DBag';
import { LiquidTank } from '../../components/LiquidTank';
import { EXTERIOR_FINISHES, POCKET_MODULES, SILHOUETTES, findModule, formatRON } from '../../data/catalog';
import type { ExteriorFinish, FinishId, ModuleId, PocketModule, Silhouette, SilhouetteId, StartKind } from '../../data/types';
import type { CSSVars } from '../../lib/motion';
import { eyebrow, sectionLabel } from '../ui';
import type { NavigateFn } from '../ui';

interface StudioStageProps {
  startMode: StartKind;
  silhouette: Silhouette;
  finish: ExteriorFinish;
  selectedModules: ModuleId[];
  usedCapacityUnits: number;
  maxCapacityUnits: number;
  usedPercent: number;
  remainingPercent: number;
  suggestedModules: PocketModule[];
  totalPriceRON: number;
  capacityToast: string | null;
  onDismissToast: () => void;
  yawAngle: number;
  setYawAngle: Dispatch<SetStateAction<number>>;
  pitchAngle: number;
  setPitchAngle: Dispatch<SetStateAction<number>>;
  isGrabbing: boolean;
  setIsGrabbing: Dispatch<SetStateAction<boolean>>;
  onNavigate: NavigateFn;
  onEmptyInterior: () => void;
  onSwitchSilhouette: (id: SilhouetteId) => void;
  onSelectFinish: (id: FinishId) => void;
  onToggleModule: (mod: PocketModule) => void;
  onConfirm: () => void;
}

/** Step 2: the 3D studio (bag viewport, liquid capacity tank, silhouette / finish / pocket options). */
export const StudioStage = ({
  startMode,
  silhouette,
  finish,
  selectedModules,
  usedCapacityUnits,
  maxCapacityUnits,
  usedPercent,
  remainingPercent,
  suggestedModules,
  totalPriceRON,
  capacityToast,
  onDismissToast,
  yawAngle,
  setYawAngle,
  pitchAngle,
  setPitchAngle,
  isGrabbing,
  setIsGrabbing,
  onNavigate,
  onEmptyInterior,
  onSwitchSilhouette,
  onSelectFinish,
  onToggleModule,
  onConfirm
}: StudioStageProps) => (
  <main key="configure" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 stage-in">
    <div className="lg p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ '--r': '26px' } as CSSVars}>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={eyebrow}>Step 2 of 4 · 3D studio</span>
          <span className="chip px-2.5 py-0.5 text-[12px] font-semibold text-[#F2C9A2]">{startMode === 'predefined' ? 'Curated edition' : 'Clean base custom'}</span>
        </div>
        <h1 className="display text-[clamp(1.6rem,3vw,2.2rem)] font-semibold mt-1">
          {silhouette.name} · {finish.name}
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => onNavigate('discover')} className="btn btn-glass px-4 text-[14px]">
          ← Change base model
        </button>
        {selectedModules.length > 0 && (
          <button onClick={onEmptyInterior} className="btn btn-glass px-4 text-[14px] hover:!text-[#FFB4A8]">
            <RefreshCw className="w-4 h-4" /> Empty interior
          </button>
        )}
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: 3D viewport + liquid capacity */}
      <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-5">
        <div className="lg lg-thick overflow-hidden" style={{ '--r': '32px' } as CSSVars}>
          <div className="h-[380px] sm:h-[460px] relative">
            <InteractiveGrab3DBag
              finish={finish}
              silhouette={silhouette}
              selectedModuleIds={selectedModules}
              yawAngle={yawAngle}
              setYawAngle={setYawAngle}
              pitchAngle={pitchAngle}
              setPitchAngle={setPitchAngle}
              isGrabbing={isGrabbing}
              setIsGrabbing={setIsGrabbing}
            />
          </div>
        </div>

        <div className="lg p-5" style={{ '--r': '26px' } as CSSVars}>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <div>
              <span className={sectionLabel}>Interior volume</span>
              <p className="text-[13px] text-[var(--ink-3)]">{silhouette.volumeLiters}</p>
            </div>
            <div className="flex items-baseline gap-4 tabular-nums">
              <span>
                <span className="text-[28px] font-extrabold tracking-tight text-[#F2C9A2]">{usedPercent}%</span>
                <span className="text-[13px] text-[var(--ink-3)] ml-1">filled</span>
              </span>
              <span>
                <span className="text-[28px] font-extrabold tracking-tight text-[#8FB8F5]">{remainingPercent}%</span>
                <span className="text-[13px] text-[var(--ink-3)] ml-1">free</span>
              </span>
            </div>
          </div>

          <LiquidTank usedPercent={usedPercent} />

          {/* per-module segments */}
          <div className="mt-3 w-full h-2.5 rounded-full overflow-hidden flex well !rounded-full">
            {selectedModules.map((modId) => {
              const mod = findModule(modId);
              if (!mod) return null;
              const widthPct = (mod.capacityCost / maxCapacityUnits) * 100;
              return (
                <div
                  key={mod.id}
                  style={{ width: `${widthPct}%`, backgroundColor: mod.color, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)' }}
                  title={`${mod.shortName} (${Math.round(widthPct)}%)`}
                  className="h-full border-r border-black/30"
                />
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-white/10">
            {suggestedModules.length > 0 ? (
              <div>
                <p className="text-[14px] text-[var(--ink-2)] mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#8FB8F5]" />
                  <span>
                    Fits your <strong className="text-[#BFD6FA]">{remainingPercent}% remaining space</strong>:
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestedModules.map((sug) => (
                    <button key={sug.id} onClick={() => onToggleModule(sug)} className="btn btn-glass px-3.5 text-[13px] hover:!bg-[#023e8a]">
                      <Plus className="w-3.5 h-3.5" />
                      <span>{sug.shortName}</span>
                      <span className="text-[12px] text-[var(--ink-2)] tabular-nums whitespace-nowrap">+{sug.price} RON</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[14px] text-[#BFD6FA] font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Maximum ergonomic capacity reached — zero overstuffing.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT: options */}
      <div className="lg:col-span-5 space-y-5">
        {capacityToast && (
          <div className="lg lg-leather rise-in p-4 flex items-start gap-3" role="status" style={{ '--r': '22px' } as CSSVars}>
            <AlertCircle className="w-5 h-5 text-[#FFD9A8] shrink-0 mt-0.5" />
            <div className="text-[14px] leading-relaxed flex-1">{capacityToast}</div>
            <button onClick={onDismissToast} className="btn btn-glass !min-h-[34px] w-9 shrink-0" aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <section className="lg p-5" style={{ '--r': '26px' } as CSSVars}>
          <h2 className={`${sectionLabel} mb-3`}>1 · Structural silhouette</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SILHOUETTES.map((sil) => {
              const isSelected = sil.id === silhouette.id;
              return (
                <button key={sil.id} onClick={() => onSwitchSilhouette(sil.id)} aria-pressed={isSelected} className={`tile p-4 text-left ${isSelected ? 'on' : ''}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold">{sil.name}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#8FB8F5]" />}
                  </div>
                  <span className="text-[13px] text-[var(--ink-3)] block mt-0.5">
                    {sil.dimensions} · {sil.volumeLiters}
                  </span>
                  <span className="text-[14px] font-bold text-[#F2C9A2] block mt-2 tabular-nums">{formatRON(sil.basePrice)}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg p-5" style={{ '--r': '26px' } as CSSVars}>
          <h2 className={`${sectionLabel} mb-3`}>2 · Full-grain leather & hydro-shell finish</h2>
          <div className="space-y-2.5">
            {EXTERIOR_FINISHES.map((fin) => {
              const isSelected = fin.id === finish.id;
              return (
                <button
                  key={fin.id}
                  onClick={() => onSelectFinish(fin.id)}
                  aria-pressed={isSelected}
                  className={`tile w-full p-3 text-left flex items-center justify-between gap-3 ${isSelected ? 'on' : ''}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="orb" style={{ '--c': fin.hex } as CSSVars} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-[15px] font-semibold">{fin.name}</span>
                        <span className="chip px-2 py-0.5 text-[11px] font-semibold text-[#BFD6FA]">{fin.badge}</span>
                      </div>
                      <span className="text-[13px] text-[var(--ink-3)] block">{fin.subtitle}</span>
                    </div>
                  </div>
                  <span className="text-[13px] font-bold text-[#F2C9A2] shrink-0 whitespace-nowrap">{fin.priceDelta === 0 ? 'Included' : `+${fin.priceDelta} RON`}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg p-5" style={{ '--r': '26px' } as CSSVars}>
          <div className="flex items-center justify-between mb-3">
            <h2 className={sectionLabel}>3 · Interior pockets ({selectedModules.length} selected)</h2>
            <span className="text-[12px] text-[var(--ink-3)]">Tap to layer</span>
          </div>
          <div className="space-y-2.5">
            {POCKET_MODULES.map((mod) => {
              const isAdded = selectedModules.includes(mod.id);
              const wouldExceed = !isAdded && usedCapacityUnits + mod.capacityCost > maxCapacityUnits;
              const spacePct = Math.round((mod.capacityCost / maxCapacityUnits) * 100);
              return (
                <button
                  key={mod.id}
                  onClick={() => onToggleModule(mod)}
                  aria-pressed={isAdded}
                  className={`tile w-full p-3.5 text-left ${isAdded ? (mod.zone === 'wet' ? 'on' : 'on-leather') : wouldExceed ? 'muted' : ''}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[15px] font-semibold">{mod.name}</span>
                        {mod.zone === 'wet' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#023e8a] text-white">
                            <Droplets className="w-3 h-3" /> Wet zone
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#5A2E14] text-[#F6D9BF]">
                            <Laptop className="w-3 h-3" /> Dry zone
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[var(--ink-2)] mt-1">{mod.tagline}</p>
                      <div className="flex items-center gap-2 mt-1.5 text-[12px] text-[var(--ink-3)]">
                        <span>{spacePct}% volume</span>
                        <span>·</span>
                        <span className="text-[#8FB8F5]">{mod.forPersona}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-[13px] font-bold tabular-nums whitespace-nowrap">+{mod.price} RON</span>
                      <span
                        className="w-8 h-8 rounded-full grid place-items-center"
                        style={{
                          background: isAdded ? 'linear-gradient(135deg,#1D63B8,#023e8a)' : 'rgba(255,255,255,0.10)',
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)',
                          transition: 'background 220ms ease'
                        }}
                      >
                        {isAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div
          className="lg lg-thick p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{ '--r': '26px', background: 'linear-gradient(110deg, rgba(139,74,36,0.55), rgba(2,62,138,0.6))' } as CSSVars}
        >
          <div>
            <span className="text-[13px] text-[#F2C9A2] block">Configured total</span>
            <span className="text-[28px] font-extrabold tracking-tight tabular-nums whitespace-nowrap">{formatRON(totalPriceRON)}</span>
          </div>
          <button onClick={onConfirm} className="btn btn-light w-full sm:w-auto px-5 text-[14px] font-bold">
            Confirm configuration & verify fit
            <ArrowRight className="w-4 h-4 text-[#023e8a]" />
          </button>
        </div>
      </div>
    </div>
  </main>
);
