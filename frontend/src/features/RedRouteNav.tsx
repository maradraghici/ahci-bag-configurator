import { Briefcase, Lock, Rotate3d, Ruler, ShoppingBag } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatRON } from '../data/catalog';
import type { Stage } from '../data/types';
import type { CSSVars } from '../lib/motion';
import type { NavigateFn } from './ui';

export interface RedRoute {
  id: Stage;
  step: string;
  label: string;
  unlocked: boolean;
}

interface RedRouteNavProps {
  routes: RedRoute[];
  activeStage: Stage;
  onNavigate: NavigateFn;
  totalPriceRON: number;
  pricePulse: boolean;
}

const mobileIcons: LucideIcon[] = [Briefcase, Rotate3d, Ruler, ShoppingBag];

/** Floating glass toolbar (desktop segmented stepper + price) and the iOS-style tab bar on phones. */
export const RedRouteNav = ({ routes, activeStage, onNavigate, totalPriceRON, pricePulse }: RedRouteNavProps) => {
  const activeIndex = Math.max(0, routes.findIndex((r) => r.id === activeStage));

  return (
    <>
      {/* FLOATING LIQUID GLASS TOOLBAR */}
      <header className="sticky top-0 z-50 px-3 sm:px-5 pt-3">
        <div className="lg lg-thick max-w-6xl mx-auto h-16 px-3 sm:px-4 flex items-center justify-between gap-3" style={{ '--r': '999px' } as CSSVars}>
          <button onClick={() => onNavigate('discover')} className="btn flex items-center gap-2.5 text-left pl-1 pr-2" aria-label="STRATA home">
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white"
              style={{
                background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.55), rgba(255,255,255,0) 35%), linear-gradient(135deg, #B66B3E, #5A2E14 55%, #023e8a)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 6px 14px -4px rgba(0,0,0,0.6)'
              }}
            >
              S
            </span>
            <span className="hidden sm:block">
              <span className="block text-[15px] font-bold tracking-[0.18em] leading-none">STRATA</span>
              <span className="block text-[12px] text-[var(--ink-3)] mt-0.5">Modular leather atelier</span>
            </span>
          </button>

          <nav aria-label="Configuration steps" className="seg hidden md:grid w-[560px] lg:w-[600px] whitespace-nowrap" style={{ '--i': activeIndex } as CSSVars}>
            <span className="seg-thumb" aria-hidden="true" />
            {routes.map((route) => {
              const isActive = activeStage === route.id;
              const isLocked = !route.unlocked;
              return (
                <button
                  key={route.id}
                  onClick={() => onNavigate(route.id)}
                  aria-current={isActive ? 'step' : undefined}
                  title={isLocked ? 'Complete the previous step to unlock' : route.label}
                  className={`btn min-h-[40px] px-3 text-[13px] gap-1.5 ${isActive ? 'text-white' : isLocked ? 'text-[var(--ink-3)]' : 'text-[var(--ink-2)] hover:text-white'}`}
                >
                  {isLocked ? <Lock className="w-3 h-3" /> : <span className={isActive ? 'text-[#F2C9A2]' : 'text-[#E8B48C]'}>{route.step}</span>}
                  {route.label}
                </button>
              );
            })}
          </nav>

          <div className={`price chip px-4 py-2 gap-2 ${pricePulse ? 'pulse' : ''}`} aria-live="polite">
            <span className="text-[12px] text-[var(--ink-2)] hidden sm:inline">Total</span>
            <span className="text-[15px] sm:text-base font-extrabold tracking-tight tabular-nums whitespace-nowrap">{formatRON(totalPriceRON)}</span>
          </div>
        </div>
      </header>

      {/* MOBILE FLOATING TAB BAR (iOS style) */}
      <nav aria-label="Configuration steps" className="md:hidden fixed z-50 left-3 right-3" style={{ bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}>
        <div className="lg lg-thick p-1.5" style={{ '--r': '30px' } as CSSVars}>
          <div className="seg grid !bg-transparent !shadow-none !p-0" style={{ '--i': activeIndex } as CSSVars}>
            <span className="seg-thumb !top-0 !bottom-0 !left-0" style={{ width: '25%', borderRadius: 24 }} aria-hidden="true" />
            {routes.map((route, i) => {
              const Icon = route.unlocked ? mobileIcons[i] : Lock;
              const isActive = activeStage === route.id;
              return (
                <button
                  key={route.id}
                  onClick={() => onNavigate(route.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`btn flex-col !gap-0.5 min-h-[56px] rounded-[24px] text-[11px] ${isActive ? 'text-white' : route.unlocked ? 'text-[var(--ink-2)]' : 'text-[var(--ink-3)]'}`}
                >
                  <Icon className="w-5 h-5" />
                  {route.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
};
