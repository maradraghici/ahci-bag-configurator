import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { GRAIN_URI, prefersReducedMotion } from '../lib/motion';
import type { CSSVars } from '../lib/motion';

// --- HERO: EXPLODED 3D STACK OF THE BAG'S LAYERS (scroll separates them, pointer tilts them) ---
export const ExplodedStack = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sceneRef.current;
    if (!el || prefersReducedMotion()) return;
    let frame = 0;
    let pos: PointerEvent | null = null;
    const onMove = (e: PointerEvent) => {
      pos = e;
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (!pos) return;
          el.style.setProperty('--px', ((pos.clientX / window.innerWidth - 0.5) * 2).toFixed(3));
          el.style.setProperty('--py', ((pos.clientY / window.innerHeight - 0.5) * 2).toFixed(3));
        });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const grainLeather: CSSProperties = {
    backgroundImage: `${GRAIN_URI}, linear-gradient(140deg, #C27A4A 0%, #8B4A24 45%, #5A2E14 100%)`,
    backgroundBlendMode: 'soft-light, normal'
  };

  return (
    <div className="stack-stage relative w-full flex items-center justify-center" style={{ height: 'min(46vh, 380px)' }}>
      <div className="float" style={{ marginTop: 'calc(var(--p, 0) * 60px)' }}>
        <div className="scale-[0.62] sm:scale-[0.85] lg:scale-100" style={{ transformStyle: 'preserve-3d' }}>
          <div ref={sceneRef} className="stack-scene">
            {/* floor shadow */}
            <div
              className="absolute rounded-[40px]"
              style={{
                inset: '-30px',
                transform: 'translateZ(-30px)',
                background: 'radial-gradient(closest-side, rgba(0,0,0,0.65), rgba(0,0,0,0))'
              }}
            />

            {/* Layer 3 (bottom): #023e8a hermetic wet vault */}
            <div className="slab" style={{ '--i': 0 } as CSSVars}>
              <div className="slab-edge" style={{ background: '#023e8a' }} />
              <div
                className="absolute inset-0 rounded-[26px] p-5 flex flex-col justify-between"
                style={{
                  background: 'linear-gradient(140deg, #2A72CC 0%, #023e8a 55%, #012452 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 0 0 1px rgba(255,255,255,0.18)'
                }}
              >
                <div className="flex gap-3 h-[62%]">
                  <div className="flex-1 rounded-2xl" style={{ background: 'rgba(219,234,254,0.22)', boxShadow: 'inset 0 0 0 1px rgba(219,234,254,0.5)' }} />
                  <div className="w-14 rounded-full" style={{ background: 'rgba(186,230,253,0.35)', boxShadow: 'inset 0 0 0 1px rgba(219,234,254,0.6)' }} />
                </div>
                <span className="text-[12px] font-bold text-white/90">Hermetic wet vault</span>
              </div>
            </div>

            {/* Layer 2 (middle): dry tech spine */}
            <div className="slab" style={{ '--i': 1 } as CSSVars}>
              <div className="slab-edge" style={{ background: '#E9D9C4' }} />
              <div
                className="absolute inset-0 rounded-[26px] p-5 flex flex-col gap-2.5"
                style={{
                  background: 'linear-gradient(140deg, rgba(255,248,238,0.92), rgba(238,222,200,0.86))',
                  boxShadow: 'inset 0 1px 0 #fff, inset 0 0 0 1px rgba(139,74,36,0.35)'
                }}
              >
                <div className="h-[38%] rounded-xl" style={{ background: '#FDE9C3', boxShadow: 'inset 0 0 0 1.5px #8B4A24' }} />
                <div className="flex gap-2.5 flex-1">
                  <div className="flex-[1.4] rounded-xl" style={{ background: '#F3E1CB', boxShadow: 'inset 0 0 0 1.5px #A85D32' }} />
                  <div className="flex-1 rounded-xl" style={{ background: '#EAD3BA', boxShadow: 'inset 0 0 0 1.5px #6E391B' }} />
                </div>
                <span className="text-[12px] font-bold text-[#5A2E14]">Dry tech spine</span>
              </div>
            </div>

            {/* Layer 1 (top): saddle leather rain shell with a standing 3D handle */}
            <div className="slab" style={{ '--i': 2 } as CSSVars}>
              <div className="slab-edge" style={{ background: '#5A2E14' }} />
              <div
                className="absolute inset-0 rounded-[26px]"
                style={{
                  ...grainLeather,
                  boxShadow: 'inset 0 1px 0 rgba(255,220,190,0.6), inset 0 -10px 30px rgba(0,0,0,0.25)'
                }}
              >
                <div className="absolute inset-[12px] rounded-[18px] border-[1.5px] border-dashed border-[#E4A774]/70" />
                <div
                  className="absolute left-1/2 top-[22%] -translate-x-1/2 w-16 h-2.5 rounded-full"
                  style={{ background: 'linear-gradient(90deg,#B8922A,#F1D27A,#B8922A)' }}
                />
                <span className="absolute left-1/2 bottom-[16%] -translate-x-1/2 text-[11px] font-bold tracking-[0.35em] text-[#F2C9A2]/80">
                  STRATA
                </span>
              </div>
              {/* handle stands up out of the slab plane */}
              <div
                className="absolute left-1/2 top-[6%] w-[140px] h-[78px] -ml-[70px]"
                style={{
                  transformOrigin: '50% 100%',
                  transform: 'translateY(-78px) rotateX(-90deg)',
                  border: '9px solid #5A2E14',
                  borderBottom: 'none',
                  borderRadius: '90px 90px 0 0',
                  boxShadow: 'inset 0 2px 0 rgba(255,200,160,0.35)'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
