// The Five A's — Awareness, Allowance, Acknowledgment, Acceptance, Alignment.
// A thought-cloud inside a sphere of awareness changes with each step, at the person's own pace.
import { useEffect, useMemo, useState } from 'react';
import { addCompletion, addJournal, markSlot } from '../store.js';
import { back } from '../nav.js';
import { Screen, Button, Field, Intensity, Progress, Eyebrow, Card, toast } from '../components/ui.jsx';
import { speak, stopSpeaking } from '../lib/speech.js';
import { detectPatterns } from '../lib/patterns.js';
import { chime } from '../lib/sound.js';
import { useReducedMotion } from '../components/Sphere.jsx';
import { FA_CLOUD } from '../lib/art.js';
import '../components/visuals.css';
import './FiveAs.css';

const STEPS = [
  { name: 'AWARENESS', line: 'I am aware that a thought has arisen.', hint: 'Notice it, the way you would notice a cloud. You are the one seeing it.' },
  { name: 'ALLOWANCE', line: 'I allow this experience to exist without fighting it.', hint: 'Let the space around it grow. Nothing needs to be pushed away right now.' },
  { name: 'ACKNOWLEDGMENT', line: 'I recognize the fear, pain or perceived lack underneath this thought.', hint: 'Look gently through it. What is it afraid of, or longing for?' },
  { name: 'ACCEPTANCE', line: 'I extend love to this experience without automatically believing its story.', hint: 'Warmth for the feeling. No vote for the story.' },
  { name: 'ALIGNMENT', line: 'I choose a response that aligns with love, truth and wisdom.', hint: 'How would you like to let it go?' },
];

/** Break text into up to 3 short lines for the cloud. */
function wrap(text, max = 16) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  const lines = []; let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    if (lines.length === 3) break;
  }
  if (cur && lines.length < 3) lines.push(cur);
  if (words.join(' ').length > lines.join(' ').length && lines.length) lines[lines.length - 1] = lines[lines.length - 1].replace(/\W*$/, '') + '…';
  return lines;
}


function Visual({ step, release, thought, reduced, onTap }) {
  // sphere scale per step
  const sScale = [0.7, 1, 1, 1.04, 1.08][step] ?? 1;
  const cloudOpacity = step >= 3 ? 0.5 : step === 2 ? 0.42 : 0.92;
  const lines = wrap(thought);
  const sparks = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2; const d = 60 + (i % 4) * 18;
    return { a, dx: Math.cos(a) * d, dy: Math.sin(a) * d - 20, r: 1.2 + (i % 3) * 0.7 };
  }), []);
  return (
    <div className="fa-stage" onClick={onTap} role="img" aria-label={`Visual: step ${step + 1}, ${STEPS[step].name.toLowerCase()}`}>
      <svg viewBox="0 0 300 300">
        <defs>
          <radialGradient id="faSphere" cx="45%" cy="40%" r="60%">
            <stop offset="0" stopColor="#fffaf0" stopOpacity="0.5" />
            <stop offset="0.35" stopColor="#e8c77a" stopOpacity="0.22" />
            <stop offset="0.8" stopColor="#3a4a9a" stopOpacity="0.16" />
            <stop offset="1" stopColor="#142152" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="faHalo"><stop offset="0.55" stopColor="#e8c77a" stopOpacity="0.18" /><stop offset="1" stopColor="#e8c77a" stopOpacity="0" /></radialGradient>
          <radialGradient id="faGold"><stop offset="0" stopColor="#fff3cf" stopOpacity="0.85" /><stop offset="0.45" stopColor="#f6dfa4" stopOpacity="0.4" /><stop offset="1" stopColor="#e8c77a" stopOpacity="0" /></radialGradient>
          <filter id="faSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" /></filter>
          <filter id="faGoldTint" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.45 0.45 0.2 0 0.12  0.38 0.38 0.16 0 0.06  0.22 0.22 0.1 0 0  0 0 0 1 0" /></filter>
          <radialGradient id="faRose"><stop offset="0" stopColor="#fff2ee" stopOpacity="0.95" /><stop offset="0.4" stopColor="#e9a3a0" stopOpacity="0.7" /><stop offset="1" stopColor="#e9a3a0" stopOpacity="0" /></radialGradient>
        </defs>
        <g className={reduced ? '' : 'fa-breath'}>
          <g className="fa-t" style={{ transform: `scale(${sScale})` }}>
            <circle cx="150" cy="150" r="148" fill="url(#faHalo)" />
            <circle cx="150" cy="150" r="118" fill="url(#faSphere)" />
            <circle cx="150" cy="150" r="118" fill="none" stroke="#f6dfa4" strokeOpacity="0.35" strokeWidth="0.8" />
            <circle cx="150" cy="150" r="128" fill="none" stroke="#f6dfa4" strokeOpacity="0.12" strokeWidth="0.6" strokeDasharray="2 6" />
            <g fill="none" stroke="#f6dfa4" strokeOpacity="0.1" strokeWidth="0.5">
              <circle cx="150" cy="150" r="56" />
              {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={150 + Math.cos(i * Math.PI / 3) * 56} cy={150 + Math.sin(i * Math.PI / 3) * 56} r="56" />)}
              <path d="M150 32v236M32 150h236" />
            </g>
          </g>
        </g>
        {/* golden light of acceptance */}
        <g className="fa-light" style={{ opacity: step >= 3 ? (release === 'dissolve' ? 0 : 1) : 0, transform: `scale(${step >= 3 ? 1 : 0.6})` }}>
          <circle cx="150" cy="148" r="92" fill="url(#faGold)" />
        </g>
        {/* the thought cloud */}
        <g className={`fa-t ${release === 'drift' ? 'fa-drift' : ''} ${release === 'dissolve' ? 'fa-dissolve' : ''}`}
          style={{ transform: `scale(${step === 0 ? 0.8 : 0.9})`, opacity: 1 }}>
          {/* painted thought cloud (FA-01); a gold-tinted copy fades in from Acceptance. The rose core is the fear beneath, seen at Acknowledgment */}
          <g className="fa-cloud-shape" style={{ opacity: cloudOpacity }}>
            <image href={FA_CLOUD} x="34" y="90" width="232" height="121" preserveAspectRatio="xMidYMid meet" />
            <image href={FA_CLOUD} x="34" y="90" width="232" height="121" preserveAspectRatio="xMidYMid meet" filter="url(#faGoldTint)"
              className="fa-cloud-shape" style={{ opacity: step >= 3 ? 1 : 0 }} />
          </g>
          <circle cx="150" cy="152" r="40" fill="url(#faRose)" className="fa-cloud-shape" style={{ opacity: step === 2 ? 0.95 : step >= 3 ? 0.55 : 0.3 }} />
          {lines.length > 0 && (
            <text className="fa-cloud-text" textAnchor="middle" style={{ opacity: step >= 2 ? 0.8 : 1 }}>
              {lines.map((l, i) => <tspan key={i} x="150" y={152 + (i - (lines.length - 1) / 2) * 19}>{l}</tspan>)}
            </text>
          )}
        </g>
        {release === 'dissolve' && !reduced && (
          <g className="fa-sparks">
            {sparks.map((s, i) => <circle key={i} cx="150" cy="146" r={s.r} fill="#fff3cf" style={{ '--dx': `${s.dx}px`, '--dy': `${s.dy}px`, animationDelay: `${(i % 5) * 0.12}s` }} />)}
          </g>
        )}
      </svg>
    </div>
  );
}

export default function FiveAs({ params = {} }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState('intro'); // intro | steps | finish | done
  const [step, setStep] = useState(0);
  const [thought, setThought] = useState('');
  const [under, setUnder] = useState('');
  const [aligned, setAligned] = useState('');
  const [release, setRelease] = useState(null);
  const [before, setBefore] = useState(null);
  const [after, setAfter] = useState(null);
  const [started] = useState(() => Date.now());
  const [saved, setSaved] = useState(false);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (phase !== 'steps') return;
    stopSpeaking();
    speak(`${STEPS[step].line} ${STEPS[step].hint}`);
  }, [phase, step]);

  const next = () => {
    if (phase === 'intro') { setPhase('steps'); setStep(0); return; }
    if (phase === 'steps') {
      if (step < 4) setStep(step + 1);
      else setPhase('finish');
    }
  };
  const prev = () => {
    if (phase === 'steps') { if (step === 0) setPhase('intro'); else { setStep(step - 1); if (step === 4) setRelease(null); } }
    else if (phase === 'finish') setPhase('steps');
  };
  const chooseRelease = (r) => { setRelease(r); try { chime({ freq: r === 'dissolve' ? 660 : 528, volume: 0.05 }); } catch { /* optional */ } };

  const finish = (save) => {
    const spent = Math.round((Date.now() - started) / 60000);
    addCompletion({ type: 'fiveas', title: "The Five A's", minutes: spent > 4 && spent < 60 ? spent : 4, before, after });
    if (save) {
      const text = [thought, under, aligned].filter(Boolean).join('. ');
      addJournal({
        source: 'fiveas', title: "The Five A's", thought, fear: under, response: aligned,
        loving: release === 'dissolve' ? 'I let it dissolve into light.' : release === 'drift' ? 'I let it drift away.' : '',
        intensityBefore: before, intensityAfter: after, patterns: (() => { try { return detectPatterns(text); } catch { return []; } })(),
      });
      setSaved(true);
      toast('Saved to your journal');
    }
    if (params.slotId) markSlot(params.slotId, { done: true, at: new Date().toISOString() });
    setPhase('done');
  };

  return (
    <Screen title="The Five A's" subtitle="Meet a thought with love">
      {phase === 'intro' && (
        <div className="vx-fade">
          <Visual step={0} release={null} thought={thought} reduced={reduced} onTap={() => {}} />
          <p className="lead center">Bring to mind a thought that is present.</p>
          <Field single label="What thought is present? (optional)" value={thought} onChange={setThought} placeholder="e.g. I'm not good enough" />
          <Intensity label="How strong does it feel? (optional)" value={before} onChange={setBefore} />
          <p className="fa-note">The practice works even if the feeling is still here. Love doesn't require the cloud to leave.</p>
        </div>
      )}

      {phase === 'steps' && (
        <>
          <Progress step={step} total={5} />
          <Visual step={step} release={step === 4 ? release : null} thought={thought} reduced={reduced} onTap={step < 4 ? next : undefined} />
          <div className="fa-step vx-fade" key={step}>
            <p className="fa-name">{STEPS[step].name}</p>
            <p className="fa-line">{STEPS[step].line}</p>
            <p className="muted small fa-hint">{STEPS[step].hint}</p>
            {step === 2 && <Field label="What's underneath? (optional)" value={under} onChange={setUnder} rows={2} placeholder="A fear, a hurt, a sense of lack…" />}
            {step === 4 && (
              <>
                <div className="fa-choice">
                  <Button variant={release === 'dissolve' ? 'primary' : 'ghost'} onClick={() => chooseRelease('dissolve')}>Dissolve into light</Button>
                  <Button variant={release === 'drift' ? 'primary' : 'ghost'} onClick={() => chooseRelease('drift')}>Let it drift</Button>
                </div>
                <Field label="My aligned response (optional)" value={aligned} onChange={setAligned} rows={2} placeholder="What would love, truth and wisdom choose?" />
              </>
            )}
          </div>
          {step === 3 && <p className="fa-note">The practice works even if the feeling is still here. Love doesn't require the cloud to leave.</p>}
        </>
      )}

      {phase === 'finish' && (
        <div className="vx-fade">
          <Visual step={4} release={release || 'drift'} thought={thought} reduced={reduced} />
          <h2 className="center">You met it with love.</h2>
          <p className="muted center">Whatever remains is welcome too. You can return to these five steps any time.</p>
          <Intensity label="How strong does it feel now? (optional)" value={after} onChange={setAfter} />
          <div className="stack">
            <Button block onClick={() => finish(true)}>Finish and save to journal</Button>
            <Button block variant="ghost" onClick={() => finish(false)}>Finish without saving</Button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="fa-done vx-fade">
          <Card glow>
            <Eyebrow>Complete</Eyebrow>
            <p className="lead">Awareness. Allowance. Acknowledgment. Acceptance. Alignment.</p>
            {before != null && after != null && <p className="muted">Intensity {before} → {after}</p>}
            <p className="muted small">{saved ? 'Your reflection is in your journal.' : 'Nothing was saved.'}</p>
          </Card>
          <Button block onClick={() => back()}>Return</Button>
        </div>
      )}

      {(phase === 'intro' || phase === 'steps') && (
        <div className="fa-nav">
          {phase === 'steps' && <Button variant="soft" onClick={prev}>Back</Button>}
          <Button onClick={next} disabled={phase === 'steps' && step === 4 && !release}>{phase === 'intro' ? 'Begin' : step < 4 ? 'Next' : 'Complete'}</Button>
        </div>
      )}
    </Screen>
  );
}
