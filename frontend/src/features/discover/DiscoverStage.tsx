import { useEffect, useRef } from 'react';
import { ArrowDown, Check, ChevronRight, Droplets, ShieldCheck, Truck, Umbrella } from 'lucide-react';
import { BagMiniatureSVG } from '../../components/BagMiniatureSVG';
import { ExplodedStack } from '../../components/ExplodedStack';
import { TiltGlass } from '../../components/TiltGlass';
import { STARTING_MODELS, findFinish, findSilhouette, formatRON, modulesPrice } from '../../data/catalog';
import type { StartingModel, StartingModelId } from '../../data/types';
import type { CSSVars } from '../../lib/motion';
import { eyebrow } from '../ui';

interface DiscoverStageProps {
  selectedModelId: StartingModelId | null;
  onSelectModel: (model: StartingModel) => void;
}

const scrollToModels = () => document.getElementById('model-selection-section')?.scrollIntoView({ behavior: 'smooth' });

/** Step 1: scrollytelling hero (exploded layer stack) and the mandatory starting-model choice. */
export const DiscoverStage = ({ selectedModelId, onSelectModel }: DiscoverStageProps) => {
  // Scrollytelling (progress is written to a CSS variable, not React state)
  const heroScrollRef = useRef<HTMLElement>(null);

  // Hero scroll progress → CSS variable --p (no re-render per scroll frame)
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = heroScrollRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      if (scrollableDistance <= 0) return;
      const scrolled = Math.min(Math.max(-rect.top, 0), scrollableDistance);
      el.style.setProperty('--p', (scrolled / scrollableDistance).toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <main key="discover" className="relative z-10 stage-in">
      <section ref={heroScrollRef} className="relative h-[210vh]">
        <div className="sticky top-20 h-[calc(100svh-5rem)] max-w-6xl mx-auto px-4 sm:px-6 flex flex-col justify-between py-6 lg:py-8">
          <div className="text-center max-w-4xl mx-auto">
            <span className="chip px-3.5 py-1.5 text-[13px] font-semibold text-[#BFD6FA] mb-4">
              <Droplets className="w-3.5 h-3.5" />
              Hydro-sealed leather · modular interior
            </span>
            <h1 className="display font-semibold text-[clamp(2.1rem,5.2vw,4rem)]">
              Full-grain elegance.
              <br />
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(100deg, #F2C9A2 0%, #D08A5A 38%, #7FA9EE 75%, #4D8BE8 100%)' }}
              >
                Zero spills. Zero digging.
              </span>
            </h1>
            <p className="mt-3 text-[16px] sm:text-[17px] text-[var(--ink-2)] max-w-xl mx-auto leading-relaxed">
              Built for 20-minute downpours, crowded client tables and busy family mornings. Scroll to pull the layers apart, then choose your starting bag.
            </p>
          </div>

          <div className="relative flex-1 flex items-center justify-center">
            <ExplodedStack />
            {/* layer callouts */}
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap justify-center gap-2 sm:gap-3 pointer-events-none">
              {[
                { k: 0, n: '1', t: 'Saddle leather rain shell', c: '#E8B48C' },
                { k: 1, n: '2', t: 'Dry tech spine', c: '#F2DEC6' },
                { k: 2, n: '3', t: '#023e8a spill isolation', c: '#8FB8F5' }
              ].map((c) => (
                <span key={c.n} className="callout chip px-3 py-1.5 text-[13px] font-semibold" style={{ '--k': c.k } as CSSVars}>
                  <span className="w-5 h-5 rounded-full grid place-items-center text-[11px] font-bold text-[#140B06]" style={{ background: c.c }}>
                    {c.n}
                  </span>
                  {c.t}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-5">
            <button onClick={scrollToModels} className="btn btn-primary px-7 text-[15px]">
              Choose your starting bag
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* STEP 1 MANDATORY MODEL SELECTION */}
      <section id="model-selection-section" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 scroll-mt-24">
        <div className="max-w-2xl mb-8">
          <span className={eyebrow}>Step 1 of 4 · Required</span>
          <h2 className="display text-[clamp(2rem,4.2vw,3rem)] font-semibold mt-2">Start from an edition, or from the clean base shell</h2>
          <p className="text-[var(--ink-2)] mt-3 text-[16px]">
            Choosing one unlocks the 3D studio. You can change the leather and add or remove pockets in the next step.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {STARTING_MODELS.map((model) => {
            const sil = findSilhouette(model.silhouetteId);
            const fin = findFinish(model.finishId);
            const modelPriceRON = sil.basePrice + fin.priceDelta + modulesPrice(model.modules);
            const isCurrentChoice = selectedModelId === model.id;

            return (
              <TiltGlass
                key={model.id}
                className={`p-6 flex flex-col gap-5 ${model.kind === 'base' ? 'lg-leather' : ''}`}
                style={
                  {
                    '--r': '30px',
                    ...(isCurrentChoice ? { boxShadow: 'inset 0 0 0 2px rgba(143,184,245,0.9), 0 30px 70px -28px rgba(2,62,138,0.9)' } : {})
                  } as CSSVars
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <BagMiniatureSVG finish={fin} silhouetteId={model.silhouetteId} modules={model.modules} />
                  <span
                    className={`pop chip px-2.5 py-1 text-[12px] font-semibold text-right ${model.kind === 'base' ? 'text-[#F2C9A2]' : 'text-[#BFD6FA]'}`}
                    style={{ '--z': '24px' } as CSSVars}
                  >
                    {model.badge.split(' · ')[1]}
                  </span>
                </div>

                <div className="space-y-2">
                  <span className="text-[13px] text-[var(--ink-3)]">
                    {sil.dimensions} · {fin.name}
                  </span>
                  <h3 className="text-[22px] font-semibold tracking-tight leading-tight">{model.title}</h3>
                  <p className="text-[15px] text-[var(--ink-2)] leading-relaxed">{model.subtitle}</p>
                </div>

                <ul className="flex flex-wrap gap-1.5">
                  {model.highlights.map((tag) => (
                    <li key={tag} className="chip px-2.5 py-1 text-[12px] font-medium text-[var(--ink-2)]">
                      <Check className="w-3 h-3 text-[#8FB8F5]" />
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-t border-white/10">
                  <div>
                    <span className="text-[12px] text-[var(--ink-3)] block">{model.kind === 'base' ? 'Base shell' : 'Configured price'}</span>
                    <span className="text-[24px] font-extrabold tracking-tight tabular-nums whitespace-nowrap">{formatRON(modelPriceRON)}</span>
                  </div>
                  <button onClick={() => onSelectModel(model)} className="btn btn-primary px-4 text-[14px] shrink-0">
                    {model.kind === 'base' ? 'Customize' : 'Select'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </TiltGlass>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { I: Umbrella, t: '20-minute downpour seal', d: 'Hydro-sealed hide and taped seams.' },
            { I: Truck, t: '24–48h courier in Romania', d: 'Free express delivery, 30-day home trial.' },
            { I: ShieldCheck, t: '2-year atelier warranty', d: 'Seams and modular rails covered.' }
          ].map(({ I, t, d }) => (
            <div key={t} className="lg p-4 flex items-start gap-3" style={{ '--r': '22px' } as CSSVars}>
              <span className="w-10 h-10 rounded-2xl grid place-items-center shrink-0 lg-cobalt" style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)' }}>
                <I className="w-5 h-5 text-white" />
              </span>
              <div>
                <p className="text-[15px] font-semibold">{t}</p>
                <p className="text-[14px] text-[var(--ink-2)]">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
