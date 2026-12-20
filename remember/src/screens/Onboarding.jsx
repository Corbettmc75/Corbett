// First-run welcome: a few gentle pages over the sphere. Swipe or tap to move.
import { useRef, useState } from 'react';
import { update, useStore, setSetting } from '../store.js';
import { Button, Field, Toggle, Progress } from '../components/ui.jsx';
import Sphere from '../components/Sphere.jsx';
import { ONBOARD_ART } from '../lib/art.js';
import { startAmbient, stopAmbient, chime } from '../lib/sound.js';
import { buzz } from '../lib/haptics.js';
import './Onboarding.css';

const PAGES = 4;

export default function Onboarding() {
  const [page, setPage] = useState(0);
  const [name, setName] = useState('');
  const settings = useStore((s) => s.settings);
  const touch = useRef(null);

  const goTo = (p) => { const n = Math.max(0, Math.min(PAGES - 1, p)); if (n !== page) { buzz(6); setPage(n); } };
  const finish = (withName = true) => {
    update((s) => {
      if (withName) s.profile.name = name.trim();
      s.profile.onboarded = true;
      s.profile.createdAt = s.profile.createdAt || new Date().toISOString();
    });
    try { chime(); } catch { /* audio optional */ }
  };

  const onTouchStart = (e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x, dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(page + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="ob" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="ob-top">
        {page > 0 ? <button className="ob-skip" onClick={() => goTo(page - 1)}>‹ Back</button> : <span />}
        <button className="ob-skip" onClick={() => finish(false)}>Skip</button>
      </div>

      <div className="ob-art" aria-hidden="true">
        {ONBOARD_ART.map((src, i) => src && <img key={i} src={src} alt="" decoding="async" className={i === page ? 'on' : ''} />)}
      </div>
      <div className="ob-sphere">
        {ONBOARD_ART[page]
          ? <button className="ob-art-tap" style={{ height: page === 0 ? "max(250px, calc(56vh - 72px))" : [0, 240, 190, 140][page] }} onClick={() => goTo(page + 1)} aria-label="Continue" />
          : <Sphere size={page === 0 ? 240 : page === 3 ? 140 : 190} onTap={() => goTo(page + 1)} label="Sphere of awareness. Tap to continue." />}
      </div>

      <div className="ob-page vx-fade" key={page}>
        {page === 0 && (
          <>
            <h1 className="ob-brand">REMEMBER</h1>
            <p className="ob-tag">Withdraw your belief, not your love.</p>
            <p className="muted">A quiet place to meet your thoughts with awareness and kindness.</p>
          </>
        )}
        {page === 1 && (
          <>
            <p className="ob-big">You are the awareness experiencing your thoughts.</p>
            <p className="muted">Thoughts come and go like weather. You are the sky they move through, and you can choose your relationship with each one.</p>
          </>
        )}
        {page === 2 && (
          <>
            <p className="eyebrow">Four ways to meet a thought</p>
            <ul className="ob-resp">
              <li><b>Attachment</b><span>Believing it, becoming it, acting from it.</span></li>
              <li><b>Resistance</b><span>Fighting it, judging it, trying to make it go.</span></li>
              <li><b>Suppression</b><span>Looking away, so the feeling stays unresolved.</span></li>
              <li className="ob-heal"><b>Healing</b><span>Witnessing it with love, seeing the fear beneath, letting the story go.</span></li>
            </ul>
            <p className="muted small" style={{ marginTop: 12 }}>And sometimes a thought can simply pass, with nothing to do at all.</p>
          </>
        )}
        {page === 3 && (
          <div className="ob-form">
            <Field single label="What should we call you? (optional)" value={name} onChange={setName} placeholder="Your name" />
            <Toggle label="Voice guidance" hint="Practices can be read aloud." checked={settings.voiceGuidance} onChange={(v) => setSetting('voiceGuidance', v)} />
            <Toggle label="Ambient sound" hint="A soft, quiet drone in the background." checked={settings.ambientSound}
              onChange={(v) => { setSetting('ambientSound', v); v ? startAmbient() : stopAmbient(); }} />
            <p className="ob-note muted small">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
              Everything stays on this device.
            </p>
          </div>
        )}
      </div>

      <div className="ob-foot">
        <Progress step={page} total={PAGES} />
        {page < PAGES - 1
          ? <Button block onClick={() => goTo(page + 1)}>{page === 0 ? 'Begin' : 'Continue'}</Button>
          : <Button block onClick={() => finish(true)}>Enter</Button>}
      </div>
    </div>
  );
}
