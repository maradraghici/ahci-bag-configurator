import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Layers, Lock, X } from 'lucide-react';
import { DynamicLiquidBackdrop } from './components/DynamicLiquidBackdrop';
import { POCKET_MODULES, SILHOUETTES, findFinish, findSilhouette, modulesCapacity, modulesPrice } from './data/catalog';
import type { FinishId, ModuleId, OrderConfirmation, PocketModule, SilhouetteId, Stage, StartKind, StartingModel, StartingModelId } from './data/types';
import { CheckoutStage, EMPTY_CHECKOUT_FORM } from './features/checkout/CheckoutStage';
import type { CheckoutForm } from './features/checkout/CheckoutStage';
import { DiscoverStage } from './features/discover/DiscoverStage';
import { EvaluateStage } from './features/evaluate/EvaluateStage';
import { RedRouteNav } from './features/RedRouteNav';
import type { RedRoute } from './features/RedRouteNav';
import { StudioStage } from './features/studio/StudioStage';
import { NO_CHECKS } from './features/ui';
import type { SpecChecks } from './features/ui';
import { prefersReducedMotion } from './lib/motion';
import type { CSSVars } from './lib/motion';

/*
 * STRATA — Liquid Glass edition
 * VOICE   premium leather atelier at night; calm, tactile, precise
 * IDEA    a leather bag seen through a rain-streaked pane of glass
 * PICTURE an exploded 3D stack of the bag's layers; a live 3D bag you can spin
 * COLOUR  espresso leather ground, cognac + saddle leathers, #023e8a cobalt as the sharp accent
 * TYPE    Apple system stack (SF Pro) with Inter fallback; tight display tracking
 * Motion: transform/opacity only, strong ease-out curves, scale(0.97) press, interruptible
 * transitions, momentum on the 3D bag, all motion off under prefers-reduced-motion.
 *
 * This component owns the configurator state and the page layout; each red-route stage
 * lives in src/features/<stage>/.
 */

const scrollTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

export default function App() {
  // Strict Sequential Red Route Steps: 'discover' -> 'configure' -> 'evaluate' -> 'checkout'
  const [activeStage, setActiveStage] = useState<Stage>('discover');

  // Step Completion Gates (Prevents skipping ahead without completing previous steps)
  const [step1ModelChosen, setStep1ModelChosen] = useState(false);
  const [step2ConfigLocked, setStep2ConfigLocked] = useState(false);
  const [gateAlert, setGateAlert] = useState<string | null>(null);

  // Configurator State
  const [startMode, setStartMode] = useState<StartKind>('predefined');
  const [selectedModelId, setSelectedModelId] = useState<StartingModelId | null>(null);
  const [silhouetteId, setSilhouetteId] = useState<SilhouetteId>('tote');
  const [finishId, setFinishId] = useState<FinishId>('saddle-cognac');
  const [selectedModules, setSelectedModules] = useState<ModuleId[]>(['laptop-sleeve', 'a4-folio', 'cable-pod', 'quick-leash']);

  // 3D Cursor Grab Rotation State
  const [yawAngle, setYawAngle] = useState(34);
  const [pitchAngle, setPitchAngle] = useState(8);
  const [isGrabbing, setIsGrabbing] = useState(false);

  // Guardrail Toast & Bold RON Price Highlight Pulse
  const [capacityToast, setCapacityToast] = useState<string | null>(null);
  const [pricePulse, setPricePulse] = useState(false);

  // Step 3 Interactive Fit Checklist State (all three ticked = step 3 verified)
  const [checks, setChecks] = useState<SpecChecks>(NO_CHECKS);
  const step3SpecsVerified = checks.laptopFit && checks.weatherProof && checks.returnTerms;

  // Step 4 Checkout Form State
  const [checkoutForm, setCheckoutForm] = useState<CheckoutForm>(EMPTY_CHECKOUT_FORM);
  const [orderSubmitted, setOrderSubmitted] = useState<OrderConfirmation | null>(null);

  // Derived Objects
  const currentSilhouette = useMemo(() => findSilhouette(silhouetteId), [silhouetteId]);
  const currentFinish = useMemo(() => findFinish(finishId), [finishId]);

  // Capacity & Space Calculations
  const usedCapacityUnits = useMemo(() => modulesCapacity(selectedModules), [selectedModules]);
  const maxCapacityUnits = currentSilhouette.maxCapacityUnits;
  const remainingCapacityUnits = Math.max(0, maxCapacityUnits - usedCapacityUnits);
  const usedPercent = Math.min(100, Math.round((usedCapacityUnits / maxCapacityUnits) * 100));
  const remainingPercent = Math.max(0, 100 - usedPercent);

  const suggestedModules = useMemo(
    () => POCKET_MODULES.filter((mod) => !selectedModules.includes(mod.id) && mod.capacityCost <= remainingCapacityUnits),
    [selectedModules, remainingCapacityUnits]
  );

  const totalPriceRON = useMemo(
    () => currentSilhouette.basePrice + currentFinish.priceDelta + modulesPrice(selectedModules),
    [currentSilhouette, currentFinish, selectedModules]
  );

  // Price pulse on change (skipped on first render)
  const firstPriceRef = useRef(true);
  useEffect(() => {
    if (firstPriceRef.current) {
      firstPriceRef.current = false;
      return;
    }
    setPricePulse(true);
    const timer = setTimeout(() => setPricePulse(false), 520);
    return () => clearTimeout(timer);
  }, [totalPriceRON]);

  // --- STRICT SEQUENTIAL NAVIGATION HANDLER ---
  const handleStepNavigation = (targetStage: Stage) => {
    setGateAlert(null);

    if (targetStage === 'discover') {
      setActiveStage('discover');
      scrollTop();
      return;
    }

    if (targetStage === 'configure') {
      if (!step1ModelChosen) {
        setGateAlert('Step 1 Required: Please choose either a Predefined Model or the Clean Base Shell below before entering the 3D Studio.');
        if (activeStage === 'discover') {
          document.getElementById('model-selection-section')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          setActiveStage('discover');
        }
        return;
      }
      setActiveStage('configure');
      scrollTop();
      return;
    }

    if (targetStage === 'evaluate') {
      if (!step1ModelChosen) {
        setGateAlert('Complete Step 1 (Choose a Bag Model) first.');
        return;
      }
      if (!step2ConfigLocked) {
        setGateAlert('Step 2 Required: Click "Confirm Configuration & Verify Fit" in the 3D Studio to lock your interior setup before verifying specs.');
        return;
      }
      setActiveStage('evaluate');
      scrollTop();
      return;
    }

    if (targetStage === 'checkout') {
      if (!step1ModelChosen || !step2ConfigLocked) {
        setGateAlert('Complete Steps 1 and 2 before proceeding to Checkout.');
        return;
      }
      if (!step3SpecsVerified) {
        setGateAlert('Step 3 Required: Please check all three fit & policy verification boxes in Specs & Fit before accessing Checkout.');
        return;
      }
      setActiveStage('checkout');
      scrollTop();
    }
  };

  const handleSelectStartingModel = (model: StartingModel) => {
    setSelectedModelId(model.id);
    setStartMode(model.kind);
    setSilhouetteId(model.silhouetteId);
    setFinishId(model.finishId);
    setSelectedModules([...model.modules]);
    setStep1ModelChosen(true);
    setStep2ConfigLocked(false);
    setChecks(NO_CHECKS);
    setCapacityToast(null);
    setGateAlert(null);
    setActiveStage('configure');
    scrollTop();
  };

  const markConfigModified = () => {
    setStep2ConfigLocked(false);
    setChecks(NO_CHECKS);
  };

  const handleToggleModule = (mod: PocketModule) => {
    if (selectedModules.includes(mod.id)) {
      setSelectedModules((prev) => prev.filter((id) => id !== mod.id));
      setCapacityToast(null);
      markConfigModified();
      return;
    }

    if (usedCapacityUnits + mod.capacityCost > maxCapacityUnits) {
      setCapacityToast(
        `"${mod.shortName}" needs ${Math.round((mod.capacityCost / maxCapacityUnits) * 100)}% space, exceeding your ${remainingPercent}% remaining capacity. Remove a module or switch to The Hybrid Carryall (22L).`
      );
      return;
    }

    setSelectedModules((prev) => [...prev, mod.id]);
    setCapacityToast(null);
    markConfigModified();
  };

  const handleSwitchSilhouette = (newSilhouetteId: SilhouetteId) => {
    const targetSil = SILHOUETTES.find((s) => s.id === newSilhouetteId);
    if (!targetSil) return;

    if (usedCapacityUnits > targetSil.maxCapacityUnits) {
      let running = 0;
      const kept: ModuleId[] = [];
      for (const id of selectedModules) {
        const m = POCKET_MODULES.find((item) => item.id === id);
        if (m && running + m.capacityCost <= targetSil.maxCapacityUnits) {
          kept.push(id);
          running += m.capacityCost;
        }
      }
      setSelectedModules(kept);
      setCapacityToast(`Adjusted interior modules to fit ${targetSil.name}'s slimmer 16L profile.`);
    } else {
      setCapacityToast(null);
    }
    setSilhouetteId(newSilhouetteId);
    markConfigModified();
  };

  const handleSelectFinish = (id: FinishId) => {
    setFinishId(id);
    markConfigModified();
  };

  const handleEmptyInterior = () => {
    setSelectedModules([]);
    setStartMode('base');
    setCapacityToast(null);
    markConfigModified();
  };

  const handleConfirmStep2AndProceed = () => {
    setStep2ConfigLocked(true);
    setGateAlert(null);
    setActiveStage('evaluate');
    scrollTop();
  };

  const handlePlaceOrder = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const orderNum = `STR-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderSubmitted({
      orderNumber: orderNum,
      totalRON: totalPriceRON,
      customer: checkoutForm.customerName || 'Valued Client',
      city: checkoutForm.deliveryCity
    });
    scrollTop();
  };

  const handleConfigureAnother = () => {
    setOrderSubmitted(null);
    setStep1ModelChosen(false);
    setStep2ConfigLocked(false);
    setSelectedModelId(null);
    handleStepNavigation('discover');
  };

  const redRoutes: RedRoute[] = [
    { id: 'discover', step: '1', label: 'Choose Model', unlocked: true },
    { id: 'configure', step: '2', label: '3D Studio', unlocked: step1ModelChosen },
    { id: 'evaluate', step: '3', label: 'Specs & Fit', unlocked: step1ModelChosen && step2ConfigLocked },
    { id: 'checkout', step: '4', label: 'Checkout', unlocked: step1ModelChosen && step2ConfigLocked && step3SpecsVerified }
  ];

  return (
    <div className="strata min-h-screen relative">
      <DynamicLiquidBackdrop />

      <RedRouteNav routes={redRoutes} activeStage={activeStage} onNavigate={handleStepNavigation} totalPriceRON={totalPriceRON} pricePulse={pricePulse} />

      {/* GLOBAL STEP-GATE NOTIFICATION */}
      {gateAlert && (
        <div className="relative z-40 max-w-3xl mx-auto px-4 pt-4" role="alert">
          <div className="lg lg-cobalt rise-in px-4 py-3 flex items-center justify-between gap-3" style={{ '--r': '22px' } as CSSVars}>
            <div className="flex items-center gap-3 text-[14px] font-medium">
              <Lock className="w-4 h-4 text-[#F2C9A2] shrink-0" />
              <span>{gateAlert}</span>
            </div>
            <button onClick={() => setGateAlert(null)} className="btn btn-glass !min-h-[36px] w-9 shrink-0" aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="pb-28 md:pb-0">
        {activeStage === 'discover' && <DiscoverStage selectedModelId={selectedModelId} onSelectModel={handleSelectStartingModel} />}

        {activeStage === 'configure' && (
          <StudioStage
            startMode={startMode}
            silhouette={currentSilhouette}
            finish={currentFinish}
            selectedModules={selectedModules}
            usedCapacityUnits={usedCapacityUnits}
            maxCapacityUnits={maxCapacityUnits}
            usedPercent={usedPercent}
            remainingPercent={remainingPercent}
            suggestedModules={suggestedModules}
            totalPriceRON={totalPriceRON}
            capacityToast={capacityToast}
            onDismissToast={() => setCapacityToast(null)}
            yawAngle={yawAngle}
            setYawAngle={setYawAngle}
            pitchAngle={pitchAngle}
            setPitchAngle={setPitchAngle}
            isGrabbing={isGrabbing}
            setIsGrabbing={setIsGrabbing}
            onNavigate={handleStepNavigation}
            onEmptyInterior={handleEmptyInterior}
            onSwitchSilhouette={handleSwitchSilhouette}
            onSelectFinish={handleSelectFinish}
            onToggleModule={handleToggleModule}
            onConfirm={handleConfirmStep2AndProceed}
          />
        )}

        {activeStage === 'evaluate' && (
          <EvaluateStage
            silhouette={currentSilhouette}
            finish={currentFinish}
            selectedModules={selectedModules}
            usedPercent={usedPercent}
            totalPriceRON={totalPriceRON}
            checks={checks}
            onCheck={(check, value) => setChecks((prev) => ({ ...prev, [check]: value }))}
            specsVerified={step3SpecsVerified}
            onNavigate={handleStepNavigation}
          />
        )}

        {activeStage === 'checkout' && (
          <CheckoutStage
            silhouette={currentSilhouette}
            finish={currentFinish}
            selectedModules={selectedModules}
            usedPercent={usedPercent}
            totalPriceRON={totalPriceRON}
            form={checkoutForm}
            onFormChange={(field, value) => setCheckoutForm((prev) => ({ ...prev, [field]: value }))}
            orderSubmitted={orderSubmitted}
            onPlaceOrder={handlePlaceOrder}
            onConfigureAnother={handleConfigureAnother}
            onNavigate={handleStepNavigation}
          />
        )}

        <footer className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 text-[13px] text-[var(--ink-3)] flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <Layers className="w-4 h-4" /> STRATA modular leather atelier · Bucharest
          </span>
          <span>Prices in RON · prototype</span>
        </footer>
      </div>
    </div>
  );
}
