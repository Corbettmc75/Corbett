// "Remember Who I Am" — a 60–90 second immersive return to awareness.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { addCompletion } from '../store.js';
import { back, home } from '../nav.js';
import { Button } from '../components/ui.jsx';
import Sphere, { useReducedMotion } from '../components/Sphere.jsx';
import { speak, stopSpeaking } from '../lib/speech.js';
import { chime } from '../lib/sound.js';
import { buzz } from '../lib/haptics.js';
import '../components/visuals.css';
import { REMEMBER_BG } from '../lib/art.js';
import './Remember.css';

const LINES = [
  'Pause. Let the breath slow.',
  'Before this thought, you were here.',
  'Before this feeling, you were here.',
  'Notice what is aware of this moment.',
  'It has no edges. It needs no defending.',
  'You are the space in which everything arises.',
  'Thoughts come and go. You remain.',
  'You are not the weather. You are the sky.',
  'Withdraw your belief, not your love.',
];
const STEP_MS = 8500;

export default function Remember() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [inhale, setInhale] = useState(true);
  const [done, setDone] = useState(false);
  const credited = useRef(false);
  const timer = useRef(0);
  const size = Math.min(typeof window !== 'undefined' ? window.innerWidth * 0.86 : 320, 340);

  // Breath pacing: 5s in, 5s out
  useEffect(() => {
    const iv = setInterval(() => setInhale((v) => !v), 5000);
    const first = setTimeout(() => setInhale(false), 50);
    return () => { clearInterval(iv); clearTimeout(first); };
  }, []);

  // Each line: speak (if voice guidance is on) and auto-advance
  useEffect(() => {
    if (done) return;
    stopSpeaking();
    speak(LINES[i]);
    clearTimeout(timer.current);
    timer.current = setTimeout(next, STEP_MS);
    return () => clearTimeout(timer.current);
  }, [i, done]); // eslint-disable-line

  useEffect(() => () => { clearTimeout(timer.current); stopSpeaking(); }, []);
  // Gently return home after the closing moment.
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => home(), 6000);
    return () => clearTimeout(t);
  }, [done]);

  function next() {
    if (done) return;
    if (i < LINES.length - 1) { setI((v) => Math.min(LINES.length - 1, v + 1)); return; }
    finish();
  }
  function finish() {
    clearTimeout(timer.current);
    if (!credited.current) {
      credited.current = true;
      addCompletion({ type: 'remember', title: 'Remember Who I Am', minutes: 1 });
      try { chime({ freq: 528, volume: 0.06 }); } catch { /* optional */ }
    }
    setDone(true);
  }
  const returnHome = () => { stopSpeaking(); home(); };
  const last = i === LINES.length - 1;

  return createPortal(
    <div className="rm" role="dialog" aria-label="Remember who I am" onClick={() => { if (!done) { buzz(6); next(); } }}>
      <img className="rm-bg" src={REMEMBER_BG} alt="" aria-hidden="true" />
      <div className="rm-top" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn" aria-label="Close" onClick={() => { stopSpeaking(); back(); }}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
        </button>
        <span className="icon-spacer" />
      </div>

      <div className="rm-sphere" style={{ width: size, height: size }}>
        <Sphere size={size} interactive={false} intensity={done ? 1.4 : 1 + i * 0.04} label="Sphere of awareness" />
        <div className="rm-ring" aria-hidden="true">
          <svg viewBox="0 0 200 200" width={size} height={size}>
            <circle cx="100" cy="100" r="78" fill="none" stroke="#f6dfa4" strokeWidth="0.8"
              style={{ transform: reduced ? 'none' : `scale(${inhale ? 1.12 : 0.86})`, opacity: reduced ? 0.4 : inhale ? 0.55 : 0.25 }} />
            <circle cx="100" cy="100" r="92" fill="none" stroke="#f6dfa4" strokeWidth="0.4" strokeDasharray="1 4" opacity="0.3" />
          </svg>
        </div>
      </div>
      <p className="rm-breath" aria-live="off">{done ? '' : inhale ? 'Breathe in' : 'Breathe out'}</p>

      <div className="rm-text">
        {!done
          ? <p className={`rm-line vx-fade ${last ? 'rm-last' : ''}`} key={i} aria-live="polite">{LINES[i]}</p>
          : <p className="rm-line rm-last vx-fade">You remembered.</p>}
      </div>

      <div className="rm-foot" onClick={(e) => e.stopPropagation()}>
        {!done ? (
          <>
            <div className="rm-progress" aria-hidden="true">{LINES.map((_, k) => <span key={k} className={k <= i ? 'on' : ''} />)}</div>
            <p className="rm-tap">Tap anywhere to continue</p>
            {last && <Button block onClick={finish}>I remember</Button>}
          </>
        ) : (
          <Button block onClick={returnHome}>Return home</Button>
        )}
      </div>
    </div>,
    document.body,
  );
}
