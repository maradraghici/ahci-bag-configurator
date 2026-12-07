import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  Layers,
  Rotate3d,
  ShieldCheck,
  Droplets,
  Laptop,
  Check,
  Plus,
  AlertCircle,
  ArrowRight,
  ArrowDown,
  ChevronRight,
  ShoppingBag,
  PackageCheck,
  Truck,
  RefreshCw,
  Briefcase,
  Lock,
  CheckCircle2,
  X,
  Hand,
  Ruler,
  Umbrella
} from 'lucide-react';

/*
 * STRATA — Liquid Glass edition
 * VOICE   premium leather atelier at night; calm, tactile, precise
 * IDEA    a leather bag seen through a rain-streaked pane of glass
 * PICTURE an exploded 3D stack of the bag's layers; a live 3D bag you can spin
 * COLOUR  espresso leather ground, cognac + saddle leathers, #023e8a cobalt as the sharp accent
 * TYPE    Apple system stack (SF Pro) with Inter fallback; tight display tracking
 * Motion rules follow emilkowalski/skills (apple-design, emil-design-eng, animation-performance):
 * transform/opacity only, strong ease-out curves, scale(0.97) press, interruptible springs-ish
 * transitions, momentum on the 3D bag, all motion off under prefers-reduced-motion.
 */

// --- DATA MODELS & CONFIGURATION (RON ONLY, LEATHER BROWN & #023E8A COBALT) ---

const EXTERIOR_FINISHES = [
  {
    id: 'saddle-cognac',
    name: 'Saddle Cognac Leather',
    subtitle: 'Full-grain Italian vegetable-tanned hide, brushed brass',
    hex: '#8B4A24',
    darkHex: '#5A2E14',
    lightHex: '#B66B3E',
    hardware: '#D4AF37',
    priceDelta: 0,
    badge: 'Signature Leather'
  },
  {
    id: 'espresso-hide',
    name: 'Espresso Heritage Hide',
    subtitle: 'Deep roasted saddle leather, antique bronze hardware',
    hex: '#4A2511',
    darkHex: '#2B1408',
    lightHex: '#733D1F',
    hardware: '#B08D57',
    priceDelta: 0,
    badge: 'Executive'
  },
  {
    id: 'cobalt-storm',
    name: 'Deep Cobalt Hydro-Shell',
    subtitle: 'Waterproof #023e8a marine-grade leather & waxed weave',
    hex: '#023e8a',
    darkHex: '#012452',
    lightHex: '#1D63B8',
    hardware: '#CBD5E1',
    priceDelta: 25,
    badge: 'Storm-Sealed'
  },
  {
    id: 'obsidian-grain',
    name: 'Matte Obsidian Pebble',
    subtitle: 'Scratch-resistant hydro-sealed calfskin, gunmetal',
    hex: '#1F2229',
    darkHex: '#111317',
    lightHex: '#3A3F4B',
    hardware: '#94A3B8',
    priceDelta: 0,
    badge: 'Classic'
  }
];

const SILHOUETTES = [
  {
    id: 'tote',
    name: 'The Executive Tote',
    dimensions: '39 × 29 × 14 cm',
    volumeLiters: '16L Structured Capacity',
    maxCapacityUnits: 100,
    basePrice: 300,
    laptopSupport: '14" – 16" Laptop (25mm Floor Suspension)',
    weight: '890g empty',
    description:
      'Architectural silhouette engineered to stand upright beside client tables and transition smoothly from morning commute to evening dinner.'
  },
  {
    id: 'carryall',
    name: 'The Hybrid Carryall',
    dimensions: '43 × 32 × 17 cm',
    volumeLiters: '22L Expanded Capacity',
    maxCapacityUnits: 130,
    basePrice: 340,
    laptopSupport: 'Up to 16" Laptop + Isolated Family Gear',
    weight: '1,040g empty',
    description:
      'Generous dual-zone structure built to separate spills, wipes, and bottles from work electronics without looking like a diaper bag.'
  }
];

const POCKET_MODULES = [
  {
    id: 'laptop-sleeve',
    name: 'Suspended 14"–16" Laptop Cradle',
    shortName: '16" Laptop Cradle',
    zone: 'dry',
    capacityCost: 28,
    price: 45,
    tagline: '25mm bottom shock-buffer suspends tech above floor impact.',
    forPersona: 'Corporate Work',
    color: '#8B4A24'
  },
  {
    id: 'a4-folio',
    name: 'Rigid A4 Document & Contract Folio',
    shortName: 'A4 Document Sleeve',
    zone: 'dry',
    capacityCost: 16,
    price: 25,
    tagline: 'Anti-crease structural divider keeps client papers crisp & dry.',
    forPersona: 'Crease-Free Papers',
    color: '#A85D32'
  },
  {
    id: 'wet-vault',
    name: 'Hermetic Waterproof Wet-Zone Vault',
    shortName: 'Waterproof Wet Vault',
    zone: 'wet',
    capacityCost: 26,
    price: 45,
    tagline: 'Heat-sealed TPU wipeable chamber locks away spills, wipes & snacks.',
    forPersona: '100% Spill Isolation',
    color: '#023e8a'
  },
  {
    id: 'cable-pod',
    name: 'Upper-Rail Charger & Cable Zip Pod',
    shortName: 'Charger & Cable Pod',
    zone: 'dry',
    capacityCost: 14,
    price: 25,
    tagline: 'Docks along the upper rim so chargers never sink to the bottom.',
    forPersona: 'Zero Bottom-Digging',
    color: '#6E391B'
  },
  {
    id: 'bottle-holster',
    name: 'Insulated Upright Bottle Holster',
    shortName: 'Upright Bottle Sleeve',
    zone: 'wet',
    capacityCost: 15,
    price: 25,
    tagline: 'Thermal compression sleeve locks 750ml bottles upright.',
    forPersona: 'Leak Prevention',
    color: '#0353A4'
  },
  {
    id: 'quick-leash',
    name: 'One-Hand Magnetic Key & Badge Leash',
    shortName: 'Mag-Key & Badge Clip',
    zone: 'dry',
    capacityCost: 8,
    price: 20,
    tagline: 'Retractable upper-rim dock for 2-second one-handed access.',
    forPersona: 'One-Hand Access',
    color: '#5A2E14'
  }
];

const STARTING_MODELS = [
  {
    id: 'work-pro',
    kind: 'predefined',
    badge: 'Predefined · Corporate Executive',
    title: 'The Executive Work Tote',
    subtitle:
      'Built for rapid access at client tables: suspended 16" laptop cradle, crease-free A4 contract sleeve, and upper-rail cable pod in Saddle Cognac.',
    silhouetteId: 'tote',
    finishId: 'saddle-cognac',
    modules: ['laptop-sleeve', 'a4-folio', 'cable-pod', 'quick-leash'],
    highlights: ['16" Suspended Laptop', 'A4 Document Folio', 'Upper-Rail Cable Pod']
  },
  {
    id: 'family-hybrid',
    kind: 'predefined',
    badge: 'Predefined · Hybrid Family & Work',
    title: 'The Hybrid Carryall',
    subtitle:
      'Engineered for dual-zone protection: hermetic #023e8a waterproof wet vault, upright bottle sleeve, laptop cradle, and one-hand key leash.',
    silhouetteId: 'carryall',
    finishId: 'cobalt-storm',
    modules: ['wet-vault', 'bottle-holster', 'laptop-sleeve', 'quick-leash'],
    highlights: ['Hermetic Wet Vault', 'Upright Bottle Lock', 'One-Hand Key Leash']
  },
  {
    id: 'clean-base',
    kind: 'base',
    badge: 'Base Model · Custom Build',
    title: 'The Clean Base Shell',
    subtitle:
      'Start with an unconfigured architectural leather tote (300 RON) and layer your own interior pockets based on live remaining volume.',
    silhouetteId: 'tote',
    finishId: 'espresso-hide',
    modules: [],
    highlights: ['20-Min Rain-Sealed Shell', '25mm Anti-Slump Base', '100% Open Custom Interior']
  }
];

const formatRON = (ron) => `${ron} RON`;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Leather grain texture (SVG turbulence, inlined as a data URI)
const GRAIN_URI =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

// --- LIQUID GLASS DESIGN SYSTEM (one stylesheet, short class names) ---
const GlobalStyles = () => (
  <style>{`
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-io: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
  --leather: #8B4A24;
  --saddle: #B66B3E;
  --umber: #5A2E14;
  --espresso: #2B1408;
  --night: #140B06;
  --cobalt: #023e8a;
  --cobalt-hi: #4D8BE8;
  --brass: #D4AF37;
  --ink: #F6EEE5;
  --ink-2: rgba(246, 238, 229, 0.74);
  --ink-3: rgba(246, 238, 229, 0.52);
  --grain: ${GRAIN_URI};
  color-scheme: dark;
}

.strata {
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Inter', system-ui, sans-serif;
  color: var(--ink);
  background: var(--night);
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}
.strata h1, .strata h2, .strata h3, .display {
  font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Inter', system-ui, sans-serif;
  text-wrap: balance;
}
.display { letter-spacing: -0.035em; line-height: 1.02; }
.strata ::selection { background: rgba(77, 139, 232, 0.35); color: #fff; }
.strata option { background: #22140b; color: var(--ink); }

/* ---------- Liquid glass material ---------- */
.lg {
  position: relative;
  isolation: isolate;
  border-radius: var(--r, 28px);
  background:
    linear-gradient(160deg, rgba(255, 245, 235, 0.15) 0%, rgba(255, 245, 235, 0.05) 42%, rgba(255, 245, 235, 0.09) 100%);
  -webkit-backdrop-filter: blur(22px) saturate(170%);
  backdrop-filter: blur(22px) saturate(170%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.30),
    inset 0 -1px 0 rgba(0, 0, 0, 0.25),
    inset 0 -18px 40px -24px rgba(77, 139, 232, 0.35),
    0 1px 2px rgba(0, 0, 0, 0.25),
    0 30px 70px -28px rgba(0, 0, 0, 0.75);
}
/* specular rim: light catching the edge of a thick glass slab */
.lg::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(135deg, rgba(255,255,255,0.60), rgba(255,255,255,0.06) 30%, rgba(255,255,255,0) 55%, rgba(182,107,62,0.35) 80%, rgba(255,255,255,0.28));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  z-index: 1;
}
/* pointer-following sheen (set by useTilt via --mx/--my) */
.lg::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(520px circle at var(--sx, 20%) var(--sy, -10%), rgba(255, 255, 255, 0.10), transparent 45%);
  pointer-events: none;
  z-index: 0;
}
.lg > * { position: relative; z-index: 2; }
.lg-thick { -webkit-backdrop-filter: blur(34px) saturate(180%); backdrop-filter: blur(34px) saturate(180%); }
.lg-dim { background: linear-gradient(160deg, rgba(20, 11, 6, 0.55), rgba(20, 11, 6, 0.35)); }
.lg-cobalt {
  background: linear-gradient(150deg, rgba(29, 99, 184, 0.55), rgba(2, 62, 138, 0.55) 55%, rgba(1, 36, 82, 0.6));
}
.lg-leather {
  background:
    var(--grain),
    linear-gradient(150deg, rgba(182, 107, 62, 0.62), rgba(139, 74, 36, 0.62) 50%, rgba(90, 46, 20, 0.7));
  background-blend-mode: soft-light, normal;
}
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  border-radius: 999px;
  background: rgba(255, 245, 235, 0.10);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), inset 0 0 0 1px rgba(255,255,255,0.10);
  -webkit-backdrop-filter: blur(14px) saturate(160%);
  backdrop-filter: blur(14px) saturate(160%);
}
.well {
  border-radius: 18px;
  background: rgba(10, 5, 2, 0.28);
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.06);
}

/* ---------- 3D tilt (pointer-tracked, eased) ---------- */
.tilt {
  transform: perspective(1100px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateZ(0);
  transform-style: preserve-3d;
  transition: transform 700ms var(--ease-out);
  will-change: transform;
}
.tilt.is-tracking { transition: transform 160ms var(--ease-out); }
.pop { transform: translateZ(var(--z, 36px)); transform-style: preserve-3d; }

/* ---------- Buttons: instant press feedback ---------- */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border-radius: 999px;
  font-weight: 650;
  min-height: 44px;
  transition: transform 160ms var(--ease-out), box-shadow 220ms ease, background-color 220ms ease, color 220ms ease, opacity 220ms ease;
  -webkit-tap-highlight-color: transparent;
}
.btn:active:not(:disabled) { transform: scale(0.97); }
.btn-primary {
  color: #fff;
  background:
    linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0) 52%),
    linear-gradient(105deg, #B66B3E 0%, #8B4A24 30%, #5A2E14 52%, #023e8a 100%);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.45),
    inset 0 -2px 6px rgba(0,0,0,0.25),
    0 12px 30px -10px rgba(2, 62, 138, 0.75),
    0 6px 16px -8px rgba(139, 74, 36, 0.8);
}
.btn-primary:hover { box-shadow: inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -2px 6px rgba(0,0,0,0.25), 0 16px 40px -10px rgba(2, 62, 138, 0.9), 0 8px 20px -8px rgba(139, 74, 36, 0.9); }
.btn-glass {
  color: var(--ink);
  background: rgba(255, 245, 235, 0.10);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.25), inset 0 0 0 1px rgba(255,255,255,0.12);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  backdrop-filter: blur(16px) saturate(160%);
}
.btn-glass:hover { background: rgba(255, 245, 235, 0.17); }
.btn-light { color: #1A1614; background: #F6EEE5; box-shadow: inset 0 1px 0 #fff, 0 10px 24px -10px rgba(0,0,0,0.6); }
.btn-light:hover { background: #fff; }
.btn:disabled { cursor: not-allowed; opacity: 0.55; }

.strata :focus-visible { outline: 2px solid #8FB8F5; outline-offset: 3px; border-radius: 14px; }

/* option tiles */
.tile {
  border-radius: 20px;
  background: rgba(255, 245, 235, 0.06);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), inset 0 0 0 1px rgba(255,255,255,0.08);
  transition: transform 160ms var(--ease-out), background-color 220ms ease, box-shadow 220ms ease, opacity 220ms ease;
}
.tile:hover { background: rgba(255, 245, 235, 0.11); }
.tile:active { transform: scale(0.985); }
.tile.on {
  background: linear-gradient(150deg, rgba(77, 139, 232, 0.22), rgba(2, 62, 138, 0.28));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.28), inset 0 0 0 1.5px rgba(120, 168, 240, 0.85), 0 14px 30px -16px rgba(2, 62, 138, 0.9);
}
.tile.on-leather {
  background: linear-gradient(150deg, rgba(182, 107, 62, 0.30), rgba(90, 46, 20, 0.34));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.28), inset 0 0 0 1.5px rgba(214, 150, 100, 0.85), 0 14px 30px -16px rgba(90, 46, 20, 0.9);
}
.tile.muted { opacity: 0.45; }

/* leather orb swatch with specular highlight */
.orb {
  width: 40px; height: 40px; border-radius: 999px; flex: none;
  background:
    radial-gradient(circle at 32% 26%, rgba(255,255,255,0.75), rgba(255,255,255,0) 26%),
    radial-gradient(circle at 70% 80%, rgba(0,0,0,0.45), rgba(0,0,0,0) 55%),
    var(--grain),
    var(--c);
  background-blend-mode: normal, normal, soft-light, normal;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.25), 0 8px 18px -6px rgba(0,0,0,0.7);
}

/* iOS switch */
.switch { position: relative; width: 52px; height: 32px; flex: none; }
.switch input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; z-index: 2; }
.switch .track {
  position: absolute; inset: 0; border-radius: 999px;
  background: rgba(255,255,255,0.14);
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(255,255,255,0.12);
  transition: background-color 240ms ease;
}
.switch .knob {
  position: absolute; top: 3px; left: 3px; width: 26px; height: 26px; border-radius: 999px;
  background: linear-gradient(180deg, #fff, #ECE6DF);
  box-shadow: 0 3px 8px rgba(0,0,0,0.35), inset 0 -1px 0 rgba(0,0,0,0.08);
  transition: transform 320ms var(--ease-drawer);
}
.switch input:checked ~ .track { background: linear-gradient(105deg, #1D63B8, #023e8a); }
.switch input:checked ~ .knob { transform: translateX(20px); }
.switch input:focus-visible ~ .track { outline: 2px solid #8FB8F5; outline-offset: 3px; }

/* inputs */
.field {
  width: 100%; min-height: 48px; padding: 12px 16px; font-size: 16px;
  color: var(--ink);
  border-radius: 16px;
  background: rgba(10, 5, 2, 0.32);
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.10);
  transition: box-shadow 200ms ease, background-color 200ms ease;
}
.field::placeholder { color: rgba(246,238,229,0.38); }
.field:focus { outline: none; background: rgba(10, 5, 2, 0.45); box-shadow: inset 0 1px 3px rgba(0,0,0,0.5), inset 0 0 0 1.5px #6FA2EE, 0 0 0 4px rgba(77,139,232,0.18); }

/* segmented stepper with sliding glass thumb (spatial consistency) */
.seg { position: relative; grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 4px; border-radius: 999px; background: rgba(10,5,2,0.30); box-shadow: inset 0 1px 3px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.08); }
.seg-thumb {
  position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / 4);
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255,255,255,0.26), rgba(255,255,255,0.06)), linear-gradient(105deg, rgba(139,74,36,0.85), rgba(2,62,138,0.9));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.45), 0 6px 16px -6px rgba(2,62,138,0.9);
  transform: translateX(calc(var(--i, 0) * 100%));
  transition: transform 420ms var(--ease-drawer);
}
.seg button { position: relative; z-index: 1; }

/* stage enter: material arriving (blur + scale + fade together) */
@keyframes stageIn {
  from { opacity: 0; transform: translateY(14px) scale(0.985); filter: blur(8px); }
  to { opacity: 1; transform: none; filter: blur(0); }
}
.stage-in { animation: stageIn 560ms var(--ease-out) both; }
@keyframes riseIn {
  from { opacity: 0; transform: translateY(-10px) scale(0.97); filter: blur(4px); }
  to { opacity: 1; transform: none; filter: blur(0); }
}
.rise-in { animation: riseIn 380ms var(--ease-out) both; }

/* price pill pulse */
.price { transition: transform 260ms var(--ease-out), box-shadow 260ms ease, background-color 260ms ease; }
.price.pulse { transform: scale(1.06); background: rgba(2, 62, 138, 0.85); box-shadow: inset 0 1px 0 rgba(255,255,255,0.4), 0 0 0 6px rgba(77,139,232,0.18), 0 10px 30px -8px rgba(2,62,138,0.9); }

/* liquid capacity tank */
.tank { position: relative; height: 96px; border-radius: 22px; overflow: hidden; }
.tank-liquid {
  position: absolute; left: 0; right: 0; bottom: 0; height: 100%;
  transform: translateY(calc(100% - var(--lvl, 0%)));
  transition: transform 900ms var(--ease-out);
}
.tank-body {
  position: absolute; inset: 10px 0 0 0;
  background:
    linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0) 30%),
    linear-gradient(100deg, #B66B3E 0%, #8B4A24 35%, #3B2A55 62%, #023e8a 100%);
}
.wave { position: absolute; left: 0; top: 0; width: 200%; height: 14px; animation: waveX 5.5s linear infinite; }
.wave.back { opacity: 0.55; animation-duration: 8s; animation-direction: reverse; top: -2px; }
@keyframes waveX { from { transform: translateX(0); } to { transform: translateX(-50%); } }

/* backdrop blobs: transform-only drift */
@keyframes driftA { 0%,100% { transform: translate3d(0,0,0) rotate(0deg) scale(1); } 50% { transform: translate3d(6vw, 4vh, 0) rotate(14deg) scale(1.08); } }
@keyframes driftB { 0%,100% { transform: translate3d(0,0,0) rotate(0deg) scale(1.05); } 50% { transform: translate3d(-7vw, -3vh, 0) rotate(-12deg) scale(0.94); } }
@keyframes driftC { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(4vw, -6vh, 0) scale(1.12); } }
.blob { position: absolute; border-radius: 46% 54% 60% 40% / 50% 44% 56% 50%; will-change: transform; }

/* hero exploded stack */
.stack-stage { perspective: 1600px; perspective-origin: 50% 35%; }
.stack-scene {
  position: relative; width: 300px; height: 230px;
  transform-style: preserve-3d;
  transform:
    rotateX(calc(56deg - var(--py, 0) * 5deg))
    rotateZ(calc(-36deg + var(--p, 0) * 12deg + var(--px, 0) * 7deg));
  transition: transform 500ms var(--ease-out);
}
.slab {
  position: absolute; inset: 0; border-radius: 26px;
  transform-style: preserve-3d;
  transform: translateZ(calc(var(--i) * (16px + var(--p, 0) * 74px)));
}
.slab-edge { position: absolute; inset: 0; border-radius: 26px; transform: translateZ(-7px); filter: brightness(0.45); }
@keyframes floatY { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
.float { animation: floatY 7s ease-in-out infinite; }
.callout { opacity: clamp(0.3, calc(var(--p, 0) * 3.2 - var(--k, 0) + 0.6), 1); transition: opacity 200ms linear; }

@media (prefers-reduced-motion: reduce) {
  .tilt, .tilt.is-tracking, .stack-scene, .seg-thumb, .tank-liquid { transition: none !important; }
  .stage-in, .rise-in { animation: fadeOnly 200ms ease both; }
  .wave, .blob, .float { animation: none !important; }
  .price.pulse { transform: none; }
}
@keyframes fadeOnly { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-transparency: reduce) {
  .lg, .chip, .btn-glass { background: rgba(36, 21, 12, 0.96) !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
}
@media (prefers-contrast: more) {
  .lg, .tile, .chip { box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.7) !important; }
}
  `}</style>
);

// --- POINTER-TRACKED 3D TILT (writes CSS variables directly; no React re-render per frame) ---
const useTilt = (maxDeg = 7) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || prefersReducedMotion()) return;
    let frame = 0;
    let last = null;
    const apply = () => {
      frame = 0;
      if (!last) return;
      const r = el.getBoundingClientRect();
      const nx = (last.x - r.left) / r.width;
      const ny = (last.y - r.top) / r.height;
      el.style.setProperty('--ry', `${(nx - 0.5) * maxDeg * 2}deg`);
      el.style.setProperty('--rx', `${(0.5 - ny) * maxDeg * 2}deg`);
      el.style.setProperty('--sx', `${nx * 100}%`);
      el.style.setProperty('--sy', `${ny * 100}%`);
    };
    const onMove = (e) => {
      last = { x: e.clientX, y: e.clientY };
      el.classList.add('is-tracking');
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      last = null;
      el.classList.remove('is-tracking');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [maxDeg]);
  return ref;
};

const TiltGlass = ({ as: Tag = 'div', className = '', tilt = 6, children, ...rest }) => {
  const ref = useTilt(tilt);
  return (
    <Tag ref={ref} className={`lg tilt ${className}`} {...rest}>
      {children}
    </Tag>
  );
};

// --- DYNAMIC BACKDROP: LIQUID SPILLS, RAIN ON GLASS & CORPORATE PERSPECTIVE MOTION ---
// One canvas (rain streaks at 3 depths, sliding glass beads, ripples on a leather/cobalt pool,
// a receding corporate grid and orbiting data rings) plus transform-only gradient blobs.
const DynamicLiquidBackdrop = () => {
  const canvasRef = useRef(null);
  const rootRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = prefersReducedMotion();

    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let streaks = [];
    let beads = [];
    let ripples = [];

    const rand = (a, b) => a + Math.random() * (b - a);

    const makeStreak = (initial) => {
      const z = Math.random() < 0.5 ? rand(0.25, 0.45) : Math.random() < 0.7 ? rand(0.5, 0.75) : rand(0.8, 1);
      return {
        x: rand(-0.1 * w, 1.1 * w),
        y: initial ? rand(-h, h) : rand(-200, -40),
        z,
        len: 18 + z * 46,
        speed: 6 + z * 14,
        floor: h * (0.8 + z * 0.18)
      };
    };
    const makeBead = (initial) => ({
      x: rand(0, w),
      y: initial ? rand(0, h * 0.8) : rand(-30, h * 0.4),
      r: rand(1.6, 4.4),
      vy: 0,
      hold: rand(40, 260),
      trail: []
    });

    const seed = () => {
      const small = w < 700;
      streaks = Array.from({ length: small ? 46 : 96 }, () => makeStreak(true));
      beads = Array.from({ length: small ? 12 : 26 }, () => makeBead(true));
      ripples = [];
    };

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduce) draw(0);
    };

    const poolTop = (x, t) =>
      h * 0.86 +
      Math.sin(x * 0.006 + t * 0.0009) * 9 +
      Math.sin(x * 0.013 - t * 0.0013) * 5;

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const px = (mouse.x - 0.5) * 2;
      const py = (mouse.y - 0.5) * 2;

      // 1. Corporate perspective grid: a floor receding to a horizon, gently moving forward
      const horizon = h * 0.6 + py * 10;
      const vx = w * 0.5 + px * 40;
      ctx.lineWidth = 1;
      for (let i = -14; i <= 14; i++) {
        const bx = w * 0.5 + i * (w / 9);
        ctx.strokeStyle = `rgba(77, 139, 232, ${0.10 - Math.abs(i) * 0.004})`;
        ctx.beginPath();
        ctx.moveTo(vx + (bx - vx) * 0.02, horizon);
        ctx.lineTo(bx + px * 20, h);
        ctx.stroke();
      }
      const phase = reduce ? 0.4 : (t * 0.00008) % 1;
      for (let k = 0; k < 12; k++) {
        const f = (k + phase) / 12;
        const y = horizon + (h - horizon) * f * f;
        ctx.strokeStyle = `rgba(182, 107, 62, ${0.03 + f * 0.12})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 2. Orbiting rings with data nodes (corporate kinetic motion)
      const rings = [
        { cx: w * 0.78, cy: h * 0.26, rx: Math.min(320, w * 0.32), ry: 64, rot: -0.22, col: '182, 107, 62', speed: 0.00018 },
        { cx: w * 0.2, cy: h * 0.4, rx: Math.min(260, w * 0.28), ry: 52, rot: 0.18, col: '77, 139, 232', speed: -0.00024 }
      ];
      rings.forEach((ring, ri) => {
        ctx.save();
        ctx.translate(ring.cx + px * (14 + ri * 10), ring.cy + py * 10);
        ctx.rotate(ring.rot);
        ctx.strokeStyle = `rgba(${ring.col}, 0.22)`;
        ctx.setLineDash(ri ? [2, 6] : []);
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let n = 0; n < 3; n++) {
          const a = t * ring.speed + (n * Math.PI * 2) / 3;
          const nx = Math.cos(a) * ring.rx;
          const ny = Math.sin(a) * ring.ry;
          const front = Math.sin(a) > 0;
          ctx.fillStyle = `rgba(${ring.col}, ${front ? 0.9 : 0.35})`;
          ctx.beginPath();
          ctx.arc(nx, ny, front ? 3.2 : 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${ring.col}, ${front ? 0.18 : 0.06})`;
          ctx.beginPath();
          ctx.arc(nx, ny, front ? 11 : 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // 3. Liquid pool: two waving layers of leather & cobalt liquid spilling across the floor
      const layers = [
        { off: 0, a: 'rgba(139, 74, 36, 0.30)', b: 'rgba(2, 62, 138, 0.34)' },
        { off: 18, a: 'rgba(2, 62, 138, 0.30)', b: 'rgba(90, 46, 20, 0.38)' }
      ];
      layers.forEach((L, li) => {
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, L.a);
        g.addColorStop(1, L.b);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 16) {
          ctx.lineTo(x, poolTop(x + li * 140, t * (li ? -0.8 : 1)) + L.off);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      });
      // specular line on the pool surface
      ctx.strokeStyle = 'rgba(255, 240, 225, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const y = poolTop(x, t);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 4. Ripples where drops land in the pool
      ripples.forEach((rp) => {
        ctx.strokeStyle = `rgba(190, 215, 255, ${rp.a})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // 5. Rain streaks at three depths (overlapping 3D layers of rain)
      ctx.lineCap = 'round';
      streaks.forEach((s) => {
        ctx.strokeStyle = `rgba(200, 222, 255, ${0.08 + s.z * 0.28})`;
        ctx.lineWidth = 0.6 + s.z * 1.1;
        const ox = px * 18 * s.z;
        ctx.beginPath();
        ctx.moveTo(s.x + ox, s.y);
        ctx.lineTo(s.x + ox - s.len * 0.22, s.y + s.len);
        ctx.stroke();
      });

      // 6. Beads of water sliding down the glass pane, with thin trails
      beads.forEach((b) => {
        if (b.trail.length > 1) {
          ctx.strokeStyle = 'rgba(210, 228, 255, 0.10)';
          ctx.lineWidth = b.r * 0.7;
          ctx.beginPath();
          ctx.moveTo(b.trail[0].x, b.trail[0].y);
          b.trail.forEach((p) => ctx.lineTo(p.x, p.y));
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.45, b.r * 0.1, b.x, b.y, b.r * 1.2);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        g.addColorStop(0.35, 'rgba(180, 205, 245, 0.28)');
        g.addColorStop(1, 'rgba(2, 30, 70, 0.45)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.r, b.r * 1.15, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const step = (t) => {
      // ease the pointer (decorative spring-like follow)
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      root.style.setProperty('--bx', ((mouse.x - 0.5) * 2).toFixed(3));
      root.style.setProperty('--by', ((mouse.y - 0.5) * 2).toFixed(3));

      streaks.forEach((s, i) => {
        s.y += s.speed;
        s.x -= s.speed * 0.22;
        if (s.y + s.len > s.floor) {
          if (s.z > 0.55 && ripples.length < 26) {
            ripples.push({ x: s.x, y: Math.max(s.floor, h * 0.86), r: 2, a: 0.5 * s.z });
          }
          streaks[i] = makeStreak(false);
        }
      });
      ripples.forEach((rp) => {
        rp.r += 0.9;
        rp.a *= 0.955;
      });
      ripples = ripples.filter((rp) => rp.a > 0.02);

      beads.forEach((b, i) => {
        if (b.hold > 0) {
          b.hold -= 1;
          return;
        }
        b.vy = Math.min(b.vy + 0.02 * b.r, 1.6 + b.r * 0.4);
        b.y += b.vy;
        b.x += Math.sin((b.y + i * 37) * 0.03) * 0.25;
        b.trail.push({ x: b.x, y: b.y - b.r });
        if (b.trail.length > 42) b.trail.shift();
        if (Math.random() < 0.006) {
          b.hold = rand(20, 120);
          b.vy = 0;
        }
        if (b.y > h + 20) beads[i] = makeBead(false);
      });

      draw(t);
      if (running) raf = requestAnimationFrame(step);
    };

    const onPointer = (e) => {
      mouse.tx = e.clientX / Math.max(1, window.innerWidth);
      mouse.ty = e.clientY / Math.max(1, window.innerHeight);
    };
    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!reduce && !running) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!reduce) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      raf = requestAnimationFrame(step);
    } else {
      running = false;
    }
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {/* Espresso leather ground */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 50% -10%, #3A1D0D 0%, #1E1008 45%, #120A05 100%)'
        }}
      />
      {/* Liquid spill blobs at three depths, parallax by pointer */}
      <div
        className="absolute inset-0"
        style={{ transform: 'translate3d(calc(var(--bx, 0) * -26px), calc(var(--by, 0) * -18px), 0)' }}
      >
        <div
          className="blob"
          style={{
            top: '-18vh',
            left: '-12vw',
            width: '62vw',
            height: '62vw',
            maxWidth: 820,
            maxHeight: 820,
            background: 'radial-gradient(circle at 45% 45%, rgba(182,107,62,0.55), rgba(139,74,36,0.25) 38%, rgba(139,74,36,0) 68%)',
            animation: 'driftA 22s ease-in-out infinite'
          }}
        />
      </div>
      <div
        className="absolute inset-0"
        style={{ transform: 'translate3d(calc(var(--bx, 0) * 34px), calc(var(--by, 0) * 22px), 0)' }}
      >
        <div
          className="blob"
          style={{
            top: '8vh',
            right: '-16vw',
            width: '66vw',
            height: '60vw',
            maxWidth: 900,
            maxHeight: 820,
            background: 'radial-gradient(circle at 50% 50%, rgba(2,62,138,0.75), rgba(2,62,138,0.30) 40%, rgba(2,62,138,0) 70%)',
            animation: 'driftB 26s ease-in-out infinite'
          }}
        />
        <div
          className="blob"
          style={{
            bottom: '-22vh',
            left: '18vw',
            width: '58vw',
            height: '42vw',
            maxWidth: 820,
            maxHeight: 600,
            background: 'radial-gradient(circle at 50% 50%, rgba(90,46,20,0.65), rgba(2,62,138,0.28) 45%, rgba(2,62,138,0) 72%)',
            animation: 'driftC 30s ease-in-out infinite'
          }}
        />
      </div>
      <canvas ref={canvasRef} className="absolute inset-0" />
      {/* Leather grain + vignette */}
      <div className="absolute inset-0 opacity-[0.22] mix-blend-soft-light" style={{ backgroundImage: GRAIN_URI }} />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(140% 100% at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)' }}
      />
    </div>
  );
};

// --- HERO: EXPLODED 3D STACK OF THE BAG'S LAYERS (scroll separates them, pointer tilts them) ---
const ExplodedStack = () => {
  const sceneRef = useRef(null);
  useEffect(() => {
    const el = sceneRef.current;
    if (!el || prefersReducedMotion()) return;
    let frame = 0;
    let pos = null;
    const onMove = (e) => {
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

  const grainLeather = {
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
          <div className="slab" style={{ '--i': 0 } as React.CSSProperties}>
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
          <div className="slab" style={{ '--i': 1 } as React.CSSProperties}>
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
          <div className="slab" style={{ '--i': 2 } as React.CSSProperties}>
            <div className="slab-edge" style={{ background: '#5A2E14' }} />
            <div
              className="absolute inset-0 rounded-[26px]"
              style={{
                ...grainLeather,
                boxShadow: 'inset 0 1px 0 rgba(255,220,190,0.6), inset 0 -10px 30px rgba(0,0,0,0.25)'
              }}
            >
              <div className="absolute inset-[12px] rounded-[18px] border-[1.5px] border-dashed border-[#E4A774]/70" />
              <div className="absolute left-1/2 top-[22%] -translate-x-1/2 w-16 h-2.5 rounded-full" style={{ background: 'linear-gradient(90deg,#B8922A,#F1D27A,#B8922A)' }} />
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

// --- BESPOKE 3D BAG MINIATURE FOR PAGE 1 MODEL CARDS ---
const BagMiniatureSVG = ({ finish, silhouetteId, modules }) => {
  const isCarryall = silhouetteId === 'carryall';
  const hasWet = modules.includes('wet-vault');
  const hasLaptop = modules.includes('laptop-sleeve');
  const hasBottle = modules.includes('bottle-holster');

  return (
    <div className="pop relative w-28 h-32 shrink-0 rounded-3xl well flex items-center justify-center p-2" style={{ '--z': '44px' } as React.CSSProperties}>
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

        <polygon
          points={isCarryall ? '86,38 102,44 102,110 86,114' : '82,40 96,46 96,110 82,114'}
          fill={finish.darkHex}
        />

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

// --- 3D CURSOR-GRAB INTERACTIVE BAG STAGE (with momentum spin after release) ---
const InteractiveGrab3DBag = ({
  finish,
  silhouette,
  selectedModuleIds,
  yawAngle,
  setYawAngle,
  pitchAngle,
  setPitchAngle,
  isGrabbing,
  setIsGrabbing
}) => {
  const lastPointRef = useRef({ x: 0, y: 0, t: 0 });
  const velocityRef = useRef(0);
  const inertiaRef = useRef(0);

  const stopInertia = () => {
    if (inertiaRef.current) cancelAnimationFrame(inertiaRef.current);
    inertiaRef.current = 0;
  };

  const handlePointerDown = (e) => {
    stopInertia(); // interruptible: grabbing a spinning bag stops it under the finger
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsGrabbing(true);
    lastPointRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    velocityRef.current = 0;
  };

  const handlePointerMove = (e) => {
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
        <g
          transform={`translate(${moduleExplodeX}, ${-pitchAngle * 0.25})`}
          style={{ transition: 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)' }}
        >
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
        <span className="chip px-3.5 py-1.5 text-[12px] text-[var(--ink-2)] text-center">
          Drag sideways to spin · drag up or down to tilt the opening
        </span>
      </div>
    </div>
  );
};

// --- LIQUID CAPACITY TANK ---
const WaveSVG = ({ fill }) => (
  <svg viewBox="0 0 400 14" preserveAspectRatio="none" className="w-full h-full">
    <path d="M0 7 Q 25 0 50 7 T 100 7 T 150 7 T 200 7 T 250 7 T 300 7 T 350 7 T 400 7 V14 H0 Z" fill={fill} />
  </svg>
);

const LiquidTank = ({ usedPercent }) => (
  <div className="tank well" style={{ '--lvl': `${Math.max(4, usedPercent)}%` } as React.CSSProperties}>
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

// --- MAIN APPLICATION COMPONENT ---

export default function App() {
  // Strict Sequential Red Route Steps: 'discover' -> 'configure' -> 'evaluate' -> 'checkout'
  const [activeStage, setActiveStage] = useState('discover');

  // Step Completion Gates (Prevents skipping ahead without completing previous steps)
  const [step1ModelChosen, setStep1ModelChosen] = useState(false);
  const [step2ConfigLocked, setStep2ConfigLocked] = useState(false);
  const [step3SpecsVerified, setStep3SpecsVerified] = useState(false);
  const [gateAlert, setGateAlert] = useState(null);

  // Configurator State
  const [startMode, setStartMode] = useState('predefined');
  const [selectedModelId, setSelectedModelId] = useState(null);
  const [silhouetteId, setSilhouetteId] = useState('tote');
  const [finishId, setFinishId] = useState('saddle-cognac');
  const [selectedModules, setSelectedModules] = useState(['laptop-sleeve', 'a4-folio', 'cable-pod', 'quick-leash']);

  // 3D Cursor Grab Rotation State
  const [yawAngle, setYawAngle] = useState(34);
  const [pitchAngle, setPitchAngle] = useState(8);
  const [isGrabbing, setIsGrabbing] = useState(false);

  // Scrollytelling (progress is written to a CSS variable, not React state)
  const heroScrollRef = useRef(null);

  // Guardrail Toast & Bold RON Price Highlight Pulse
  const [capacityToast, setCapacityToast] = useState(null);
  const [pricePulse, setPricePulse] = useState(false);

  // Step 3 Interactive Fit Checklist State
  const [checkedLaptopFit, setCheckedLaptopFit] = useState(false);
  const [checkedWeatherProof, setCheckedWeatherProof] = useState(false);
  const [checkedReturnTerms, setCheckedReturnTerms] = useState(false);

  // Step 4 Checkout Form State
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('Bucharest');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(null);

  // Derived Objects
  const currentSilhouette = useMemo(() => SILHOUETTES.find((s) => s.id === silhouetteId) || SILHOUETTES[0], [silhouetteId]);
  const currentFinish = useMemo(() => EXTERIOR_FINISHES.find((f) => f.id === finishId) || EXTERIOR_FINISHES[0], [finishId]);

  // Capacity & Space Calculations
  const usedCapacityUnits = useMemo(() => {
    return selectedModules.reduce((sum, modId) => {
      const found = POCKET_MODULES.find((m) => m.id === modId);
      return sum + (found ? found.capacityCost : 0);
    }, 0);
  }, [selectedModules]);

  const maxCapacityUnits = currentSilhouette.maxCapacityUnits;
  const remainingCapacityUnits = Math.max(0, maxCapacityUnits - usedCapacityUnits);
  const usedPercent = Math.min(100, Math.round((usedCapacityUnits / maxCapacityUnits) * 100));
  const remainingPercent = Math.max(0, 100 - usedPercent);

  const suggestedModules = useMemo(() => {
    return POCKET_MODULES.filter((mod) => !selectedModules.includes(mod.id) && mod.capacityCost <= remainingCapacityUnits);
  }, [selectedModules, remainingCapacityUnits]);

  const totalPriceRON = useMemo(() => {
    const modulesSum = selectedModules.reduce((sum, modId) => {
      const found = POCKET_MODULES.find((m) => m.id === modId);
      return sum + (found ? found.price : 0);
    }, 0);
    return currentSilhouette.basePrice + currentFinish.priceDelta + modulesSum;
  }, [currentSilhouette, currentFinish, selectedModules]);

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

  // Hero scroll progress → CSS variable --p (no re-render per scroll frame)
  useEffect(() => {
    if (activeStage !== 'discover') return;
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
  }, [activeStage]);

  // Sync Step 3 Verification Gate
  useEffect(() => {
    setStep3SpecsVerified(checkedLaptopFit && checkedWeatherProof && checkedReturnTerms);
  }, [checkedLaptopFit, checkedWeatherProof, checkedReturnTerms]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

  // --- STRICT SEQUENTIAL NAVIGATION HANDLER ---
  const handleStepNavigation = (targetStage) => {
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

  const handleSelectStartingModel = (model) => {
    setSelectedModelId(model.id);
    setStartMode(model.kind);
    setSilhouetteId(model.silhouetteId);
    setFinishId(model.finishId);
    setSelectedModules([...model.modules]);
    setStep1ModelChosen(true);
    setStep2ConfigLocked(false);
    setStep3SpecsVerified(false);
    setCheckedLaptopFit(false);
    setCheckedWeatherProof(false);
    setCheckedReturnTerms(false);
    setCapacityToast(null);
    setGateAlert(null);
    setActiveStage('configure');
    scrollTop();
  };

  const markConfigModified = () => {
    setStep2ConfigLocked(false);
    setStep3SpecsVerified(false);
    setCheckedLaptopFit(false);
    setCheckedWeatherProof(false);
    setCheckedReturnTerms(false);
  };

  const handleToggleModule = (mod) => {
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

  const handleSwitchSilhouette = (newSilhouetteId) => {
    const targetSil = SILHOUETTES.find((s) => s.id === newSilhouetteId);
    if (!targetSil) return;

    if (usedCapacityUnits > targetSil.maxCapacityUnits) {
      let running = 0;
      const kept = [];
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

  const handleConfirmStep2AndProceed = () => {
    setStep2ConfigLocked(true);
    setGateAlert(null);
    setActiveStage('evaluate');
    scrollTop();
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    const orderNum = `STR-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderSubmitted({
      orderNumber: orderNum,
      totalRON: totalPriceRON,
      customer: customerName || 'Valued Client',
      city: deliveryCity
    });
    scrollTop();
  };

  const redRoutes = [
    { id: 'discover', step: '1', label: 'Choose Model', unlocked: true },
    { id: 'configure', step: '2', label: '3D Studio', unlocked: step1ModelChosen },
    { id: 'evaluate', step: '3', label: 'Specs & Fit', unlocked: step1ModelChosen && step2ConfigLocked },
    { id: 'checkout', step: '4', label: 'Checkout', unlocked: step1ModelChosen && step2ConfigLocked && step3SpecsVerified }
  ];
  const activeIndex = Math.max(0, redRoutes.findIndex((r) => r.id === activeStage));
  const mobileIcons = [Briefcase, Rotate3d, Ruler, ShoppingBag];

  const eyebrow = 'text-[13px] font-semibold text-[#8FB8F5]';
  const sectionLabel = 'text-[13px] font-semibold text-[#E8B48C]';

  return (
    <div className="strata min-h-screen relative">
      <GlobalStyles />
      <DynamicLiquidBackdrop />

      {/* FLOATING LIQUID GLASS TOOLBAR */}
      <header className="sticky top-0 z-50 px-3 sm:px-5 pt-3">
        <div className="lg lg-thick max-w-6xl mx-auto h-16 px-3 sm:px-4 flex items-center justify-between gap-3" style={{ '--r': '999px' } as React.CSSProperties}>
          <button onClick={() => handleStepNavigation('discover')} className="btn flex items-center gap-2.5 text-left pl-1 pr-2" aria-label="STRATA home">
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

          <nav aria-label="Configuration steps" className="seg hidden md:grid w-[560px] lg:w-[600px] whitespace-nowrap" style={{ '--i': activeIndex } as React.CSSProperties}>
            <span className="seg-thumb" aria-hidden="true" />
            {redRoutes.map((route) => {
              const isActive = activeStage === route.id;
              const isLocked = !route.unlocked;
              return (
                <button
                  key={route.id}
                  onClick={() => handleStepNavigation(route.id)}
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
      <nav
        aria-label="Configuration steps"
        className="md:hidden fixed z-50 left-3 right-3"
        style={{ bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="lg lg-thick p-1.5" style={{ '--r': '30px' } as React.CSSProperties}>
          <div className="seg grid !bg-transparent !shadow-none !p-0" style={{ '--i': activeIndex } as React.CSSProperties}>
            <span className="seg-thumb !top-0 !bottom-0 !left-0" style={{ width: '25%', borderRadius: 24 }} aria-hidden="true" />
            {redRoutes.map((route, i) => {
              const Icon = route.unlocked ? mobileIcons[i] : Lock;
              const isActive = activeStage === route.id;
              return (
                <button
                  key={route.id}
                  onClick={() => handleStepNavigation(route.id)}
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

      {/* GLOBAL STEP-GATE NOTIFICATION */}
      {gateAlert && (
        <div className="relative z-40 max-w-3xl mx-auto px-4 pt-4" role="alert">
          <div className="lg lg-cobalt rise-in px-4 py-3 flex items-center justify-between gap-3" style={{ '--r': '22px' } as React.CSSProperties}>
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
        {/* ============================== STEP 1: DISCOVER ============================== */}
        {activeStage === 'discover' && (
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
                      <span key={c.n} className="callout chip px-3 py-1.5 text-[13px] font-semibold" style={{ '--k': c.k } as React.CSSProperties}>
                        <span className="w-5 h-5 rounded-full grid place-items-center text-[11px] font-bold text-[#140B06]" style={{ background: c.c }}>
                          {c.n}
                        </span>
                        {c.t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-5">
                  <button
                    onClick={() => document.getElementById('model-selection-section')?.scrollIntoView({ behavior: 'smooth' })}
                    className="btn btn-primary px-7 text-[15px]"
                  >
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
                <h2 className="display text-[clamp(2rem,4.2vw,3rem)] font-semibold mt-2">
                  Start from an edition, or from the clean base shell
                </h2>
                <p className="text-[var(--ink-2)] mt-3 text-[16px]">
                  Choosing one unlocks the 3D studio. You can change the leather and add or remove pockets in the next step.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
                {STARTING_MODELS.map((model) => {
                  const sil = SILHOUETTES.find((s) => s.id === model.silhouetteId);
                  const fin = EXTERIOR_FINISHES.find((f) => f.id === model.finishId);
                  const modelPriceRON =
                    sil.basePrice +
                    fin.priceDelta +
                    model.modules.reduce((acc, mId) => {
                      const found = POCKET_MODULES.find((m) => m.id === mId);
                      return acc + (found ? found.price : 0);
                    }, 0);
                  const isCurrentChoice = selectedModelId === model.id;

                  return (
                    <TiltGlass
                      key={model.id}
                      className={`p-6 flex flex-col gap-5 ${model.kind === 'base' ? 'lg-leather' : ''}`}
                      style={
                        {
                          '--r': '30px',
                          ...(isCurrentChoice ? { boxShadow: 'inset 0 0 0 2px rgba(143,184,245,0.9), 0 30px 70px -28px rgba(2,62,138,0.9)' } : {})
                        } as React.CSSProperties
                      }
                    >
                      <div className="flex items-start justify-between gap-3">
                        <BagMiniatureSVG finish={fin} silhouetteId={model.silhouetteId} modules={model.modules} />
                        <span
                          className={`pop chip px-2.5 py-1 text-[12px] font-semibold text-right ${model.kind === 'base' ? 'text-[#F2C9A2]' : 'text-[#BFD6FA]'}`}
                          style={{ '--z': '24px' } as React.CSSProperties}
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
                        <button onClick={() => handleSelectStartingModel(model)} className="btn btn-primary px-4 text-[14px] shrink-0">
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
                  <div key={t} className="lg p-4 flex items-start gap-3" style={{ '--r': '22px' } as React.CSSProperties}>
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
        )}

        {/* ============================== STEP 2: 3D STUDIO ============================== */}
        {activeStage === 'configure' && (
          <main key="configure" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 stage-in">
            <div className="lg p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ '--r': '26px' } as React.CSSProperties}>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={eyebrow}>Step 2 of 4 · 3D studio</span>
                  <span className="chip px-2.5 py-0.5 text-[12px] font-semibold text-[#F2C9A2]">
                    {startMode === 'predefined' ? 'Curated edition' : 'Clean base custom'}
                  </span>
                </div>
                <h1 className="display text-[clamp(1.6rem,3vw,2.2rem)] font-semibold mt-1">
                  {currentSilhouette.name} · {currentFinish.name}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => handleStepNavigation('discover')} className="btn btn-glass px-4 text-[14px]">
                  ← Change base model
                </button>
                {selectedModules.length > 0 && (
                  <button
                    onClick={() => {
                      setSelectedModules([]);
                      setStartMode('base');
                      setCapacityToast(null);
                      markConfigModified();
                    }}
                    className="btn btn-glass px-4 text-[14px] hover:!text-[#FFB4A8]"
                  >
                    <RefreshCw className="w-4 h-4" /> Empty interior
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT: 3D viewport + liquid capacity */}
              <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-5">
                <div className="lg lg-thick overflow-hidden" style={{ '--r': '32px' } as React.CSSProperties}>
                  <div className="h-[380px] sm:h-[460px] relative">
                    <InteractiveGrab3DBag
                      finish={currentFinish}
                      silhouette={currentSilhouette}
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

                <div className="lg p-5" style={{ '--r': '26px' } as React.CSSProperties}>
                  <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
                    <div>
                      <span className={sectionLabel}>Interior volume</span>
                      <p className="text-[13px] text-[var(--ink-3)]">{currentSilhouette.volumeLiters}</p>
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
                      const mod = POCKET_MODULES.find((m) => m.id === modId);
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
                            <button key={sug.id} onClick={() => handleToggleModule(sug)} className="btn btn-glass px-3.5 text-[13px] hover:!bg-[#023e8a]">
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
                  <div className="lg lg-leather rise-in p-4 flex items-start gap-3" role="status" style={{ '--r': '22px' } as React.CSSProperties}>
                    <AlertCircle className="w-5 h-5 text-[#FFD9A8] shrink-0 mt-0.5" />
                    <div className="text-[14px] leading-relaxed flex-1">{capacityToast}</div>
                    <button onClick={() => setCapacityToast(null)} className="btn btn-glass !min-h-[34px] w-9 shrink-0" aria-label="Dismiss">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <section className="lg p-5" style={{ '--r': '26px' } as React.CSSProperties}>
                  <h2 className={`${sectionLabel} mb-3`}>1 · Structural silhouette</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SILHOUETTES.map((sil) => {
                      const isSelected = sil.id === silhouetteId;
                      return (
                        <button key={sil.id} onClick={() => handleSwitchSilhouette(sil.id)} aria-pressed={isSelected} className={`tile p-4 text-left ${isSelected ? 'on' : ''}`}>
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

                <section className="lg p-5" style={{ '--r': '26px' } as React.CSSProperties}>
                  <h2 className={`${sectionLabel} mb-3`}>2 · Full-grain leather & hydro-shell finish</h2>
                  <div className="space-y-2.5">
                    {EXTERIOR_FINISHES.map((fin) => {
                      const isSelected = fin.id === finishId;
                      return (
                        <button
                          key={fin.id}
                          onClick={() => {
                            setFinishId(fin.id);
                            markConfigModified();
                          }}
                          aria-pressed={isSelected}
                          className={`tile w-full p-3 text-left flex items-center justify-between gap-3 ${isSelected ? 'on' : ''}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="orb" style={{ '--c': fin.hex } as React.CSSProperties} />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-[15px] font-semibold">{fin.name}</span>
                                <span className="chip px-2 py-0.5 text-[11px] font-semibold text-[#BFD6FA]">{fin.badge}</span>
                              </div>
                              <span className="text-[13px] text-[var(--ink-3)] block">{fin.subtitle}</span>
                            </div>
                          </div>
                          <span className="text-[13px] font-bold text-[#F2C9A2] shrink-0 whitespace-nowrap">
                            {fin.priceDelta === 0 ? 'Included' : `+${fin.priceDelta} RON`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="lg p-5" style={{ '--r': '26px' } as React.CSSProperties}>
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
                          onClick={() => handleToggleModule(mod)}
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

                <div className="lg lg-thick p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ '--r': '26px', background: 'linear-gradient(110deg, rgba(139,74,36,0.55), rgba(2,62,138,0.6))' } as React.CSSProperties}>
                  <div>
                    <span className="text-[13px] text-[#F2C9A2] block">Configured total</span>
                    <span className="text-[28px] font-extrabold tracking-tight tabular-nums whitespace-nowrap">{formatRON(totalPriceRON)}</span>
                  </div>
                  <button onClick={handleConfirmStep2AndProceed} className="btn btn-light w-full sm:w-auto px-5 text-[14px] font-bold">
                    Confirm configuration & verify fit
                    <ArrowRight className="w-4 h-4 text-[#023e8a]" />
                  </button>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* ============================== STEP 3: SPECS & FIT ============================== */}
        {activeStage === 'evaluate' && (
          <main key="evaluate" className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 stage-in">
            <div className="mb-8 max-w-2xl">
              <span className={eyebrow}>Step 3 of 4 · Fit and protection check</span>
              <h1 className="display text-[clamp(2rem,4.2vw,3rem)] font-semibold mt-2">Verify dimensions, weather seal and returns</h1>
              <p className="text-[var(--ink-2)] mt-3 text-[16px]">Review your configured specifications and confirm all three checkpoints below to unlock checkout.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  I: Ruler,
                  tone: 'lg-leather',
                  title: 'Dimensions & device fit',
                  sub: currentSilhouette.name,
                  rows: [
                    ['Exterior dimensions', currentSilhouette.dimensions],
                    ['Configured capacity', `${currentSilhouette.volumeLiters} (${usedPercent}% filled)`],
                    ['Laptop support', selectedModules.includes('laptop-sleeve') ? '14"–16" Suspended Cradle Active' : 'Fits up to 16" (Unpadded Base)'],
                    ['Empty shell weight', currentSilhouette.weight]
                  ]
                },
                {
                  I: Umbrella,
                  tone: 'lg-cobalt',
                  title: 'Weather & liquid proofing',
                  sub: currentFinish.name,
                  rows: [
                    ['Heavy rain protection', '20-Min Continuous Downpour'],
                    ['Wet-zone isolation', selectedModules.includes('wet-vault') ? 'Hermetic TPU Vault Installed' : 'Standard Hydro-Resistant Lining'],
                    ['Delivery & returns', '24–48h Courier · 30-Day Trial'],
                    ['Atelier warranty', '2-Year Seams & Modular Rails']
                  ]
                }
              ].map((card) => (
                <TiltGlass key={card.title} tilt={4} className="p-6" style={{ '--r': '28px' } as React.CSSProperties}>
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`pop w-11 h-11 rounded-2xl grid place-items-center ${card.tone}`} style={{ '--z': '30px', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), 0 10px 20px -8px rgba(0,0,0,0.6)' } as React.CSSProperties}>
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

            <div className="lg mt-6 p-6" style={{ '--r': '28px' } as React.CSSProperties}>
              <h3 className={`${sectionLabel} mb-2`}>Required checkpoints · complete all 3 to unlock checkout</h3>
              <div className="divide-y divide-white/10">
                {[
                  {
                    id: 'chk-fit',
                    checked: checkedLaptopFit,
                    set: setCheckedLaptopFit,
                    body: (
                      <>
                        I verified that <strong>{currentSilhouette.name}</strong> ({currentSilhouette.dimensions}) fits my daily devices and items.
                      </>
                    )
                  },
                  {
                    id: 'chk-weather',
                    checked: checkedWeatherProof,
                    set: setCheckedWeatherProof,
                    body: (
                      <>
                        I reviewed my <strong>{selectedModules.length} selected interior modules</strong> and weather-sealed exterior finish ({currentFinish.name}).
                      </>
                    )
                  },
                  {
                    id: 'chk-returns',
                    checked: checkedReturnTerms,
                    set: setCheckedReturnTerms,
                    body: (
                      <>
                        I acknowledge the <strong>free 30-day home trial</strong> and 2-year modular hardware warranty.
                      </>
                    )
                  }
                ].map((row) => (
                  <label key={row.id} htmlFor={row.id} className="flex items-center justify-between gap-4 py-3.5 cursor-pointer text-[15px] text-[var(--ink-2)]">
                    <span>{row.body}</span>
                    <span className="switch">
                      <input id={row.id} type="checkbox" checked={row.checked} onChange={(e) => row.set(e.target.checked)} />
                      <span className="track" />
                      <span className="knob" />
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button onClick={() => handleStepNavigation('configure')} className="btn btn-glass px-5 text-[14px]">
                ← Back to 3D studio
              </button>
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-right">
                  <span className="text-[12px] text-[var(--ink-3)] block">Total payable</span>
                  <span className="text-[26px] font-extrabold tracking-tight tabular-nums whitespace-nowrap">{formatRON(totalPriceRON)}</span>
                </div>
                <button onClick={() => handleStepNavigation('checkout')} disabled={!step3SpecsVerified} className="btn btn-primary px-6 text-[14px]">
                  {!step3SpecsVerified && <Lock className="w-4 h-4" />}
                  Proceed to checkout
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </main>
        )}

        {/* ============================== STEP 4: CHECKOUT ============================== */}
        {activeStage === 'checkout' && (
          <main key={orderSubmitted ? 'done' : 'checkout'} className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 stage-in">
            {orderSubmitted ? (
              <TiltGlass tilt={4} className="lg-thick max-w-xl mx-auto p-8 sm:p-10 text-center" style={{ '--r': '34px' } as React.CSSProperties}>
                <div
                  className="pop w-20 h-20 rounded-full grid place-items-center mx-auto mb-6"
                  style={{
                    '--z': '50px',
                    background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.55), rgba(255,255,255,0) 35%), linear-gradient(135deg, #1D63B8, #023e8a)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 18px 40px -12px rgba(2,62,138,0.9)'
                  } as React.CSSProperties}
                >
                  <PackageCheck className="w-9 h-9 text-white" />
                </div>
                <span className={eyebrow}>Order confirmed</span>
                <h1 className="display text-[clamp(1.9rem,4vw,2.6rem)] font-semibold mt-2">Thank you, {orderSubmitted.customer}.</h1>
                <p className="text-[16px] text-[var(--ink-2)] mt-2">Your bespoke STRATA modular bag is queued for hand-assembly at our Bucharest atelier.</p>

                <div className="well mt-6 p-5 text-left space-y-2.5 text-[14px]">
                  {[
                    ['Order reference', <span className="font-mono font-bold text-[#8FB8F5]">{orderSubmitted.orderNumber}</span>],
                    ['Bag silhouette', `${currentSilhouette.name} (${currentFinish.name})`],
                    ['Modular interior', `${selectedModules.length} modular pockets`],
                    ['Delivery destination', `${orderSubmitted.city}, Romania (24–48h)`]
                  ].map(([k, v]) => (
                    <div key={k as string} className="flex justify-between gap-4">
                      <span className="text-[var(--ink-3)]">{k}</span>
                      <span className="font-semibold text-right">{v}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2.5 border-t border-white/10 text-[16px]">
                    <span className="font-semibold">Total paid</span>
                    <span className="font-extrabold text-[#F2C9A2] tabular-nums">{formatRON(orderSubmitted.totalRON)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setOrderSubmitted(null);
                    setStep1ModelChosen(false);
                    setStep2ConfigLocked(false);
                    setStep3SpecsVerified(false);
                    setSelectedModelId(null);
                    handleStepNavigation('discover');
                  }}
                  className="btn btn-primary mt-8 px-7 text-[15px]"
                >
                  Configure another bag
                </button>
              </TiltGlass>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={handlePlaceOrder} className="lg lg-thick lg:col-span-7 p-6 sm:p-8 space-y-5" style={{ '--r': '30px' } as React.CSSProperties}>
                  <div>
                    <span className={eyebrow}>Step 4 of 4 · Express order</span>
                    <h1 className="display text-[clamp(1.7rem,3vw,2.2rem)] font-semibold mt-1">Delivery & payment details</h1>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="f-name" className="block text-[13px] font-semibold text-[var(--ink-2)] mb-1.5">Full name</label>
                      <input id="f-name" type="text" required autoComplete="name" placeholder="e.g., Clara Marin" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="field" />
                    </div>
                    <div>
                      <label htmlFor="f-email" className="block text-[13px] font-semibold text-[var(--ink-2)] mb-1.5">Email address</label>
                      <input id="f-email" type="email" required autoComplete="email" placeholder="clara@example.ro" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="field" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="f-city" className="block text-[13px] font-semibold text-[var(--ink-2)] mb-1.5">City (Romania)</label>
                      <select id="f-city" value={deliveryCity} onChange={(e) => setDeliveryCity(e.target.value)} className="field">
                        <option value="Bucharest">Bucharest (24–48h Express)</option>
                        <option value="Cluj-Napoca">Cluj-Napoca (48h Courier)</option>
                        <option value="Timisoara">Timișoara (48h Courier)</option>
                        <option value="Iasi">Iași (48h Courier)</option>
                        <option value="Brasov">Brașov (48h Courier)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="f-addr" className="block text-[13px] font-semibold text-[var(--ink-2)] mb-1.5">Street address</label>
                      <input id="f-addr" type="text" required autoComplete="street-address" placeholder="Str. Aviatorilor nr. 14" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} className="field" />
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

                <aside className="lg lg:col-span-5 p-6 space-y-4 lg:sticky lg:top-24" style={{ '--r': '30px' } as React.CSSProperties}>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h2 className={sectionLabel}>Configuration summary</h2>
                    <button onClick={() => handleStepNavigation('configure')} className="btn btn-glass !min-h-[36px] px-3 text-[13px] text-[#BFD6FA]">
                      Edit in 3D
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <BagMiniatureSVG finish={currentFinish} silhouetteId={silhouetteId} modules={selectedModules} />
                    <div className="flex-1 flex justify-between gap-3">
                      <div>
                        <span className="font-semibold block">{currentSilhouette.name}</span>
                        <span className="text-[13px] text-[var(--ink-3)]">{currentFinish.name}</span>
                      </div>
                      <span className="font-bold text-[#F2C9A2] tabular-nums whitespace-nowrap">{formatRON(currentSilhouette.basePrice + currentFinish.priceDelta)}</span>
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-3 space-y-2">
                    <span className="text-[12px] text-[var(--ink-3)] block">Interior modular layers ({selectedModules.length})</span>
                    {selectedModules.length === 0 ? (
                      <p className="text-[14px] text-[var(--ink-3)] italic">Clean unconfigured interior</p>
                    ) : (
                      selectedModules.map((modId) => {
                        const mod = POCKET_MODULES.find((m) => m.id === modId);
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
