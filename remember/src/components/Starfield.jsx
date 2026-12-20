// Full-screen living sky behind the whole app: twinkling stars with parallax drift,
// a few golden energy particles rising in soft curves, and a faint rotating Flower of Life.
// Canvas 2D, DPR capped at 2, ~30fps (the motion is slow), paused when the tab is hidden.
import { useEffect, useRef } from 'react';
import { useReducedMotion } from './Sphere.jsx';
import './visuals.css';

const rand = (a, b) => a + Math.random() * (b - a);

function makeFlower(size) {
  // Pre-render the sacred geometry once to an offscreen canvas, then just rotate it each frame.
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const cx = size / 2, r = size / 9;
  g.strokeStyle = 'rgba(232,199,122,1)';
  g.lineWidth = Math.max(1, size / 900);
  const circle = (x, y, rr) => { g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.stroke(); };
  // Flower of Life: hex lattice of circles within radius 2r
  const pts = [[0, 0]];
  for (let ring = 1; ring <= 2; ring++) {
    for (let k = 0; k < 6; k++) {
      const a0 = (k * Math.PI) / 3, a1 = ((k + 1) * Math.PI) / 3;
      for (let s = 0; s < ring; s++) {
        const x = ring * r * Math.cos(a0) + s * r * (Math.cos(a1) - Math.cos(a0));
        const y = ring * r * Math.sin(a0) + s * r * (Math.sin(a1) - Math.sin(a0));
        pts.push([x, y]);
      }
    }
  }
  pts.forEach(([x, y]) => circle(cx + x, cx + y, r));
  circle(cx, cx, r * 3);
  g.globalAlpha = 0.6; circle(cx, cx, r * 3.15);
  // Outer hexagram
  g.globalAlpha = 0.5;
  for (let t = 0; t < 2; t++) {
    g.beginPath();
    for (let k = 0; k <= 3; k++) {
      const a = (k * 2 * Math.PI) / 3 + t * Math.PI / 3 - Math.PI / 2;
      const x = cx + r * 3 * Math.cos(a), y = cx + r * 3 * Math.sin(a);
      k ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  }
  return c;
}

export default function Starfield() {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, stars = [], motes = [], flower = null, raf = 0, last = 0, t0 = performance.now();

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(260, (W * H) / 3600));
      stars = Array.from({ length: n }, () => {
        const layer = Math.random() < 0.6 ? 0 : Math.random() < 0.75 ? 1 : 2;
        return {
          x: Math.random() * W, y: Math.random() * H, layer,
          r: [0.5, 0.85, 1.3][layer] * rand(0.7, 1.2),
          a: rand(0.25, 0.9), tw: rand(0.3, 1.2), ph: rand(0, Math.PI * 2),
          warm: Math.random() < 0.18,
        };
      });
      motes = Array.from({ length: Math.max(6, Math.round(W / 45)) }, () => newMote(true));
      flower = makeFlower(Math.round(Math.min(900, Math.max(W, H) * 0.9) * dpr));
      draw(performance.now(), true);
    }
    function newMote(anywhere = false) {
      return { x: rand(0, W), y: anywhere ? rand(0, H) : H + rand(10, 80), v: rand(6, 16), amp: rand(12, 40), f: rand(0.1, 0.3), ph: rand(0, 6.28), r: rand(0.8, 2), life: rand(0.4, 1) };
    }

    function draw(now, still = false) {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      // Sacred geometry — very faint, slow rotation
      if (flower) {
        const s = flower.width / dpr;
        ctx.save();
        ctx.globalAlpha = 0.045;
        ctx.translate(W / 2, H * 0.36);
        ctx.rotate(still ? 0 : t * 0.006);
        ctx.drawImage(flower, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
      // Stars with parallax drift
      const drift = [1.2, 2.6, 4.5];
      for (const st of stars) {
        let y = st.y, x = st.x;
        if (!still) {
          y = (st.y - t * drift[st.layer] + H * 10) % H;
          x = st.x + Math.sin(t * 0.03 + st.ph) * (st.layer + 1) * 2;
        }
        const tw = still ? 1 : 0.65 + 0.35 * Math.sin(t * st.tw + st.ph);
        ctx.globalAlpha = st.a * tw;
        ctx.fillStyle = st.warm ? '#f6dfa4' : '#f4f1ff';
        ctx.beginPath(); ctx.arc(x, y, st.r, 0, Math.PI * 2); ctx.fill();
        if (st.layer === 2 && tw > 0.9) {
          ctx.globalAlpha = st.a * 0.15;
          ctx.beginPath(); ctx.arc(x, y, st.r * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Golden energy motes rising in gentle curves
      ctx.globalCompositeOperation = 'lighter';
      for (const m of motes) {
        const x = m.x + Math.sin(t * m.f + m.ph) * m.amp;
        const fade = Math.min(1, Math.max(0, m.y / H)) * Math.min(1, (H - m.y + 80) / 160);
        const a = 0.55 * m.life * fade;
        const g = ctx.createRadialGradient(x, m.y, 0, x, m.y, m.r * 6);
        g.addColorStop(0, `rgba(246,223,164,${a})`);
        g.addColorStop(1, 'rgba(232,199,122,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, m.y, m.r * 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = (now - last) / 1000;
      if (dt < 1 / 32) return; // ~30fps is plenty for slow drift and saves battery
      last = now;
      const step = Math.min(dt, 0.1);
      for (const m of motes) {
        m.y -= m.v * step;
        if (m.y < -20) Object.assign(m, newMote());
      }
      draw(now);
    }
    function start() { if (!raf && !reduced && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    const onVis = () => (document.hidden ? stop() : start());

    resize();
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(resize, 150); };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    start();
    return () => { stop(); clearTimeout(rt); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); };
  }, [reduced]);

  return <canvas ref={ref} className="vx-starfield" aria-hidden="true" />;
}

/** Sacred-geometry mandala (SVG). Two layers rotate slowly in opposite directions (static with reduced motion). */
export function Mandala({ size = 420, opacity = 0.5, className = '' }) {
  const c = 100, r = 18;
  const petals = [];
  for (let ring = 0; ring <= 2; ring++) {
    if (ring === 0) { petals.push([0, 0]); continue; }
    for (let k = 0; k < 6; k++) {
      const a0 = (k * Math.PI) / 3, a1 = ((k + 1) * Math.PI) / 3;
      for (let s = 0; s < ring; s++) petals.push([ring * r * Math.cos(a0) + s * r * (Math.cos(a1) - Math.cos(a0)), ring * r * Math.sin(a0) + s * r * (Math.sin(a1) - Math.sin(a0))]);
    }
  }
  const star = (n, rr, rot = 0) => Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n + rot; return `${c + rr * Math.cos(a)},${c + rr * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg className={`vx-mandala ${className}`} viewBox="0 0 200 200" width={size} height={size} style={{ opacity }} aria-hidden="true">
      <defs>
        <radialGradient id="vxMandGlow"><stop offset="0" stopColor="#f6dfa4" stopOpacity="0.35" /><stop offset="1" stopColor="#f6dfa4" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx={c} cy={c} r="90" fill="url(#vxMandGlow)" />
      <g className="vx-spin" fill="none" stroke="#e8c77a" strokeWidth="0.35" strokeOpacity="0.7">
        {petals.map(([x, y], i) => <circle key={i} cx={c + x} cy={c + y} r={r} />)}
        <circle cx={c} cy={c} r={r * 3} strokeWidth="0.6" />
        <polygon points={star(6, r * 3, -Math.PI / 2)} />
      </g>
      <g className="vx-spin-rev" fill="none" stroke="#f6dfa4" strokeWidth="0.3" strokeOpacity="0.55">
        <circle cx={c} cy={c} r="74" />
        <circle cx={c} cy={c} r="80" strokeDasharray="1 3" />
        <polygon points={star(12, 74)} />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i * Math.PI) / 12; return <line key={i} x1={c + 80 * Math.cos(a)} y1={c + 80 * Math.sin(a)} x2={c + 92 * Math.cos(a)} y2={c + 92 * Math.sin(a)} />;
        })}
        <circle cx={c} cy={c} r="92" />
      </g>
    </svg>
  );
}
