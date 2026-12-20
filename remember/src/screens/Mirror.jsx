// Relationship Mirror — explore an interpersonal conflict one question at a time.
import { useEffect, useRef, useState } from 'react';
import { Screen, Card, Button, Eyebrow, Field, Chips, Progress, Sheet, toast } from '../components/ui.jsx';
import SafetyNotice from '../components/SafetyNotice.jsx';
import { EMOTIONS, detectPatterns, patternLabel } from '../lib/patterns.js';
import { addCompletion, addJournal, markSlot } from '../store.js';
import { back } from '../nav.js';
import { buzz } from '../lib/haptics.js';
import { FlowActions } from './Triggered.jsx';
import './Flow.css';

const QUESTIONS = [
  { id: 'said', prompt: 'What did the other person actually say?', hint: 'Their words only — as a recording would capture them. No interpretation yet.', placeholder: 'They said: "…"' },
  { id: 'meaning', prompt: 'What meaning did I assign to it?', hint: 'What did I decide it meant about me, them or us?', placeholder: 'I took it to mean…', feel: true },
  { id: 'defend', prompt: 'What did I feel compelled to defend?', placeholder: 'My competence, my intentions, my image…' },
  { id: 'right', prompt: 'What part of me wanted to be right?', hint: 'Notice it with a smile, not a scolding.', placeholder: 'The part of me that…' },
  { id: 'need', prompt: 'What did I need in that moment?', hint: 'Respect, understanding, reassurance, space, honesty…', placeholder: 'I needed…' },
  { id: 'mine', prompt: 'What responsibility belongs to me?', hint: 'Only what is genuinely mine — no more, no less.', placeholder: 'My part was…' },
  { id: 'theirs', prompt: 'What responsibility belongs to them?', hint: 'Their choices and words are theirs. You do not have to carry them.', placeholder: 'Their part was…' },
  { id: 'understand', prompt: 'Can I understand their experience without abandoning my own?', hint: 'What might they have been feeling or afraid of? Your own experience still counts.', placeholder: 'Perhaps they were…' },
  { id: 'boundary', prompt: 'What would a loving and healthy boundary look like?', hint: 'A boundary is about what you will do, not about controlling them.', placeholder: 'I will… / I won\'t…' },
  { id: 'respond', prompt: 'How could I respond differently?', placeholder: 'Next time, or now, I could…' },
];

const textOf = (a) => Object.entries(a).filter(([, v]) => typeof v === 'string').map(([, v]) => v).join('. ');
const blank = (v, fallback = '___') => (v && String(v).trim() ? String(v).trim().replace(/[.!?]+$/, '') : fallback);
const lowerFirst = (s) => (s && /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/** 3–5 second breathing pause with an animated ring. */
export function PauseRing({ onDone }) {
  const [secs, setSecs] = useState(4);
  const [left, setLeft] = useState(null); // null = not running
  const R = 88; const C = 2 * Math.PI * R;
  useEffect(() => {
    if (left == null) return undefined;
    if (left <= 0) { buzz(20); onDone?.(); return undefined; }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  const running = left != null && left > 0;
  const progress = left == null ? 0 : (secs - left) / secs;
  const phase = left == null ? 'Ready' : left <= 0 ? 'Now respond' : left > secs / 2 ? 'Breathe in' : 'Breathe out';
  return (
    <div className="fl-center">
      <div className="fl-seg" role="group" aria-label="Pause length">
        {[3, 4, 5].map((n) => (
          <button key={n} type="button" className={`chip ${secs === n ? 'on' : ''}`} aria-pressed={secs === n} disabled={running}
            onClick={() => { buzz(6); setSecs(n); setLeft(null); }}>{n}s</button>
        ))}
      </div>
      <div className="fl-ring" aria-live="polite">
        <svg viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
          <circle className="fl-ring-track" cx="100" cy="100" r={R} fill="none" strokeWidth="6" />
          <circle className="fl-ring-fill" cx="100" cy="100" r={R} fill="none" strokeWidth="6"
            strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
        </svg>
        <div>
          <span className="fl-ring-num">{left == null ? secs : Math.max(left, 0)}</span>
          <span className="fl-ring-sub">{phase}</span>
        </div>
      </div>
      <Button variant={running ? 'soft' : 'primary'} block disabled={running} onClick={() => setLeft(secs)}>
        {left == null ? 'Begin pause' : running ? 'Pausing…' : 'Pause again'}
      </Button>
      {left != null && left <= 0 && <p className="gold small" style={{ marginTop: 10 }}>The space between stimulus and response is yours.</p>}
    </div>
  );
}

export default function Mirror({ params = {} }) {
  const [stage, setStage] = useState('intro');
  const [i, setI] = useState(0);
  const [a, setA] = useState({});
  const [pauseOpen, setPauseOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const started = useRef(Date.now());
  const recorded = useRef(false);
  const set = (patch) => setA((x) => ({ ...x, ...patch }));

  const finish = () => {
    if (recorded.current) return;
    recorded.current = true;
    const minutes = Math.max(1, Math.round((Date.now() - started.current) / 60000));
    addCompletion({ type: 'mirror', ref: 'mirror', title: 'Relationship mirror', minutes });
    if (params.slotId) markSlot(params.slotId, { done: true, at: new Date().toISOString() });
  };

  const pauseBtn = (
    <button type="button" className="icon-btn" aria-label="Pause before responding" onClick={() => { buzz(); setPauseOpen(true); }}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="8.5" /><path d="M10 9v6M14 9v6" strokeLinecap="round" /></svg>
    </button>
  );
  const sheet = (
    <Sheet open={pauseOpen} onClose={() => setPauseOpen(false)} title="Pause before responding">
      <PauseRing />
      <div className="spacer" />
      <Button variant="ghost" block onClick={() => setPauseOpen(false)}>Close</Button>
    </Sheet>
  );

  if (stage === 'intro') {
    return (
      <Screen title="Relationship mirror" right={pauseBtn}>
        <Button variant="urgent" block onClick={() => setPauseOpen(true)}>Pause before responding</Button>
        <p className="muted small center" style={{ marginTop: 6 }}>A 3–5 second breath, any time you need it.</p>
        <Card glow>
          <Eyebrow>What the mirror means</Eyebrow>
          <p className="lead" style={{ fontSize: '1.12em' }}>Other people can reveal what we believe about ourselves.</p>
          <p>When someone's words sting, the sting often points to a belief or fear already living in us. Looking at that is not the same as saying we caused their behavior — their choices remain theirs.</p>
          <p className="muted small">This reflection separates their words from your meaning, your part from their part, and helps you find a response that is both loving and clear.</p>
        </Card>
        <div className="fl-actions">
          <Button onClick={() => { buzz(); started.current = Date.now(); setStage('q'); }}>Begin reflection</Button>
        </div>
        {sheet}
      </Screen>
    );
  }

  if (stage === 'summary') return <Summary a={a} saved={saved} sheet={sheet} pauseBtn={pauseBtn}
    onSave={() => {
      const patterns = detectPatterns(textOf(a));
      addJournal({
        source: 'mirror', title: 'Relationship mirror', trigger: a.said || '', thought: a.meaning || '', emotion: (a.feel || []).join(', '),
        belief: a.meaning || '', fear: '', attachment: [a.defend, a.right].filter(Boolean).join(' / '), response: a.respond || '',
        lesson: a.understand || '', loving: a.boundary || '', patterns,
        notes: [a.need && `I needed: ${a.need}`, a.mine && `My part: ${a.mine}`, a.theirs && `Their part: ${a.theirs}`, `Boundary script: ${script(a)}`].filter(Boolean).join('\n'),
      });
      setSaved(true); finish(); toast('Saved to your journal');
    }}
    onDone={() => { finish(); back(); }} />;

  const q = QUESTIONS[i];
  const last = i === QUESTIONS.length - 1;
  const step = (d) => {
    buzz();
    if (d > 0 && last) { finish(); setStage('summary'); return; }
    setI(Math.max(0, i + d));
    requestAnimationFrame(() => document.querySelector('.scroll')?.scrollTo({ top: 0 }));
  };
  return (
    <Screen title="Relationship mirror" right={pauseBtn}>
      <div className="fl-wrap">
        <Progress step={i} total={QUESTIONS.length} />
        <SafetyNotice text={textOf(a)} />
        <div className="fl-q fl-grow" key={q.id}>
          <h2 className="fl-prompt">{q.prompt}</h2>
          {q.hint && <p className="fl-hint">{q.hint}</p>}
          {q.id === 'meaning' && a.said && <p className="quote small">{a.said}</p>}
          <Field key={q.id} autoFocus value={a[q.id]} placeholder={q.placeholder} onChange={(v) => set({ [q.id]: v })} />
          {q.feel && (
            <>
              <p className="field-label">And the feeling that came with it</p>
              <Chips multi options={EMOTIONS} value={a.feel || []} onChange={(v) => set({ feel: v })} />
            </>
          )}
        </div>
        <FlowActions onBack={i > 0 ? () => step(-1) : () => setStage('intro')} onNext={() => step(1)} nextLabel={last ? 'See my reflection' : 'Next'}
          onSkip={!last ? () => step(1) : undefined} skipLabel="Skip this question" />
      </div>
      {sheet}
    </Screen>
  );
}

function script(a) {
  const feel = a.feel?.length ? a.feel.slice(0, 2).join(' and ') : '___';
  return `When ${lowerFirst(blank(a.said))}, I feel ${feel}. I need ${lowerFirst(blank(a.need).replace(/^i need(ed)?\s+/i, ''))}. I'm going to ${lowerFirst(blank(a.boundary || a.respond).replace(/^i('m| am)? (going to|will)\s+/i, ''))}.`;
}

function Summary({ a, saved, onSave, onDone, sheet, pauseBtn }) {
  const s = script(a);
  const pats = detectPatterns(textOf(a));
  return (
    <Screen title="What the mirror showed" right={pauseBtn}>
      <SafetyNotice text={textOf(a)} />
      <Card>
        <Eyebrow>Their words vs. my meaning</Eyebrow>
        <div className="fl-split">
          <div><h4>They said</h4><p>{a.said || <span className="muted">—</span>}</p></div>
          <div><h4>I made it mean</h4><p>{a.meaning || <span className="muted">—</span>}</p></div>
        </div>
        {a.said && a.meaning && <p className="small muted" style={{ marginTop: 10, marginBottom: 0 }}>The gap between these two is where your freedom lives.</p>}
      </Card>
      <Card>
        <Eyebrow>Responsibility</Eyebrow>
        <div className="fl-split">
          <div><h4>My part</h4><p>{a.mine || <span className="muted">—</span>}</p></div>
          <div><h4>Their part</h4><p>{a.theirs || <span className="muted">—</span>}</p></div>
        </div>
      </Card>
      {(a.need || a.understand) && (
        <Card>
          {a.need && <><Eyebrow>What I needed</Eyebrow><p>{a.need}</p></>}
          {a.understand && <><Eyebrow>Understanding them, without abandoning me</Eyebrow><p>{a.understand}</p></>}
        </Card>
      )}
      <Card glow>
        <Eyebrow>A boundary script</Eyebrow>
        <p className="fl-script">{s}</p>
        <p className="small muted">Edit the words until they sound like you. A boundary describes what you will do — it does not require the other person to change.</p>
        {navigator.clipboard && <Button variant="ghost" className="btn-small" onClick={() => navigator.clipboard.writeText(s).then(() => toast('Copied'), () => {})}>Copy script</Button>}
      </Card>
      {pats.length > 0 && (
        <Card>
          <Eyebrow>Patterns noticed</Eyebrow>
          <div className="fl-badges">{pats.map((p) => <span key={p} className="badge">{patternLabel(p)}</span>)}</div>
        </Card>
      )}
      <div className="notice">Understanding someone never requires accepting mistreatment. You can hold compassion for their experience and still protect your own.</div>
      <div className="fl-actions">
        <Button variant="ghost" onClick={onDone}>Done</Button>
        <Button onClick={onSave} disabled={saved}>{saved ? 'Saved ✓' : 'Save to journal'}</Button>
      </div>
      {sheet}
    </Screen>
  );
}
