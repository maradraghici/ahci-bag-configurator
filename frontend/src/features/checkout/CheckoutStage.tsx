import type { FormEvent, ReactNode } from 'react';
import { Lock, PackageCheck, Truck } from 'lucide-react';
import { BagMiniatureSVG } from '../../components/BagMiniatureSVG';
import { TiltGlass } from '../../components/TiltGlass';
import { findModule, formatRON } from '../../data/catalog';
import type { ExteriorFinish, ModuleId, OrderConfirmation, Silhouette } from '../../data/types';
import type { CSSVars } from '../../lib/motion';
import { eyebrow, sectionLabel } from '../ui';
import type { NavigateFn } from '../ui';

export interface CheckoutForm {
  customerName: string;
  customerEmail: string;
  deliveryCity: string;
  deliveryAddress: string;
}

export const EMPTY_CHECKOUT_FORM: CheckoutForm = {
  customerName: '',
  customerEmail: '',
  deliveryCity: 'Bucharest',
  deliveryAddress: ''
};

interface CheckoutStageProps {
  silhouette: Silhouette;
  finish: ExteriorFinish;
  selectedModules: ModuleId[];
  usedPercent: number;
  totalPriceRON: number;
  form: CheckoutForm;
  onFormChange: (field: keyof CheckoutForm, value: string) => void;
  orderSubmitted: OrderConfirmation | null;
  onPlaceOrder: (e: FormEvent<HTMLFormElement>) => void;
  onConfigureAnother: () => void;
  onNavigate: NavigateFn;
}

/** Step 4: delivery form and configuration summary, then the order confirmation. */
export const CheckoutStage = ({
  silhouette,
  finish,
  selectedModules,
  usedPercent,
  totalPriceRON,
  form,
  onFormChange,
  orderSubmitted,
  onPlaceOrder,
  onConfigureAnother,
  onNavigate
}: CheckoutStageProps) => {
  const confirmationRows: [string, ReactNode][] = orderSubmitted
    ? [
        ['Order reference', <span className="font-mono font-bold text-[#8FB8F5]">{orderSubmitted.orderNumber}</span>],
        ['Bag silhouette', `${silhouette.name} (${finish.name})`],
        ['Modular interior', `${selectedModules.length} modular pockets`],
        ['Delivery destination', `${orderSubmitted.city}, Romania (24–48h)`]
      ]
    : [];

  return (
    <main key={orderSubmitted ? 'done' : 'checkout'} className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 stage-in">
      {orderSubmitted ? (
        <TiltGlass tilt={4} className="lg-thick max-w-xl mx-auto p-8 sm:p-10 text-center" style={{ '--r': '34px' } as CSSVars}>
          <div
            className="pop w-20 h-20 rounded-full grid place-items-center mx-auto mb-6"
            style={
              {
                '--z': '50px',
                background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.55), rgba(255,255,255,0) 35%), linear-gradient(135deg, #1D63B8, #023e8a)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 18px 40px -12px rgba(2,62,138,0.9)'
              } as CSSVars
            }
          >
            <PackageCheck className="w-9 h-9 text-white" />
          </div>
          <span className={eyebrow}>Order confirmed</span>
          <h1 className="display text-[clamp(1.9rem,4vw,2.6rem)] font-semibold mt-2">Thank you, {orderSubmitted.customer}.</h1>
          <p className="text-[16px] text-[var(--ink-2)] mt-2">Your bespoke STRATA modular bag is queued for hand-assembly at our Bucharest atelier.</p>

          <div className="well mt-6 p-5 text-left space-y-2.5 text-[14px]">
            {confirmationRows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <span className="text-[var(--ink-3)]">{k}</span>
                <span className="font-semibold text-right">{v}</span>
              </div>
            ))}
            <div className="flex justify-between pt-2.5 border-t border-white/10 text-[16px]">
              <span className="font-semibold">Total paid</span>
              <span className="font-extrabold text-[#F2C9A2] tabular-nums">{formatRON(orderSubmitted.totalRON)}</span>
            </div>
          </div>

          <button onClick={onConfigureAnother} className="btn btn-primary mt-8 px-7 text-[15px]">
            Configure another bag
          </button>
        </TiltGlass>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={onPlaceOrder} className="lg lg-thick lg:col-span-7 p-6 sm:p-8 space-y-5" style={{ '--r': '30px' } as CSSVars}>
            <div>
              <span className={eyebrow}>Step 4 of 4 · Express order</span>
              <h1 className="display text-[clamp(1.7rem,3vw,2.2rem)] font-semibold mt-1">Delivery & payment details</h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-name" className="block text-[13px] font-semibold text-[var(--ink-2)] mb-1.5">
                  Full name
                </label>
                <input
                  id="f-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g., Clara Marin"
                  value={form.customerName}
                  onChange={(e) => onFormChange('customerName', e.target.value)}
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="f-email" className="block text-[13px] font-semibold text-[var(--ink-2)] mb-1.5">
                  Email address
                </label>
                <input
                  id="f-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="clara@example.ro"
                  value={form.customerEmail}
                  onChange={(e) => onFormChange('customerEmail', e.target.value)}
                  className="field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-city" className="block text-[13px] font-semibold text-[var(--ink-2)] mb-1.5">
                  City (Romania)
                </label>
                <select id="f-city" value={form.deliveryCity} onChange={(e) => onFormChange('deliveryCity', e.target.value)} className="field">
                  <option value="Bucharest">Bucharest (24–48h Express)</option>
                  <option value="Cluj-Napoca">Cluj-Napoca (48h Courier)</option>
                  <option value="Timisoara">Timișoara (48h Courier)</option>
                  <option value="Iasi">Iași (48h Courier)</option>
                  <option value="Brasov">Brașov (48h Courier)</option>
                </select>
              </div>
              <div>
                <label htmlFor="f-addr" className="block text-[13px] font-semibold text-[var(--ink-2)] mb-1.5">
                  Street address
                </label>
                <input
                  id="f-addr"
                  type="text"
                  required
                  autoComplete="street-address"
                  placeholder="Str. Aviatorilor nr. 14"
                  value={form.deliveryAddress}
                  onChange={(e) => onFormChange('deliveryAddress', e.target.value)}
                  className="field"
                />
              </div>
            </div>

            <div>
              <span className="block text-[13px] font-semibold text-[var(--ink-2)] mb-2">Payment method</span>
              <div className="well p-4 flex flex-wrap items-center justify-between gap-2 text-[14px]">
                <span className="font-semibold flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#8FB8F5]" />
                  Apple Pay / Card / Cash on courier delivery
                </span>
                <span className="text-[#8FB8F5] font-semibold">30-day free returns</span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full min-h-[54px] text-[16px] font-bold">
              Confirm & place order · <span className="tabular-nums whitespace-nowrap">{formatRON(totalPriceRON)}</span>
            </button>
          </form>

          <aside className="lg lg:col-span-5 p-6 space-y-4 lg:sticky lg:top-24" style={{ '--r': '30px' } as CSSVars}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className={sectionLabel}>Configuration summary</h2>
              <button onClick={() => onNavigate('configure')} className="btn btn-glass !min-h-[36px] px-3 text-[13px] text-[#BFD6FA]">
                Edit in 3D
              </button>
            </div>

            <div className="flex items-center gap-4">
              <BagMiniatureSVG finish={finish} silhouetteId={silhouette.id} modules={selectedModules} />
              <div className="flex-1 flex justify-between gap-3">
                <div>
                  <span className="font-semibold block">{silhouette.name}</span>
                  <span className="text-[13px] text-[var(--ink-3)]">{finish.name}</span>
                </div>
                <span className="font-bold text-[#F2C9A2] tabular-nums whitespace-nowrap">{formatRON(silhouette.basePrice + finish.priceDelta)}</span>
              </div>
            </div>

            <div className="border-t border-white/10 pt-3 space-y-2">
              <span className="text-[12px] text-[var(--ink-3)] block">Interior modular layers ({selectedModules.length})</span>
              {selectedModules.length === 0 ? (
                <p className="text-[14px] text-[var(--ink-3)] italic">Clean unconfigured interior</p>
              ) : (
                selectedModules.map((modId) => {
                  const mod = findModule(modId);
                  if (!mod) return null;
                  return (
                    <div key={mod.id} className="flex justify-between text-[14px]">
                      <span className="text-[var(--ink-2)] flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: mod.color }} />
                        {mod.shortName}
                      </span>
                      <span className="font-semibold tabular-nums whitespace-nowrap">+{mod.price} RON</span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-white/10 pt-3 flex justify-between text-[14px] text-[var(--ink-3)]">
              <span>Interior capacity filled</span>
              <span className="font-semibold">{usedPercent}% used</span>
            </div>
            <div className="flex justify-between text-[14px] text-[#8FB8F5] font-semibold">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4" /> Express courier (Romania)
              </span>
              <span>FREE</span>
            </div>
            <div className="border-t border-white/15 pt-4 flex items-baseline justify-between">
              <span className="text-[16px] font-semibold">Total</span>
              <span className="text-[28px] font-extrabold tracking-tight text-[#BFD6FA] tabular-nums whitespace-nowrap">{formatRON(totalPriceRON)}</span>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};
