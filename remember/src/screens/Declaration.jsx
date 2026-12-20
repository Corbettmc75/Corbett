// The daily declaration: eight lines revealed in glowing serif over a turning mandala.
import { useEffect, useRef, useState } from 'react';
import { addCompletion, markSlot, prefersReducedMotion } from '../store.js';
import { back } from '../nav.js';
import { Screen, Button, Eyebrow } from '../components/ui.jsx';
import { Mandala } from '../components/Starfield.jsx';
import { speak, stopSpeaking, ttsSupported } from '../lib/speech.js';
import { chime } from '../lib/sound.js';
import { buzz } from '../lib/haptics.js';
import { DECLARATION } from '../content/teachings.js';
import '../components/visuals.css';
import './Declaration.css';

const FINAL = 'Withdraw your belief, not your love.';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Declaration({ params = {} }) {
  const lines = Array.isArray(DECLARATION) ? DECLARATION : [];
  const [mode, setMode] = useState(null); // null | 'aloud' | 'self'
  const [shown, setShown] = useState(0);   // number of lines revealed (lines.length + 1 includes the final line)
  const [done, setDone] = useState(false);
  const run = useRef(0);
  const total = lines.length + 1;

  useEffect(() => () => { run.current++; stopSpeaking(); }, []);

  async function readAloud(from = 0) {
    const my = ++run.current;
    for (let i = from; i < total; i++) {
      if (my !== run.current) return;
      setShown(i + 1);
      const text = i < lines.length ? lines[i] : FINAL;
      if (ttsSupported()) { await speak(text, { force: true }); await wait(1400); }
      else await wait(2200 + text.length * 45);
    }
  }
  const start = (m) => {
    buzz(8); setMode(m); setShown(m === 'self' ? 1 : 0);
    if (m === 'aloud') readAloud(0);
  };
  const advance = () => { if (mode === 'self' && shown < total) { buzz(6); setShown(shown + 1); } };
  const finish = () => {
    run.current++; stopSpeaking();
    try { chime(); } catch { /* optional */ }
    addCompletion({ type: 'declaration', title: 'Daily declaration', minutes: 2 });
    if (params.slotId) markSlot(params.slotId, { done: true, at: new Date().toISOString() });
    setDone(true);
  };
  const complete = shown >= total;
  // Keep the newest line in view (the final line sits below the eight).
  useEffect(() => {
    if (!mode || shown < 1) return;
    const el = shown >= total ? document.querySelector('.dc-final') : document.querySelectorAll('.dc-line')[shown - 1];
    el?.scrollIntoView?.({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [shown, mode]); // eslint-disable-line

  return (
    <Screen title="Daily Declaration">
      <div className="dc">
        <div className="dc-bg"><Mandala size={Math.min(520, typeof window !== 'undefined' ? window.innerWidth * 1.15 : 420)} opacity={0.42} /></div>
        <div className="dc-body">
          {!mode && (
            <div className="dc-intro vx-fade">
              <Eyebrow>Today's declaration</Eyebrow>
              <p className="lead">Eight lines to remember who you are. Read them slowly, as if each one were true.</p>
              <div className="dc-modes">
                {ttsSupported() && <Button block onClick={() => start('aloud')}>Read aloud</Button>}
                <Button block variant={ttsSupported() ? 'ghost' : 'primary'} onClick={() => start('self')}>Read it myself</Button>
              </div>
            </div>
          )}

          {mode && !done && (
            <>
              <ol className="dc-lines" onClick={advance} aria-live="polite">
                {lines.map((l, i) => (
                  <li key={i} className={`dc-line ${i < shown ? 'shown' : ''} ${i === shown - 1 ? 'now' : ''}`} aria-hidden={i >= shown}>{l}</li>
                ))}
              </ol>
              <p className={`dc-final ${shown >= total ? 'shown' : ''}`} aria-hidden={shown < total}>{FINAL}</p>
              {mode === 'self' && !complete && <p className="dc-hint muted small">Tap to reveal the next line</p>}
              <div className="dc-actions">
                {mode === 'aloud' && !complete && <Button variant="soft" onClick={() => { run.current++; stopSpeaking(); setMode('self'); }}>Continue myself</Button>}
                {mode === 'self' && !complete && <Button onClick={advance}>Next line</Button>}
                {complete && <Button onClick={finish}>I remember</Button>}
              </div>
            </>
          )}

          {done && (
            <div className="dc-intro vx-fade">
              <p className="dc-final shown">{FINAL}</p>
              <p className="muted">Carry one line with you today. Return to it whenever you forget.</p>
              <Button block onClick={() => back()}>Return</Button>
            </div>
          )}
        </div>
      </div>
    </Screen>
  );
}
