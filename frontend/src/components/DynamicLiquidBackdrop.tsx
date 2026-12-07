import { useEffect, useRef } from 'react';
import { GRAIN_URI, prefersReducedMotion } from '../lib/motion';

interface Streak {
  x: number;
  y: number;
  z: number;
  len: number;
  speed: number;
  floor: number;
}

interface Bead {
  x: number;
  y: number;
  r: number;
  vy: number;
  hold: number;
  trail: { x: number; y: number }[];
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  a: number;
}

// --- DYNAMIC BACKDROP: LIQUID SPILLS, RAIN ON GLASS & CORPORATE PERSPECTIVE MOTION ---
// One canvas (rain streaks at 3 depths, sliding glass beads, ripples on a leather/cobalt pool,
// a receding corporate grid and orbiting data rings) plus transform-only gradient blobs.
export const DynamicLiquidBackdrop = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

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
    let streaks: Streak[] = [];
    let beads: Bead[] = [];
    let ripples: Ripple[] = [];

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const makeStreak = (initial: boolean): Streak => {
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
    const makeBead = (initial: boolean): Bead => ({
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

    const poolTop = (x: number, t: number) =>
      h * 0.86 + Math.sin(x * 0.006 + t * 0.0009) * 9 + Math.sin(x * 0.013 - t * 0.0013) * 5;

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const px = (mouse.x - 0.5) * 2;
      const py = (mouse.y - 0.5) * 2;

      // 1. Corporate perspective grid: a floor receding to a horizon, gently moving forward
      const horizon = h * 0.6 + py * 10;
      const vx = w * 0.5 + px * 40;
      ctx.lineWidth = 1;
      for (let i = -14; i <= 14; i++) {
        const bx = w * 0.5 + i * (w / 9);
        ctx.strokeStyle = `rgba(77, 139, 232, ${0.1 - Math.abs(i) * 0.004})`;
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

    const step = (t: number) => {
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

    const onPointer = (e: PointerEvent) => {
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
    <div ref={rootRef} aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* Espresso leather ground */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(120% 80% at 50% -10%, #3A1D0D 0%, #1E1008 45%, #120A05 100%)' }}
      />
      {/* Liquid spill blobs at three depths, parallax by pointer */}
      <div className="absolute inset-0" style={{ transform: 'translate3d(calc(var(--bx, 0) * -26px), calc(var(--by, 0) * -18px), 0)' }}>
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
      <div className="absolute inset-0" style={{ transform: 'translate3d(calc(var(--bx, 0) * 34px), calc(var(--by, 0) * 22px), 0)' }}>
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
