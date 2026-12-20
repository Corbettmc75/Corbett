// Interactive Consciousness Simulator — an illustrative metaphor of how our relationship to a thought
// changes its hold on us. Canvas 2D. Not a measurement of anything.
import { useEffect, useRef, useState } from 'react';
import { addCompletion } from '../store.js';
import { Screen, Button, Card, Eyebrow, Field } from '../components/ui.jsx';
import { useLoop, useReducedMotion, fitCanvas } from '../components/Sphere.jsx';
import { buzz } from '../lib/haptics.js';
import { chime } from '../lib/sound.js';
import { SIM_ART } from '../lib/art.js';
import '../components/visuals.css';
import './Simulator.css';

const W0 = { wN: 0, wA: 0, wR: 0, wO: 0, wL: 0 }; // painted thought-form weights (crossfaded)
const NEUTRAL = { size: 62, dark: 0.35, field: 1, jitter: 0, spikes: 0, warmth: 0, alpha: 1, dy: 0, glow: 0, ...W0, wN: 1 };
const TARGETS = {
  attach: { ...W0, wA: 1, size: 125, dark: 0.9, field: 0.42, jitter: 0, spikes: 0, warmth: 0, alpha: 1, dy: 0, glow: 0 },
  resist: { ...W0, wR: 1, size: 84, dark: 0.62, field: 0.72, jitter: 1, spikes: 1, warmth: 0, alpha: 1, dy: 0, glow: 0 },
  observe: { ...W0, wO: 1, size: 36, dark: 0.22, field: 1.35, jitter: 0, spikes: 0, warmth: 0.1, alpha: 0.85, dy: 0, glow: 0.1 },
  love: { ...W0, wL: 1, size: 52, dark: 0, field: 1.25, jitter: 0, spikes: 0, warmth: 1, alpha: 1, dy: 0, glow: 1 },
  integrate: { ...W0, wL: 1, size: 8, dark: 0, field: 1.45, jitter: 0, spikes: 0, warmth: 1, alpha: 0, dy: 0, glow: 1.4 },
  drift: { ...W0, wL: 1, size: 30, dark: 0, field: 1.3, jitter: 0, spikes: 0, warmth: 1, alpha: 0, dy: -190, glow: 0.6 },
};

const LESSONS = {
  attach: {
    title: 'Attach: the thought becomes the world',
    body: 'When we believe a thought completely, we stop seeing it as a thought. It seems to be reality itself, and we start living inside its story. Notice how the field of awareness appears to shrink: there is less room for anything else to be true.',
    psy: 'Cognitive fusion',
    psyBody: 'Psychologists call this fusion: treating a thought as a literal fact and letting it steer behavior. Fused thoughts tend to narrow attention and fuel rumination, the repetitive loop of going over the same worry.',
  },
  resist: {
    title: 'Resist: what we fight, we feed',
    body: 'Fighting a thought gives it our energy and attention. It becomes agitated and louder, and we become tense. Resistance is still a relationship with the thought, and a very busy one. It is an understandable reflex, not a failure.',
    psy: 'Ironic rebound',
    psyBody: 'Research on thought suppression shows a "rebound effect": deliberately trying not to think something often makes it return more often. Struggling with an emotion also tends to amplify the physical stress response.',
  },
  observe: {
    title: 'Observe: you are the space around it',
    body: 'When you simply notice, "a thought is here," something shifts. You remember that you are the awareness in which the thought appears. The thought may stay, but it no longer fills the whole sky.',
    psy: 'Cognitive defusion & metacognitive awareness',
    psyBody: 'Stepping back to observe a thought (for example, "I notice I\'m having the thought that…") is called defusion. Studies in mindfulness-based therapies link it to lower believability and less distress, even when the thought itself still appears.',
  },
  love: {
    title: 'Love: withdraw your belief, not your love',
    body: 'Love neither believes the story nor fights it. It meets the fear underneath with warmth, the way you would hold a frightened child. Softened by love, the thought loses its edges. It may integrate quietly into the field, or drift on, and either is fine.',
    psy: 'Self-compassion',
    psyBody: 'Self-compassion (kindness toward one\'s own suffering, a sense of common humanity and mindful awareness) is associated with greater emotional resilience and less rumination and self-criticism, without lowering motivation or accountability.',
  },
};

const ICON = {
  attach: <path d="M8 12a4 4 0 014-4h2a4 4 0 010 8h-1M16 12a4 4 0 01-4 4h-2a4 4 0 010-8h1" />,
  resist: <path d="M5 5l14 14M19 5L5 19" />,
  observe: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  love: <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />,
};

const mix = (a, b, k) => a + (b - a) * k;
const mixC = (a, b, k) => a.map((v, i) => Math.round(mix(v, b[i], k)));

function wrapLines(ctx, text, maxW) {
  const words = text.split(/\s+/); const lines = []; let cur = '';
  for (const w of words) {
    const tryL = cur ? cur + ' ' + w : w;
    if (ctx.measureText(tryL).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tryL;
  }
  if (cur) lines.push(cur);
  if (lines.length > 4) { lines.length = 4; lines[3] = lines[3].replace(/\W*$/, '') + '…'; }
  return lines;
}

export default function Simulator() {
  const reduced = useReducedMotion();
  const [thought, setThought] = useState('');
  const [active, setActive] = useState(''); // the thought currently in the field
  const [choice, setChoice] = useState(null);
  const [tried, setTried] = useState([]);
  const [credited, setCredited] = useState(false);
  const stage = useRef(null);
  const canvas = useRef(null);
  const sim = useRef({ cur: { ...NEUTRAL }, target: { ...NEUTRAL }, W: 340, H: 340, ctx: null, t: 0, holdT: 0, art: null });
  useEffect(() => {
    // Painted thought-forms (Gemini art). Until every image decodes, the procedural form is drawn instead.
    const art = {}; let left = Object.keys(SIM_ART).length; let live = true;
    for (const [k, src] of Object.entries(SIM_ART)) {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { art[k] = im; if (--left === 0 && live) sim.current.art = art; };
      im.onerror = () => { left = -1; };
      im.src = src;
    }
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!active) return;
    const el = stage.current; if (!el) return;
    const fit = () => { const r = el.getBoundingClientRect(); sim.current.W = r.width; sim.current.H = r.height; sim.current.ctx = fitCanvas(canvas.current, r.width, r.height); draw(sim.current.t); };
    fit();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [active]); // eslint-disable-line

  function draw(t) {
    const s = sim.current; const ctx = s.ctx; if (!ctx) return;
    const { W, H } = s; const c = s.cur;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    // Field of awareness
    const fr = Math.min(W, H) * 0.48 * c.field;
    let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, fr));
    g.addColorStop(0, `rgba(${mixC([170, 190, 255], [255, 236, 190], c.warmth * 0.6).join(',')},${0.22 + 0.1 * c.glow})`);
    g.addColorStop(0.6, 'rgba(120,140,230,0.08)');
    g.addColorStop(1, 'rgba(120,140,230,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = `rgba(246,223,164,${0.14 + 0.1 * c.glow})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, fr * 0.92, 0, Math.PI * 2); ctx.stroke();
    // Darkness creeping in when attached
    if (c.dark > 0.5) {
      const v = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.2, cx, cy, Math.max(W, H) * 0.75);
      v.addColorStop(0, 'rgba(2,3,12,0)'); v.addColorStop(1, `rgba(2,3,12,${(c.dark - 0.5) * 1.3})`);
      ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    }
    if (c.alpha <= 0.01 && c.glow < 0.05) return;
    // Thought form
    const still = reduced;
    const driftX = still ? 0 : Math.sin(t * 0.35) * 6 * (1 - c.jitter);
    const driftY = still ? 0 : Math.cos(t * 0.28) * 4;
    const jx = still ? 0 : (Math.random() - 0.5) * 6 * c.jitter, jy = still ? 0 : (Math.random() - 0.5) * 6 * c.jitter;
    const x = cx + driftX + jx, y = cy + driftY + jy + c.dy;
    const r = c.size;
    // Love glow
    if (c.glow > 0.02) {
      g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.6 + 20);
      g.addColorStop(0, `rgba(255,240,200,${0.55 * Math.min(1, c.glow)})`);
      g.addColorStop(0.5, `rgba(246,223,164,${0.22 * Math.min(1, c.glow)})`);
      g.addColorStop(1, 'rgba(232,199,122,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6 + 20, 0, Math.PI * 2); ctx.fill();
    }
    if (c.alpha > 0.01 && s.art) {
      const A = s.art;
      // Corona ring behind the loving form
      if (c.glow > 0.05) {
        const cr = r * 3.1 + 24;
        ctx.save(); ctx.translate(x, y); ctx.rotate(still ? 0 : t * 0.06);
        ctx.globalAlpha = Math.min(1, c.glow) * 0.75;
        ctx.drawImage(A.corona, -cr, -cr, cr * 2, cr * 2); ctx.restore();
      }
      const flick = c.jitter > 0.1 && !still ? 0.88 + 0.12 * Math.random() : 1;
      const breathe = still ? 1 : 1 + 0.025 * Math.sin(t * 0.9);
      const layers = [['neutral', c.wN, 0.05], ['attach', c.wA, -0.03], ['resist', c.wR, 0.5], ['observe', c.wO, 0.04], ['love', c.wL, 0.08]];
      for (const [k, w, spin] of layers) {
        if (w < 0.01) continue;
        const d = r * 1.32 * breathe * (k === 'attach' ? 1.08 : 1);
        ctx.save(); ctx.translate(x, y); ctx.rotate(still ? 0 : t * spin);
        ctx.globalAlpha = Math.min(1, w * c.alpha * flick);
        ctx.drawImage(A[k], -d, -d, d * 2, d * 2); ctx.restore();
      }
      ctx.globalAlpha = 1;
      // Text
      const fs = Math.max(11, Math.min(20, r * 0.26));
      ctx.font = `${fs}px 'Iowan Old Style', Palatino, Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lines = wrapLines(ctx, active, r * 1.45);
      const lightBg = c.wL + c.wO * 0.9 > 0.5;
      const ta = 0.95 * c.alpha * Math.min(1, r / 30);
      ctx.fillStyle = lightBg ? `rgba(40,30,20,${ta})` : `rgba(255,255,255,${ta})`;
      ctx.shadowColor = lightBg ? 'rgba(255,245,220,0.8)' : 'rgba(5,8,25,0.95)'; ctx.shadowBlur = 8;
      lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * fs * 1.2));
      ctx.shadowBlur = 0;
    } else if (c.alpha > 0.01) {
      const N = 64;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        let k = 1 + (still ? 0.04 * Math.sin(3 * a) : 0.05 * Math.sin(3 * a + t * 0.6) + 0.035 * Math.sin(5 * a - t * 0.9));
        if (c.spikes > 0.01) k += c.spikes * (0.22 * Math.pow(Math.abs(Math.sin(7 * a + (still ? 0 : t * 5))), 6) + (still ? 0 : 0.05 * Math.sin(17 * a + t * 13)));
        const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.86;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      const flick = c.jitter > 0.1 && !still ? 0.85 + 0.15 * Math.random() : 1;
      const base = mixC(mixC([120, 128, 170], [44, 30, 58], c.dark), [250, 222, 170], c.warmth);
      const hi = mixC(mixC([190, 196, 230], [90, 60, 90], c.dark), [255, 246, 222], c.warmth);
      g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.2);
      g.addColorStop(0, `rgba(${hi.join(',')},${0.92 * c.alpha * flick})`);
      g.addColorStop(1, `rgba(${base.join(',')},${0.85 * c.alpha * flick})`);
      ctx.fillStyle = g;
      ctx.shadowColor = c.warmth > 0.3 ? `rgba(255,230,170,${0.8 * c.alpha})` : c.jitter > 0.3 ? 'rgba(255,120,100,0.45)' : 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = c.warmth > 0.3 ? 28 : 18;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = c.jitter > 0.3 ? `rgba(255,150,120,${0.6 * c.alpha})` : `rgba(255,255,255,${(0.18 + 0.4 * c.warmth) * c.alpha})`;
      ctx.lineWidth = 1; ctx.stroke();
      // Text
      const fs = Math.max(11, Math.min(20, r * 0.26));
      ctx.font = `${fs}px 'Iowan Old Style', Palatino, Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lines = wrapLines(ctx, active, r * 1.55);
      const lum = c.dark > 0.6 ? [230, 220, 230] : c.warmth > 0.5 ? [60, 40, 10] : [255, 255, 255];
      ctx.fillStyle = `rgba(${lum.join(',')},${0.95 * c.alpha * Math.min(1, r / 30)})`;
      lines.forEach((l, i) => ctx.fillText(l, x, y + (i - (lines.length - 1) / 2) * fs * 1.2));
    }
  }

  useLoop((t, dt) => {
    const s = sim.current; s.t = t;
    const speed = reduced ? 0.6 : (choice === 'attach' ? 0.55 : choice === 'drift' || choice === 'integrate' ? 0.35 : 1.2);
    const k = 1 - Math.exp(-dt * speed);
    for (const key of Object.keys(s.cur)) s.cur[key] = mix(s.cur[key], s.target[key], k);
    draw(t);
  }, !!active);

  const choose = (c) => {
    buzz(10);
    setChoice(c);
    sim.current.target = { ...(TARGETS[c] || NEUTRAL) };
    if (c in LESSONS) setTried((tr) => (tr.includes(c) ? tr : [...tr, c]));
    if (c === 'love') {
      try { chime({ freq: 594, volume: 0.05 }); } catch { /* optional */ }
      if (!credited) { addCompletion({ type: 'simulator', title: 'Consciousness Simulator', minutes: 2 }); setCredited(true); }
    }
  };
  const reset = () => { setChoice(null); sim.current.target = { ...NEUTRAL }; sim.current.cur = { ...NEUTRAL, alpha: 0, size: 20 }; };
  const another = () => { setActive(''); setThought(''); setChoice(null); sim.current.cur = { ...NEUTRAL }; sim.current.target = { ...NEUTRAL }; };
  const place = () => { const t = thought.trim(); if (!t) return; setActive(t); setChoice(null); sim.current.cur = { ...NEUTRAL, alpha: 0, size: 20 }; sim.current.target = { ...NEUTRAL }; };

  const lessonKey = choice === 'integrate' || choice === 'drift' ? 'love' : choice;
  const lesson = LESSONS[lessonKey];
  const stateLabel = { attach: 'Attached', resist: 'Resisting', observe: 'Observing', love: 'Loving', integrate: 'Integrating', drift: 'Drifting away' }[choice] || 'A thought appears';

  return (
    <Screen title="Consciousness Simulator" subtitle="Four ways to meet a thought">
      <p className="notice sim-label small">
        <span aria-hidden="true">✦</span>
        <span>An illustrative metaphor — not a measurement of energy. It shows how your relationship to a thought can change its hold on you.</span>
      </p>

      {!active ? (
        <div className="vx-fade">
          <p className="lead">Type a difficult or negative thought you have been carrying.</p>
          <Field label="The thought" value={thought} onChange={setThought} rows={2} placeholder="e.g. I always mess things up" />
          <Button block onClick={place} disabled={!thought.trim()}>Place it in the field of awareness</Button>
        </div>
      ) : (
        <>
          <div className="sim-stage" ref={stage}>
            <canvas ref={canvas} aria-label={`Illustration: the thought "${active}" — ${stateLabel}`} role="img" />
            <span className="sim-state">{stateLabel}</span>
          </div>

          <div className="sim-choices" role="group" aria-label="Choose a response">
            {['attach', 'resist', 'observe', 'love'].map((c) => (
              <button key={c} className={`sim-choice ${lessonKey === c ? 'on' : ''} ${tried.includes(c) ? 'tried' : ''}`} onClick={() => choose(c)} aria-pressed={lessonKey === c}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[c]}</svg>
                {c[0].toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>

          {lesson ? (
            <Card glow className="sim-lesson vx-fade" key={lessonKey}>
              <Eyebrow>The spiritual lesson</Eyebrow>
              <h3>{lesson.title}</h3>
              <p>{lesson.body}</p>
              <div className="sim-psy">
                <Eyebrow>Psychological insight · {lesson.psy}</Eyebrow>
                <p className="small">{lesson.psyBody}</p>
              </div>
              {lessonKey === 'love' && (
                <div className="sim-love-next">
                  <Button variant={choice === 'integrate' ? 'primary' : 'soft'} onClick={() => choose('integrate')}>Integrate</Button>
                  <Button variant={choice === 'drift' ? 'primary' : 'soft'} onClick={() => choose('drift')}>Let it drift</Button>
                </div>
              )}
            </Card>
          ) : (
            <p className="muted center small">Choose how to meet the thought, and watch what changes. Try all four.</p>
          )}

          {tried.length > 0 && tried.length < 4 && <p className="muted small center">Tried: {tried.join(' · ')}</p>}

          <div className="btn-row">
            <Button variant="soft" onClick={reset}>Reset</Button>
            <Button variant="ghost" onClick={another}>Try another thought</Button>
          </div>
        </>
      )}
    </Screen>
  );
}
