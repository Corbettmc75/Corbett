// REMEMBER — hand-made WebAudio ambience. No samples, no packages.
// The AudioContext is created lazily on the first user gesture (required on iOS),
// and resumed if the browser suspended it.

let ctx = null;
let master = null;
let drone = null;          // { nodes: [], gain }
let wantAmbient = false;
let gestureHooked = false;

const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;

function ensureCtx() {
  if (!AC) return null;
  if (!ctx) {
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 1;
      master.connect(ctx.destination);
    } catch { ctx = null; return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function onGesture() {
  ensureCtx();
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  if (wantAmbient && !drone) buildDrone();
  if (ctx && ctx.state === 'running') unhook();
}
function hookGesture() {
  if (gestureHooked || typeof window === 'undefined') return;
  gestureHooked = true;
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach((e) => window.addEventListener(e, onGesture, { passive: true }));
}
function unhook() {
  if (!gestureHooked) return;
  gestureHooked = false;
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach((e) => window.removeEventListener(e, onGesture));
}

function buildDrone() {
  const c = ensureCtx();
  if (!c || c.state !== 'running') { hookGesture(); return; }
  const t = c.currentTime;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.05, t + 3);

  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  filter.Q.value = 0.7;

  // Slow LFO sweeps the filter so the drone breathes.
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.045;
  const lfoDepth = c.createGain();
  lfoDepth.gain.value = 260;
  lfo.connect(lfoDepth).connect(filter.frequency);

  // A second, slower LFO gently swells the volume.
  const swell = c.createOscillator();
  swell.frequency.value = 0.017;
  const swellDepth = c.createGain();
  swellDepth.gain.value = 0.25;
  const swellGain = c.createGain();
  swellGain.gain.value = 0.85;
  swell.connect(swellDepth).connect(swellGain.gain);

  // Low fifth: A2 (110 Hz) and E3 (~164.8 Hz), each with a slightly detuned twin.
  const voices = [
    { f: 110, type: 'sine', g: 0.55, d: 0 },
    { f: 110, type: 'triangle', g: 0.22, d: 4 },
    { f: 164.81, type: 'sine', g: 0.35, d: -3 },
    { f: 164.81, type: 'triangle', g: 0.14, d: 5 },
    { f: 55, type: 'sine', g: 0.4, d: 0 },
  ];
  const oscs = voices.map((v) => {
    const o = c.createOscillator();
    o.type = v.type; o.frequency.value = v.f; o.detune.value = v.d;
    const g = c.createGain(); g.gain.value = v.g;
    o.connect(g).connect(filter);
    return o;
  });
  filter.connect(swellGain).connect(gain).connect(master);
  [...oscs, lfo, swell].forEach((o) => o.start(t));
  drone = { gain, stoppers: [...oscs, lfo, swell] };
}

/** Begin the soft evolving drone (fades in over 3s). Safe to call before any user gesture. */
export function startAmbient() {
  wantAmbient = true;
  if (drone) return;
  const c = ensureCtx();
  if (!c || c.state !== 'running') { hookGesture(); return; }
  buildDrone();
}

/** Fade the drone out and release it. */
export function stopAmbient() {
  wantAmbient = false;
  if (!drone || !ctx) return;
  const d = drone; drone = null;
  const t = ctx.currentTime;
  try {
    d.gain.gain.cancelScheduledValues(t);
    d.gain.gain.setValueAtTime(d.gain.gain.value, t);
    d.gain.gain.linearRampToValueAtTime(0, t + 2.2);
    d.stoppers.forEach((o) => o.stop(t + 2.4));
  } catch { /* already stopped */ }
}

export const ambientPlaying = () => !!drone;

/** A soft bell: a few inharmonic partials with exponential decay. */
export function chime({ freq = 528, volume = 0.07 } = {}) {
  const c = ensureCtx();
  if (!c) return;
  if (c.state !== 'running') { c.resume().catch(() => {}); }
  const t = c.currentTime + 0.02;
  const out = c.createGain();
  out.gain.value = volume;
  out.connect(master);
  const partials = [[1, 1, 4.5], [2.01, 0.42, 3], [2.76, 0.28, 2.2], [5.4, 0.1, 1.2], [0.5, 0.25, 5]];
  partials.forEach(([m, a, dur]) => {
    const o = c.createOscillator();
    o.type = 'sine'; o.frequency.value = freq * m;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(a, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + dur + 0.05);
  });
}
