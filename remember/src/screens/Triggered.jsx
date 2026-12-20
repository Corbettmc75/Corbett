// "I'm Triggered" — the most important feature. Must open instantly and feel calming.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Screen, Card, Button, Eyebrow, Field, Intensity, Chips, Progress, toast } from '../components/ui.jsx';
import SafetyNotice from '../components/SafetyNotice.jsx';
import { EMOTIONS, detectPatterns, patternLabel } from '../lib/patterns.js';
import { addCompletion, addJournal, markSlot } from '../store.js';
import { back, replace } from '../nav.js';
import { speak, stopSpeaking } from '../lib/speech.js';
import { buzz } from '../lib/haptics.js';
import {
  BODY_AREAS, THOUGHT_KINDS, GROUNDING_STEPS, nextQuestions, loveOptions, buildReflection, answersText,
} from '../content/triggered.js';
import './Flow.css';

// ---------------------------------------------------------------------------
// Shared flow pieces (also used by Mirror and Checkin)
// ---------------------------------------------------------------------------

/** Soft breathing orb. Paced by JS (works with reduced motion: text cues stay, motion becomes static). */
export function BreathGuide({ cycles = 3, inhale = 4, exhale = 6, onDone, small = false, voice = true }) {
  const [s, setS] = useState({ c: 0, p: 'ready', left: inhale });
  const doneRef = useRef(onDone); doneRef.current = onDone;
  useEffect(() => {
    if (s.p === 'ready') { const r = requestAnimationFrame(() => setS({ c: 0, p: 'in', left: inhale })); return () => cancelAnimationFrame(r); }
    if (s.p === 'done') { doneRef.current?.(); return undefined; }
    if (s.left === (s.p === 'in' ? inhale : exhale) && voice) speak(s.p === 'in' ? 'Breathe in' : 'And slowly out');
    const t = setTimeout(() => {
      setS((x) => {
        if (x.left > 1) return { ...x, left: x.left - 1 };
        if (x.p === 'in') { buzz(8); return { ...x, p: 'out', left: exhale }; }
        if (x.c + 1 >= cycles) return { ...x, p: 'done', left: 0 };
        buzz(8); return { c: x.c + 1, p: 'in', left: inhale };
      });
    }, 1000);
    return () => clearTimeout(t);
  }, [s, inhale, exhale, cycles, voice]);
  useEffect(() => () => stopSpeaking(), []);
  const dur = s.p === 'in' ? inhale : exhale;
  const label = s.p === 'in' ? 'Breathe in' : s.p === 'out' ? 'Breathe out' : s.p === 'done' ? 'Well done' : 'Ready';
  return (
    <div className="fl-center" aria-live="polite">
      <div className={`fl-breath ${small ? 'sm' : ''}`}>
        <span className="fl-breath-halo" /><span className="fl-breath-ring" /><span className="fl-breath-ring r2" />
        <span className={`fl-breath-orb ${s.p === 'in' ? 'in' : s.p === 'out' ? 'out' : ''}`} style={{ transitionDuration: `${dur}s` }} />
        <span className="fl-breath-label">{label}{s.left > 0 && s.p !== 'ready' && <span className="fl-breath-count">{s.left}</span>}</span>
      </div>
      <p className="muted small">Breath {Math.min(s.c + 1, cycles)} of {cycles} · in for {inhale}, out for {exhale}</p>
    </div>
  );
}

/** Idle, slow breathing orb for openings (pure CSS). */
export function BreathOrb({ small = false }) {
  return (
    <div className={`fl-breath ${small ? 'sm' : ''}`} aria-hidden="true">
      <span className="fl-breath-halo" /><span className="fl-breath-ring" /><span className="fl-breath-ring r2" />
      <span className="fl-breath-orb idle" />
    </div>
  );
}

/** 5-4-3-2-1 grounding, one sense at a time. */
export function Grounding({ onDone }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="fl-ground">
        {GROUNDING_STEPS.map((g, k) => (
          <button key={g.n} type="button" className={`fl-ground-step ${k === i ? 'on' : ''} ${k < i ? 'done' : ''}`}
            onClick={() => { buzz(6); setI(k + 1); if (k + 1 >= GROUNDING_STEPS.length) onDone?.(); }}>
            <span className="fl-ground-n">{g.n}</span>
            <span>Notice {g.n} {g.sense}{k === i ? <span className="muted small block">Tap when you have noticed them</span> : null}</span>
          </button>
        ))}
      </div>
      {i >= GROUNDING_STEPS.length && <p className="gold center" style={{ marginTop: 12 }}>You are here. This moment is manageable.</p>}
    </div>
  );
}

/** Bottom action bar: Back (optional) + big primary + optional skip. */
export function FlowActions({ onBack, onNext, nextLabel = 'Next', onSkip, skipLabel = 'Skip', disabled = false }) {
  return (
    <>
      {onSkip && <div className="fl-center"><button type="button" className="fl-skip" onClick={() => { buzz(6); onSkip(); }}>{skipLabel}</button></div>}
      <div className="fl-actions">
        {onBack && <Button variant="ghost" onClick={onBack} aria-label="Previous question">Back</Button>}
        <Button onClick={onNext} disabled={disabled}>{nextLabel}</Button>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------

const joinList = (arr, text) => [...(arr || []), ...(text ? [text.trim()] : [])].filter(Boolean).join(', ');

function EmotionPicker({ a, set, withIntensity = true }) {
  return (
    <>
      <Chips multi options={EMOTIONS} value={a.emoChips || []} onChange={(v) => set({ emoChips: v, emotion: joinList(v, a.emoText) })} />
      <div className="spacer" />
      <Field single label="Or in my own words" value={a.emoText} placeholder="e.g. tight, small, on edge"
        onChange={(v) => set({ emoText: v, emotion: joinList(a.emoChips, v) })} />
      {withIntensity && <Intensity label="Intensity right now" value={a.intensityBefore} onChange={(v) => set({ intensityBefore: v })} />}
    </>
  );
}

function LoveChoice({ a, set }) {
  const opts = loveOptions(a.emotion, a.intensityBefore);
  return (
    <>
      <div className="fl-love" role="group" aria-label="Suggested loving responses">
        {opts.map((o) => (
          <button key={o} type="button" className={a.love === o ? 'on' : ''} aria-pressed={a.love === o}
            onClick={() => { buzz(6); set({ love: a.love === o ? '' : o }); }}>{o}</button>
        ))}
      </div>
      <Field label="Or in my own words" value={opts.includes(a.love) ? '' : a.love} placeholder="Love would…" onChange={(v) => set({ love: v })} />
    </>
  );
}

function QuestionBody({ q, a, set }) {
  if (q.type === 'emotion') return <EmotionPicker a={a} set={set} />;
  if (q.type === 'body') {
    return (
      <>
        <Chips multi options={BODY_AREAS} value={a.bodyChips || []} onChange={(v) => set({ bodyChips: v, body: joinList(v, a.bodyText) })} />
        <div className="spacer" />
        <Field single label="What does it feel like?" value={a.bodyText} placeholder="tight, hot, heavy, buzzing…"
          onChange={(v) => set({ bodyText: v, body: joinList(a.bodyChips, v) })} />
      </>
    );
  }
  if (q.type === 'kind') {
    return (
      <>
        {a.thought && <p className="quote">{a.thought}</p>}
        <div className="fl-kinds" role="group">
          {THOUGHT_KINDS.map((k) => (
            <button key={k.value} type="button" className={`fl-kind ${a.kind === k.value ? 'on' : ''}`} aria-pressed={a.kind === k.value}
              onClick={() => { buzz(6); set({ kind: a.kind === k.value ? null : k.value }); }}>
              <strong>{k.label}</strong><span>{k.line}</span>
            </button>
          ))}
        </div>
      </>
    );
  }
  if (q.type === 'grounding') return <Grounding onDone={() => set({ grounded: true })} />;
  if (q.type === 'love') return <LoveChoice a={a} set={set} />;
  return <Field key={q.id} autoFocus value={a[q.id]} placeholder={q.placeholder} rows={3} onChange={(v) => set({ [q.id]: v })} />;
}

// ---------------------------------------------------------------------------

export default function Triggered({ params = {} }) {
  const [stage, setStage] = useState(params.mode === 'quick' || params.mode === 'deep' ? params.mode : 'open');
  const [mode, setMode] = useState(params.mode === 'deep' ? 'deep' : 'quick');
  const [a, setA] = useState({});
  const [i, setI] = useState(0);
  const started = useRef(Date.now());
  const set = (patch) => setA((x) => ({ ...x, ...patch }));
  const text = answersText(a);

  const begin = (m) => { buzz(); setMode(m); setI(0); setStage(m); started.current = Date.now(); };

  if (stage === 'open') return <Opening onChoose={begin} />;
  if (stage === 'finish') return <Finish a={a} set={set} mode={mode} started={started.current} params={params} />;

  // Steps
  let steps;
  if (stage === 'quick') {
    steps = [
      { id: 'breath', type: 'breath', prompt: 'Breathe with the light', hint: 'In for 4, out for 6. Let the exhale be long and soft.' },
      { id: 'thought', prompt: 'What thought arose?', hint: 'Just the words. No need to explain.', placeholder: 'The thought was…' },
      { id: 'emotion', type: 'emotionOnly', prompt: 'Name the emotion', hint: 'Naming a feeling helps the nervous system settle.' },
      { id: 'intensity', type: 'intensity', prompt: 'How strong is it right now?', hint: 'There is no right number.' },
      { id: 'love', type: 'love', prompt: 'What would love choose now?', hint: 'Choose one, or write your own. Love includes healthy boundaries.' },
    ];
  } else {
    steps = nextQuestions(a);
  }
  const idx = Math.min(i, steps.length - 1);
  const q = steps[idx];
  const last = idx === steps.length - 1;
  const go = (d) => {
    buzz();
    if (d > 0 && last) { setStage('finish'); return; }
    setI(Math.max(0, idx + d));
    requestAnimationFrame(() => document.querySelector('.scroll')?.scrollTo({ top: 0 }));
  };

  let body;
  if (q.type === 'breath') body = <BreathGuide cycles={3} inhale={4} exhale={6} onDone={() => go(1)} />;
  else if (q.type === 'emotionOnly') body = <EmotionPicker a={a} set={set} withIntensity={false} />;
  else if (q.type === 'intensity') body = <Intensity label="Intensity" value={a.intensityBefore} onChange={(v) => set({ intensityBefore: v })} />;
  else body = <QuestionBody q={q} a={a} set={set} />;

  return (
    <Screen title={stage === 'quick' ? '60-second reset' : 'Guided inquiry'} subtitle="You are safe to slow down">
      <div className="fl-wrap">
        <Progress step={idx} total={steps.length} />
        <SafetyNotice text={text} />
        <div className="fl-q fl-grow" key={q.id}>
          <h2 className="fl-prompt">{q.prompt}</h2>
          {q.hint && <p className="fl-hint">{q.hint}</p>}
          {body}
        </div>
        <FlowActions
          onBack={idx > 0 ? () => go(-1) : undefined}
          onNext={() => go(1)}
          nextLabel={last ? 'Finish' : q.type === 'breath' ? 'Skip breathing' : q.type === 'grounding' ? (a.grounded ? 'Continue' : 'Continue anyway') : 'Next'}
          onSkip={!last && q.type !== 'breath' && q.type !== 'grounding' ? () => go(1) : undefined}
          skipLabel="Skip this question"
        />
      </div>
    </Screen>
  );
}

function Opening({ onChoose }) {
  useEffect(() => { speak('Pause. You are aware of something arising within you. You have a choice in how you respond.'); return () => stopSpeaking(); }, []);
  return (
    <Screen title="I'm triggered" subtitle="Pause">
      <BreathOrb />
      <div className="fl-open">
        <p>Pause.</p>
        <p>You are aware of something arising within you.</p>
        <p>You have a choice in how you respond.</p>
      </div>
      <div className="fl-choice">
        <Card glow onClick={() => onChoose('quick')} aria-label="60-second reset">
          <Eyebrow>Quick · about 1 minute</Eyebrow>
          <h3>60-second reset</h3>
          <p className="muted small">Breathe, name it, and choose your next step.</p>
        </Card>
        <Card onClick={() => onChoose('deep')} aria-label="Guided inquiry">
          <Eyebrow>Deep · 5–10 minutes</Eyebrow>
          <h3>Guided inquiry</h3>
          <p className="muted small">One gentle question at a time, to find the fear beneath and what love would choose.</p>
        </Card>
      </div>
      <p className="muted small center" style={{ marginTop: 14 }}>If you are in danger or thinking of harming yourself, please call your local emergency number or 988 (US).</p>
    </Screen>
  );
}

function Finish({ a, set, mode, started, params }) {
  const r = useMemo(() => buildReflection(a), [a]);
  const [saved, setSaved] = useState(false);
  const recorded = useRef(false);
  const aRef = useRef(a); aRef.current = a;

  const record = () => {
    if (recorded.current) return;
    recorded.current = true;
    const cur = aRef.current;
    const minutes = Math.max(1, Math.round((Date.now() - started) / 60000));
    addCompletion({ type: 'triggered', ref: mode, title: mode === 'quick' ? '60-second reset' : 'Guided inquiry', minutes, before: cur.intensityBefore ?? null, after: cur.intensityAfter ?? null });
    if (params.slotId) markSlot(params.slotId, { done: true, at: new Date().toISOString() });
  };
  // Always record the completion, even if they leave without tapping a button.
  // (Deferred so React StrictMode's simulated unmount in development does not record early.)
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; setTimeout(() => { if (!alive.current) record(); }, 0); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => {
    const attachment = [a.control, a.defending].filter(Boolean).join(' / ');
    const patterns = r.patterns.length ? r.patterns : detectPatterns(answersText(a));
    addJournal({
      source: 'triggered',
      title: a.emotion ? `Triggered: ${a.emotion}` : 'Triggered moment',
      trigger: a.happened || '',
      thought: a.thought || '',
      emotion: a.emotion || '',
      belief: a.belief || '',
      fear: a.losing || '',
      attachment,
      response: a.love || '',
      lesson: a.understand || '',
      loving: [a.love, r.nextAction].filter(Boolean).join(' — Next step: '),
      intensityBefore: a.intensityBefore ?? null,
      intensityAfter: a.intensityAfter ?? null,
      patterns,
      notes: [a.body && `Felt in: ${a.body}`, a.kind && `Thought was: ${a.kind}`,
        ...Object.entries(a).filter(([k, v]) => /^(x_|p_)/.test(k) && v).map(([, v]) => v)].filter(Boolean).join('\n'),
    });
    setSaved(true); record(); toast('Saved to your journal');
  };
  const done = () => { record(); back(); };

  const shift = a.intensityBefore != null && a.intensityAfter != null ? a.intensityBefore - a.intensityAfter : null;

  return (
    <Screen title="Gently complete" subtitle={mode === 'quick' ? '60-second reset' : 'Guided inquiry'}>
      <SafetyNotice text={answersText(a)} />
      <Card>
        <Intensity label="How strong is it now?" value={a.intensityAfter} onChange={(v) => set({ intensityAfter: v })} />
        {shift != null && (
          <p className="small center" style={{ margin: 0 }}>
            {shift > 0 ? <span className="gold">It eased by {shift} point{shift === 1 ? '' : 's'}. Your pause made a difference.</span>
              : shift === 0 ? <span className="muted">It is still here, and that is okay. You met it with awareness.</span>
                : <span className="muted">It feels stronger right now. That can happen when we finally turn toward a feeling. Be extra gentle with yourself.</span>}
          </p>
        )}
      </Card>

      <Card glow className="fl-reflect">
        <Eyebrow>A compassionate reflection</Eyebrow>
        {r.paragraphs.map((p, k) => <p key={k}>{p}</p>)}
        <p className="small muted" style={{ fontFamily: 'var(--sans)' }}>Response style: <span className="badge">{r.styleLabel}</span> → <span className="badge badge-offline">Healing</span></p>
      </Card>

      <Card>
        <Eyebrow>One small next step · 10 minutes or less</Eyebrow>
        <p className="fl-action" style={{ margin: 0 }}>{r.nextAction}</p>
      </Card>

      {r.patterns.length > 0 && (
        <Card>
          <Eyebrow>Patterns noticed</Eyebrow>
          <div className="fl-badges">{r.patterns.map((p) => <span key={p} className="badge">{patternLabel(p)}</span>)}</div>
          <p className="small muted" style={{ marginTop: 8, marginBottom: 0 }}>A gentle mirror from your words, not a diagnosis.</p>
        </Card>
      )}

      <div className="fl-actions">
        <Button variant="ghost" onClick={done}>Done</Button>
        <Button onClick={save} disabled={saved}>{saved ? 'Saved ✓' : 'Save to journal'}</Button>
      </div>
      {saved && <div className="fl-center"><button type="button" className="fl-skip" onClick={() => { record(); replace('triggered', {}); }}>Begin again</button></div>}
    </Screen>
  );
}
