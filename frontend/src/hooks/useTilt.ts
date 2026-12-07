import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';

// --- POINTER-TRACKED 3D TILT (writes CSS variables directly; no React re-render per frame) ---
export const useTilt = <T extends HTMLElement = HTMLDivElement>(maxDeg = 7) => {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || prefersReducedMotion()) return;
    let frame = 0;
    let last: { x: number; y: number } | null = null;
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
    const onMove = (e: PointerEvent) => {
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
