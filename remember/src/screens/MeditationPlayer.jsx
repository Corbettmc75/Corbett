// Meditation player: a full-screen living visual synchronized with a guided script.
// Narration on: speak each line, then hold the pause. Narration off: show each line ~4s, then the pause.
import { MED_COVER } from '../lib/art.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore, addCompletion, markSlot, setSetting } from '../store.js';
import { back } from '../nav.js';
import { Button } from '../components/ui.jsx';
import { useLoop, useReducedMotion, fitCanvas, drawOrb } from '../components/Sphere.jsx';
import { speak, stopSpeaking, ttsSupported } from '../lib/speech.js';
import { startAmbient, stopAmbient, chime } from '../lib/sound.js';
import { buzz } from '../lib/haptics.js';
import { getMeditation } from '../content/meditations.js';
import '../components/visuals.css';
import './MeditationPlayer.css';

const SPEECH = 4;
const TAU = Math.PI * 2;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const fmt = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/* ------------------------------------------------------------------ */
/* Visuals: each draws one frame given time t (s) and progress p (0–1) */
/* ------------------------------------------------------------------ */
function glow(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const breath = (t) => 0.5 - 0.5 * Math.cos((t * TAU) / 10); // 5s in, 5s out

const VISUALS = {
  sphere(ctx, W, H, t, p) {
    const cx = W / 2, cy = H * 0.38, R = Math.min(W, H) * 0.2;
    drawOrb(ctx, { cx, cy, R: R * (0.94 + 0.1 * breath(t)), t, intensity: 0.9 + 0.3 * p, breathe: false });
  },
  ocean(ctx, W, H, t, p) {
    const sea = H * 0.56;
    glow(ctx, W * 0.5, H * 0.2, Math.min(W, H) * 0.35, '246,223,164', 0.22);
    glow(ctx, W * 0.5, H * 0.2, 22, '255,250,235', 0.9);
    const cycle = 26; const ph = (t % cycle) / cycle; const rise = Math.pow(Math.sin(Math.PI * ph), 2);
    for (let l = 0; l < 5; l++) {
      const y0 = sea + l * (H * 0.09);
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) {
        let y = y0 + Math.sin(x * 0.012 + t * (0.4 + l * 0.12) + l) * (6 + l * 2) + Math.sin(x * 0.03 - t * 0.7) * 2;
        if (l === 0) { const d = (x - W / 2) / (W * 0.18); y -= rise * H * 0.16 * Math.exp(-d * d); }
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath();
      const g = ctx.createLinearGradient(0, y0 - 40, 0, H);
      g.addColorStop(0, `rgba(${60 + l * 6},${90 + l * 10},${170 - l * 8},${0.38 + l * 0.08})`);
      g.addColorStop(1, 'rgba(6,11,34,0.95)');
      ctx.fillStyle = g; ctx.fill();
      if (l === 0) { ctx.strokeStyle = `rgba(246,223,164,${0.25 + 0.35 * rise})`; ctx.lineWidth = 1.2; ctx.stroke(); }
    }
    // moon path on water
    for (let i = 0; i < 18; i++) {
      const y = sea + 14 + i * 9, w = 10 + i * 3 + Math.sin(t + i) * 4;
      ctx.fillStyle = `rgba(246,223,164,${0.18 - i * 0.008})`;
      ctx.fillRect(W / 2 - w / 2 + Math.sin(t * 0.8 + i) * 3, y, w, 1.5);
    }
  },
  thought(ctx, W, H, t, p) {
    const cx = W / 2, cy = H * 0.38, r = Math.min(W, H) * 0.16;
    glow(ctx, cx, cy, r * (2.2 + p), '246,223,164', 0.15 + 0.35 * ease(p));
    const soft = ease(p);
    ctx.save();
    ctx.filter = `blur(${(soft * 6).toFixed(1)}px)`;
    const puffs = [[-0.55, 0.1, 0.55], [0, -0.2, 0.7], [0.55, 0.05, 0.55], [-0.2, 0.3, 0.5], [0.3, 0.3, 0.5]];
    puffs.forEach(([dx, dy, rr], i) => {
      const x = cx + dx * r * 1.4 + Math.sin(t * 0.3 + i) * 3, y = cy + dy * r + Math.cos(t * 0.25 + i) * 3;
      const c = soft > 0.5 ? '255,236,200' : '170,178,220';
      glow(ctx, x, y, rr * r * 1.3, c, 0.55 - 0.3 * soft);
    });
    ctx.restore();
    ctx.strokeStyle = `rgba(246,223,164,${0.2 + 0.2 * Math.sin(t * 0.6)})`;
    ctx.beginPath(); ctx.arc(cx, cy, r * 2.4, 0, TAU); ctx.stroke();
  },
  release(ctx, W, H, t, p) {
    // Threads with knotted loops that slowly loosen into easy waves.
    const loose = ease(Math.min(1, p * 1.25));
    const cy0 = H * 0.26;
    for (let k = 0; k < 4; k++) {
      const y0 = cy0 + k * H * 0.08;
      const f = 0.045, b = (1 - loose) * 30 + 6 + Math.sin(t * 0.5 + k) * 2; // trochoid: loops when b*f > 1
      ctx.beginPath();
      for (let s = -20; s <= W + 20; s += 2) {
        const ph = s * f + t * 0.35 + k;
        const x = s - b * Math.sin(ph) * (1 - loose * 0.6);
        const y = y0 + b * Math.cos(ph) * 0.8;
        s === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(246,223,164,${0.25 + 0.12 * k + 0.2 * loose})`;
      ctx.lineWidth = 1.4; ctx.shadowColor = 'rgba(246,223,164,0.6)'; ctx.shadowBlur = 6;
      ctx.stroke(); ctx.shadowBlur = 0;
    }
    // open hands of light
    const hy = H * 0.6, open = loose;
    ctx.strokeStyle = 'rgba(246,223,164,0.4)'; ctx.lineWidth = 1.5;
    [-1, 1].forEach((sd) => {
      ctx.beginPath();
      ctx.ellipse(W / 2 + sd * (18 + 40 * open), hy, 34, 14 + 4 * open, sd * (0.2 + 0.5 * open), 0, Math.PI);
      ctx.stroke();
    });
    glow(ctx, W / 2, hy - 10, 60 + 30 * open, '246,223,164', 0.12 + 0.2 * open);
  },
  surrender(ctx, W, H, t) {
    const top = H * 0.3, bot = H * 0.62;
    for (let i = 0; i < 16; i++) {
      const y = top + (i / 15) * (bot - top);
      ctx.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const yy = y + Math.sin(x * 0.02 - t * 0.9 + i * 0.7) * 3 + Math.sin(x * 0.007 + i) * 10;
        x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
      }
      ctx.strokeStyle = `rgba(143,211,208,${0.12 + 0.06 * Math.sin(i)})`; ctx.lineWidth = 1; ctx.stroke();
    }
    const period = 40; const u = (t % period) / period;
    const x = -30 + u * (W + 60), y = (top + bot) / 2 + Math.sin(x * 0.007 + 7) * 10 + Math.sin(t * 1.1) * 4;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.7) * 0.25 + 0.3);
    glow(ctx, 0, 0, 40, '246,223,164', 0.2);
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(0, -11, 18, 0); ctx.quadraticCurveTo(0, 11, -18, 0);
    ctx.fillStyle = 'rgba(232,199,122,0.85)'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,20,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.restore();
  },
  forgive(ctx, W, H, t, p) {
    const cx = W / 2, cy = H * 0.38, r = Math.min(W, H) * 0.15;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const x = cx + (i - 4) * r * 0.32 + Math.sin(t * 0.3 + i) * 6;
      const a = (0.05 + 0.08 * ease(p)) * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 1.3));
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(255,246,222,0)`); g.addColorStop(0.35, `rgba(255,246,222,${a})`); g.addColorStop(1, 'rgba(255,246,222,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 5, 0, 10, H);
    }
    ctx.restore();
    // a translucent form the light passes straight through
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * TAU - Math.PI / 2; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath();
    ctx.fillStyle = `rgba(200,210,255,${0.16 - 0.1 * ease(p)})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,246,222,${0.35 + 0.3 * ease(p)})`; ctx.lineWidth = 1; ctx.stroke();
    glow(ctx, cx, cy, r * 1.8, '255,240,210', 0.1 + 0.3 * ease(p) * (0.8 + 0.2 * breath(t)));
  },
  oneness(ctx, W, H, t, p, st) {
    const cx = W / 2, cy = H * 0.38;
    if (!st.pts) st.pts = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.75, a: Math.random() * TAU, d: 0.3 + Math.random() * 0.7, s: 0.2 + Math.random() * 0.5 }));
    const m = ease(Math.min(1, p * 1.15));
    const R = Math.min(W, H) * 0.2;
    glow(ctx, cx, cy, R * (1.2 + m), '246,223,164', 0.08 + 0.32 * m);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const q of st.pts) {
      const fx = cx + Math.cos(q.a + t * 0.08 * q.s) * R * q.d * 0.9, fy = cy + Math.sin(q.a + t * 0.08 * q.s) * R * q.d * 0.9;
      const x = q.x * W + (fx - q.x * W) * m, y = q.y * H + (fy - q.y * H) * m;
      glow(ctx, x, y, 6 + 4 * m, '255,240,210', 0.7 - 0.25 * m);
    }
    ctx.restore();
  },
  heart(ctx, W, H, t) {
    const cx = W / 2, cy = H * 0.37, s = Math.min(W, H) * 0.012 * (1 + 0.06 * breath(t));
    glow(ctx, cx, cy, s * 32, '240,170,160', 0.32);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const a = (i / 100) * TAU;
      const x = 16 * Math.pow(Math.sin(a), 3), y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(-4, -6, 1, 0, 0, 20);
    g.addColorStop(0, 'rgba(255,240,230,0.95)'); g.addColorStop(0.5, 'rgba(240,180,165,0.75)'); g.addColorStop(1, 'rgba(200,120,120,0.35)');
    ctx.fillStyle = g; ctx.shadowColor = 'rgba(240,170,160,0.8)'; ctx.shadowBlur = 30; ctx.fill();
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const k = ((t / 5 + i / 3) % 1);
      ctx.strokeStyle = `rgba(240,190,175,${0.3 * (1 - k)})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, s * 18 + k * Math.min(W, H) * 0.35, 0, TAU); ctx.stroke();
    }
  },
  right(ctx, W, H, t, p) {
    const cy = H * 0.38, R = Math.min(W, H) * 0.17;
    const m = ease(Math.min(1, p * 1.1));
    const sep = R * 1.25 * (1 - m);
    const wob = Math.sin(t * 0.5) * 3 * (1 - m);
    const c1 = [143, 180, 230], c2 = [233, 163, 160], gold = [246, 223, 164];
    const mixc = (c) => c.map((v, i) => Math.round(v + (gold[i] - v) * m)).join(',');
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, W / 2 - sep - wob, cy, R * 1.25, mixc(c1), 0.35);
    glow(ctx, W / 2 + sep + wob, cy, R * 1.25, mixc(c2), 0.35);
    ctx.restore();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = `rgba(${mixc(c1)},0.7)`; ctx.beginPath(); ctx.arc(W / 2 - sep - wob, cy, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(${mixc(c2)},0.7)`; ctx.beginPath(); ctx.arc(W / 2 + sep + wob, cy, R, 0, TAU); ctx.stroke();
    if (m > 0.6) glow(ctx, W / 2, cy, R * 1.6, '255,246,222', (m - 0.6) * 0.8);
  },
  rest(ctx, W, H, t) {
    const hz = H * 0.5;
    const g = ctx.createLinearGradient(0, hz, 0, H);
    g.addColorStop(0, 'rgba(30,45,100,0.45)'); g.addColorStop(1, 'rgba(3,6,26,0.9)');
    ctx.fillStyle = g; ctx.fillRect(0, hz, W, H - hz);
    ctx.strokeStyle = 'rgba(246,223,164,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(W, hz); ctx.stroke();
    glow(ctx, W / 2, hz - H * 0.14, 24, '255,250,235', 0.7);
    glow(ctx, W / 2, hz + H * 0.14, 30, '255,250,235', 0.12);
    const cy = hz + H * 0.16;
    for (let i = 0; i < 4; i++) {
      const k = (t / 9 + i / 4) % 1;
      ctx.strokeStyle = `rgba(246,223,164,${0.3 * (1 - k)})`;
      ctx.beginPath(); ctx.ellipse(W / 2, cy, 10 + k * W * 0.45, 3 + k * W * 0.08, 0, 0, TAU); ctx.stroke();
    }
  },
};

export function MeditationVisual({ visual = 'sphere', progress = 0 }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const st = useRef({ ctx: null, W: 0, H: 0, p: 0, extra: {} });
  st.current.p = progress;
  const draw = useCallback((t) => {
    const s = st.current; if (!s.ctx) return;
    s.ctx.clearRect(0, 0, s.W, s.H);
    (VISUALS[visual] || VISUALS.sphere)(s.ctx, s.W, s.H, t, s.p, s.extra);
  }, [visual]);
  useEffect(() => {
    const fit = () => { const c = ref.current; if (!c) return; st.current.W = c.clientWidth; st.current.H = c.clientHeight; st.current.ctx = fitCanvas(c, c.clientWidth, c.clientHeight); draw(0); };
    fit(); window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [draw]);
  useLoop((t) => draw(t), !reduced);
  // Reduced motion: no continuous motion, just a calm redraw as the practice progresses.
  useEffect(() => { if (reduced) draw(0); }, [reduced, draw, Math.round(progress * 40)]); // eslint-disable-line
  return <canvas ref={ref} className="mp-canvas" aria-hidden="true" />;
}

/* ------------------------------------------------------------------ */
/* Player                                                              */
/* ------------------------------------------------------------------ */
export default function MeditationPlayer({ params = {} }) {
  const med = getMeditation(params.id);
  const length = params.length === 'extended' ? 'extended' : 'short';
  const script = med?.[length] || med?.short;
  const segs = script?.segments || [];
  const settings = useStore((s) => s.settings);
  const [idx, setIdx] = useState(0);
  const [segT, setSegT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [narrate, setNarrate] = useState(!!settings.voiceGuidance && ttsSupported());
  const [finished, setFinished] = useState(false);
  const speaking = useRef(false);
  const speakUntil = useRef(0);
  const token = useRef(0);

  const durs = useMemo(() => segs.map((s) => SPEECH + (s.pause || 0)), [segs]);
  const total = durs.reduce((a, b) => a + b, 0) || 1;
  const elapsed = durs.slice(0, idx).reduce((a, b) => a + b, 0) + Math.min(segT, durs[idx] || 0);

  useEffect(() => () => { token.current++; stopSpeaking(); }, []);

  const complete = useCallback(() => {
    token.current++; stopSpeaking();
    setPlaying(false); setFinished(true);
    try { chime(); } catch { /* optional */ }
    addCompletion({ type: 'meditation', ref: med.id, title: med.title, minutes: Math.max(1, script.minutes || Math.round(total / 60)) });
    if (params.slotId) markSlot(params.slotId, { done: true, at: new Date().toISOString() });
  }, [med, script, total, params.slotId]);

  // Start of each segment (or on play/narration change): speak if narrating.
  useEffect(() => {
    if (!playing || finished || !segs[idx]) return;
    if (narrate && segT < SPEECH) {
      const my = ++token.current;
      speaking.current = true;
      speakUntil.current = Date.now() + 8000 + segs[idx].text.length * 110; // watchdog if onend never fires
      stopSpeaking();
      speak(segs[idx].text, { force: true }).then(() => {
        if (my !== token.current) return;
        speaking.current = false;
        setSegT((v) => Math.max(v, SPEECH));
      });
    }
    return () => { speaking.current = false; };
  }, [idx, playing, narrate, finished]); // eslint-disable-line

  // Clock
  useEffect(() => {
    if (!playing || finished) return;
    const iv = setInterval(() => {
      setSegT((v) => {
        if (narrate && speaking.current && Date.now() > speakUntil.current) speaking.current = false;
        if (narrate && speaking.current) return Math.min(v + 0.25, SPEECH - 0.01);
        return v + 0.25;
      });
    }, 250);
    return () => clearInterval(iv);
  }, [playing, finished, narrate]);

  // Advance
  useEffect(() => {
    if (!playing || finished) return;
    if (segT >= (durs[idx] || 0)) {
      if (idx + 1 >= segs.length) complete();
      else { setIdx(idx + 1); setSegT(0); }
    }
  }, [segT]); // eslint-disable-line

  const togglePlay = () => {
    buzz(8);
    if (playing) { token.current++; stopSpeaking(); speaking.current = false; if (segT < SPEECH) setSegT(0); setPlaying(false); }
    else { setPlaying(true); }
  };
  const skip = (d) => {
    buzz(6);
    if (d > 0 && idx >= segs.length - 1) { complete(); return; } // skipping past the last line finishes the practice
    token.current++; stopSpeaking(); speaking.current = false;
    const n = Math.max(0, Math.min(segs.length - 1, idx + d));
    setIdx(n); setSegT(0);
  };
  const toggleNarr = () => {
    token.current++; stopSpeaking(); speaking.current = false;
    if (segT < SPEECH) setSegT(0);
    setNarrate((v) => !v);
  };
  const toggleAmbient = () => { const v = !settings.ambientSound; setSetting('ambientSound', v); v ? startAmbient() : stopAmbient(); };
  const close = () => { token.current++; stopSpeaking(); back(); };

  if (!med || !segs.length) {
    return createPortal(
      <div className="mp"><div className="mp-done"><h2>This meditation is not available.</h2><Button onClick={() => back()}>Return</Button></div></div>,
      document.body,
    );
  }

  const seg = segs[idx];
  return createPortal(
    <div className="mp" role="dialog" aria-label={`${med.title} meditation`}>
      {MED_COVER[med.id] && <img className="mp-cover" src={MED_COVER[med.id]} alt="" aria-hidden="true" decoding="async" />}
      <div className={MED_COVER[med.id] ? 'mp-motion-over-art' : undefined}>
        <MeditationVisual visual={med.visual} progress={finished ? 1 : elapsed / total} />
      </div>
      <div className="mp-top">
        <button className="icon-btn" aria-label="Close meditation" onClick={close}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
        </button>
        <div className="grow"><h1>{med.title}</h1><p className="muted tiny">{length === 'short' ? 'Short' : 'Extended'} · {script.minutes} min</p></div>
        <span className="icon-spacer" />
      </div>

      {finished ? (
        <div className="mp-done vx-fade">
          <p className="eyebrow">Complete</p>
          <h2>Rest here as long as you like.</h2>
          <p className="muted">Nothing needs to happen next. When you are ready, carry this quiet with you.</p>
          <Button block onClick={() => back()}>Return</Button>
          <Button block variant="ghost" onClick={() => { setFinished(false); setIdx(0); setSegT(0); }}>Begin again</Button>
        </div>
      ) : (
        <>
          <div className="mp-text-wrap" onClick={!playing ? togglePlay : undefined}>
            {playing || idx > 0 || segT > 0
              ? <p className="mp-text vx-fade" key={idx} aria-live="polite">{seg.text}</p>
              : <p className="mp-text mp-quiet vx-fade">Press play when you are ready.<br />Settle in. Let your breath slow.</p>}
          </div>
          <div className="mp-panel">
            <div className="mp-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((elapsed / total) * 100)}><i style={{ width: `${(elapsed / total) * 100}%` }} /></div>
            <div className="mp-segs" aria-hidden="true">{segs.map((_, i) => <span key={i} className={i < idx ? 'on' : i === idx ? 'now' : ''} />)}</div>
            <div className="mp-time"><span>{fmt(elapsed)}</span><span>{idx + 1} / {segs.length}</span><span>-{fmt(total - elapsed)}</span></div>
            <div className="mp-ctrl">
              <button className="mp-skip" aria-label="Previous line" onClick={() => skip(-1)}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M17 6l-8 6 8 6zM7 6v12" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /></svg>
              </button>
              <button className="mp-play" aria-label={playing ? 'Pause' : 'Play'} onClick={togglePlay}>
                {playing
                  ? <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>
                  : <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" /></svg>}
              </button>
              <button className="mp-skip" aria-label="Next line" onClick={() => skip(1)}>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 6l8 6-8 6zM17 6v12" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /></svg>
              </button>
            </div>
            <div className="mp-toggles">
              {ttsSupported() && <button className={`mp-pill ${narrate ? 'on' : ''}`} aria-pressed={narrate} onClick={toggleNarr}>◐ Voice {narrate ? 'on' : 'off'}</button>}
              <button className={`mp-pill ${settings.ambientSound ? 'on' : ''}`} aria-pressed={!!settings.ambientSound} onClick={toggleAmbient}>∿ Ambient {settings.ambientSound ? 'on' : 'off'}</button>
            </div>
          </div>
        </>
      )}
    </div>,
    document.body,
  );
}
