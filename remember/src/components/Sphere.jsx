// The orb of awareness: layered radial light, slow breathing, inner swirls and halo rings.
// Touch it: ripples flow out from the finger, the light brightens and leans toward you.
// Also exports small animation helpers shared by the visual screens.
import { useEffect, useRef, useState } from 'react';
import { useStore, prefersReducedMotion } from '../store.js';
import { buzz } from '../lib/haptics.js';
import './visuals.css';

/** Re-renders when the reduced-motion preference (app setting or OS) changes. */
export function useReducedMotion() {
  const override = useStore((s) => s.settings.reducedMotion);
  const [, force] = useState(0);
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => force((n) => n + 1);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  void override;
  return prefersReducedMotion();
}

/** requestAnimationFrame loop that pauses while the document is hidden. cb(tSeconds, dtSeconds). */
export function useLoop(cb, active = true) {
  const ref = useRef(cb); ref.current = cb;
  useEffect(() => {
    if (!active) return;
    let raf = 0, last = 0, t = 0;
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now; t += dt;
      ref.current(t, dt);
    };
    const start = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', vis);
    start();
    return () => { stop(); document.removeEventListener('visibilitychange', vis); };
  }, [active]);
}

/** Size a canvas for crisp drawing with DPR capped at 2. Returns the 2D context. */
export function fitCanvas(canvas, w, h) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export const PALETTES = {
  gold: { core: [255, 250, 235], mid: [246, 223, 164], edge: [232, 199, 122], deep: [184, 145, 63] },
  rose: { core: [255, 242, 238], mid: [246, 196, 186], edge: [233, 163, 160], deep: [176, 98, 104] },
  teal: { core: [240, 255, 252], mid: [182, 232, 228], edge: [143, 211, 208], deep: [62, 128, 140] },
  violet: { core: [246, 242, 255], mid: [214, 204, 250], edge: [182, 166, 242], deep: [104, 88, 170] },
  white: { core: [255, 255, 255], mid: [236, 236, 248], edge: [200, 206, 236], deep: [110, 120, 170] },
};
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a))})`;

/** Draw one frame of the orb. Shared by Sphere and the meditation visuals. */
export function drawOrb(ctx, { cx, cy, R, t = 0, pal = PALETTES.gold, intensity = 1, bright = 1, lx = 0, ly = 0, breathe = true }) {
  const b = breathe ? 1 + 0.035 * Math.sin((t * Math.PI * 2) / 9) : 1;
  const r = R * b;
  const glow = intensity * bright;
  // Outer halo
  let g = ctx.createRadialGradient(cx + lx * 0.4, cy + ly * 0.4, r * 0.4, cx + lx * 0.4, cy + ly * 0.4, r * 1.9);
  g.addColorStop(0, rgba(pal.mid, 0.35 * glow));
  g.addColorStop(0.45, rgba(pal.edge, 0.12 * glow));
  g.addColorStop(1, rgba(pal.edge, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2); ctx.fill();

  // Halo rings — partial arcs slowly turning
  ctx.save();
  ctx.lineCap = 'round';
  [[1.22, 0.07, 1], [1.42, -0.045, 0.6], [1.66, 0.03, 0.35]].forEach(([k, sp, a], i) => {
    const rr = r * k * (1 + 0.012 * Math.sin(t * 0.7 + i));
    ctx.strokeStyle = rgba(pal.mid, 0.22 * a * glow);
    ctx.lineWidth = 1;
    for (let s = 0; s < 3; s++) {
      const a0 = t * sp + (s * Math.PI * 2) / 3 + i;
      ctx.beginPath(); ctx.arc(cx + lx * 0.2, cy + ly * 0.2, rr, a0, a0 + Math.PI * 0.42); ctx.stroke();
    }
  });
  ctx.restore();

  // Body
  const ox = cx + lx, oy = cy + ly;
  g = ctx.createRadialGradient(ox - r * 0.25, oy - r * 0.3, r * 0.05, ox, oy, r);
  g.addColorStop(0, rgba(pal.core, 0.98));
  g.addColorStop(0.35, rgba(pal.mid, 0.9 * Math.min(1, 0.8 + 0.2 * bright)));
  g.addColorStop(0.75, rgba(pal.edge, 0.55));
  g.addColorStop(1, rgba(pal.deep, 0.08));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();

  // Inner light swirls
  ctx.save();
  ctx.beginPath(); ctx.arc(ox, oy, r * 0.98, 0, Math.PI * 2); ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const a = t * (0.12 + i * 0.035) * (i % 2 ? -1 : 1) + i * 1.3;
    ctx.save();
    ctx.translate(ox, oy); ctx.rotate(a);
    ctx.strokeStyle = rgba(pal.core, (0.05 + 0.03 * Math.sin(t * 0.7 + i)) * glow);
    ctx.lineWidth = r * (0.16 - i * 0.015);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * (0.42 + i * 0.07), r * (0.22 + 0.05 * i), 0, 0, Math.PI * 0.8);
    ctx.stroke();
    ctx.restore();
  }
  // Soft core bloom
  g = ctx.createRadialGradient(ox, oy, 0, ox, oy, r * 0.6);
  g.addColorStop(0, rgba(pal.core, 0.35 * glow));
  g.addColorStop(1, rgba(pal.core, 0));
  ctx.fillStyle = g; ctx.fillRect(ox - r, oy - r, r * 2, r * 2);
  ctx.restore();

  // Rim light
  ctx.strokeStyle = rgba(pal.core, 0.25 * glow);
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.stroke();
  return r;
}

export default function Sphere({ size = 220, interactive = true, intensity = 1, hue = 'gold', onTap, label = 'Sphere of awareness' }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const ctxRef = useRef(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const st = useRef({ lx: 0, ly: 0, tlx: 0, tly: 0, bright: 1, tb: 1, ripples: [], down: false, t: 0 });
  const props = useRef({ intensity, hue }); props.current = { intensity, hue };

  // Canvas is larger than the orb so the halo can bloom freely.
  const S = size;
  useEffect(() => { ctxRef.current = fitCanvas(canvas.current, S, S); draw(st.current.t); }, [S]); // eslint-disable-line

  useEffect(() => {
    if (!('IntersectionObserver' in window) || !wrap.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  function draw(t) {
    const ctx = ctxRef.current; if (!ctx) return;
    const s = st.current;
    const pal = PALETTES[props.current.hue] || PALETTES.gold;
    ctx.clearRect(0, 0, S, S);
    const cx = S / 2, cy = S / 2, R = S * 0.27;
    drawOrb(ctx, { cx, cy, R, t, pal, intensity: props.current.intensity, bright: s.bright, lx: s.lx, ly: s.ly, breathe: !reduced });
    // Ripples from the touch point
    for (const rp of s.ripples) {
      const age = t - rp.t0;
      const k = age / 1.8;
      if (k > 1) continue;
      ctx.strokeStyle = rgba(pal.mid, 0.5 * (1 - k));
      ctx.lineWidth = 1.5 * (1 - k) + 0.3;
      for (let j = 0; j < 2; j++) {
        const rr = (k - j * 0.12) * S * 0.45;
        if (rr <= 0) continue;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rr, 0, Math.PI * 2); ctx.stroke();
      }
    }
    s.ripples = s.ripples.filter((rp) => t - rp.t0 < 1.8);
  }

  useLoop((t, dt) => {
    const s = st.current; s.t = t;
    const k = 1 - Math.pow(0.02, dt); // smooth exponential follow
    s.lx += (s.tlx - s.lx) * k; s.ly += (s.tly - s.ly) * k;
    s.bright += (s.tb - s.bright) * k * 0.8;
    draw(t);
  }, !reduced && visible);

  // Static frame for reduced motion (and redraw when props change)
  useEffect(() => { if (reduced) draw(0); }); // eslint-disable-line

  function point(e) {
    const r = canvas.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * S, y: ((e.clientY - r.top) / r.height) * S };
  }
  function lean(p) {
    const s = st.current, dx = p.x - S / 2, dy = p.y - S / 2, d = Math.hypot(dx, dy) || 1;
    const m = Math.min(S * 0.05, d * 0.15);
    s.tlx = (dx / d) * m; s.tly = (dy / d) * m;
  }
  const handlers = interactive ? {
    onPointerDown: (e) => {
      const s = st.current, p = point(e);
      s.down = true; s.tb = 1.45; lean(p);
      if (!reduced) s.ripples.push({ ...p, t0: s.t });
      else { s.bright = 1.35; draw(0); }
      buzz(8);
    },
    onPointerMove: (e) => { if (st.current.down) lean(point(e)); },
    onPointerUp: () => {
      const s = st.current;
      if (s.down) onTap?.();
      s.down = false; s.tb = 1; s.tlx = 0; s.tly = 0;
      if (reduced) { s.bright = 1; s.lx = s.ly = 0; setTimeout(() => draw(0), 300); }
    },
    onPointerLeave: () => { const s = st.current; s.down = false; s.tb = 1; s.tlx = 0; s.tly = 0; },
    onPointerCancel: () => { const s = st.current; s.down = false; s.tb = 1; s.tlx = 0; s.tly = 0; },
  } : {};

  const tappable = interactive && onTap;
  return (
    <div ref={wrap} className={`vx-sphere ${tappable ? 'vx-tap' : ''}`} style={{ width: S, maxWidth: '100%', aspectRatio: '1 / 1' }}
      role={tappable ? 'button' : 'img'} aria-label={label} tabIndex={tappable ? 0 : undefined}
      onKeyDown={tappable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } } : undefined}
      {...handlers}>
      <canvas ref={canvas} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
