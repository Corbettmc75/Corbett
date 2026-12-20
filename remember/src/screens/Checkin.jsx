// Short guided check-ins from the daily schedule: awareness | inventory | control | evening.
import { useRef, useState } from 'react';
import { Screen, Card, Button, Eyebrow, Field, Intensity, Chips, Progress, toast, fmtTime } from '../components/ui.jsx';
import SafetyNotice from '../components/SafetyNotice.jsx';
import { EMOTIONS, detectPatterns } from '../lib/patterns.js';
import { addCompletion, addJournal, addMood, markSlot, useStore, todayKey } from '../store.js';
import { back, go } from '../nav.js';
import { buzz } from '../lib/haptics.js';
import { BreathGuide, FlowActions } from './Triggered.jsx';
import './Flow.css';

const FEELINGS = ['peace', 'calm', 'gratitude', 'joy', ...EMOTIONS];

const CHECKINS = {
  awareness: {
    title: 'Awareness check', eyebrow: 'A one-minute return',
    intro: 'Attention is where your life force goes. For a moment, simply notice where it is.',
    steps: ['attention', 'loveFear', 'breath'],
    win: 'You caught your attention in the act. That noticing is awareness itself.',
  },
  inventory: {
    title: 'Emotional inventory', eyebrow: 'Feeling · believing · carrying',
    intro: 'A gentle look inside, the way you might check on a friend.',
    steps: ['feeling', 'believing', 'carrying'],
    win: 'You checked in with yourself honestly. Feelings that are seen tend to soften.',
  },
  control: {
    title: 'Release control', eyebrow: 'Open hands',
    intro: 'Much of our tension comes from gripping what was never ours to hold.',
    steps: ['force', 'mine', 'release'],
    win: 'You opened your hands. What is yours, you can do with care; the rest can rest.',
  },
  evening: {
    title: 'Evening integration', eyebrow: 'Review · forgive · give thanks',
    intro: 'Let the day settle. Nothing needs to be perfect — only seen with kindness.',
    steps: ['review', 'forgive', 'gratitude', 'learned'],
    win: 'You closed the day with awareness and kindness. That is how a practice becomes a way of life.',
  },
};

const STEP = {
  attention: { prompt: 'What am I giving my attention to?', hint: 'Right now — a worry, a screen, a task, a conversation, a memory?', placeholder: 'My attention is on…' },
  loveFear: { prompt: 'Is it serving love or fear?', hint: 'No judgment either way. Just honest noticing.' },
  breath: { prompt: 'Three breaths to return', hint: 'Let each exhale bring your attention home to this moment.' },
  feeling: { prompt: 'What am I feeling?', hint: 'Choose any that fit, and how strongly.' },
  believing: { prompt: 'What am I believing right now?', hint: 'About myself, the day, or someone else.', placeholder: 'I believe…' },
  carrying: { prompt: 'What am I carrying?', hint: 'Something unspoken, unfinished, or not even mine.', placeholder: 'I am carrying…' },
  force: { prompt: 'What am I trying to force or manipulate?', hint: 'An outcome, a person\'s opinion, a timeline…', placeholder: 'I am trying to make…' },
  mine: { prompt: 'What is actually mine to do?', hint: 'One or two concrete things within your power.', placeholder: 'Mine to do is…' },
  release: { prompt: 'What can I release?', hint: 'Name it, then open your hands.', placeholder: 'I release…' },
  review: { prompt: 'Today\'s triggers', hint: 'Look back without judgment, as if watching a film about someone you love.' },
  forgive: { prompt: 'Forgiveness', hint: 'Forgiveness is letting go of carrying it — it is not excusing harm, and it does not require reconnecting with anyone.' },
  gratitude: { prompt: 'What am I grateful for today?', hint: 'Something small counts.', placeholder: 'I am grateful for…' },
  learned: { prompt: 'What did I learn today?', placeholder: 'Today I learned…' },
};

const LOVE_FEAR = [
  { value: 'love', label: 'Love' }, { value: 'fear', label: 'Fear' }, { value: 'both', label: 'A bit of both' }, { value: 'unsure', label: 'Not sure' },
];
const LF_NOTE = {
  love: 'Beautiful. Let yourself enjoy that for a moment — and keep going.',
  fear: 'Thank you for noticing. You do not have to fight it. Simply let your next breath bring your attention back here.',
  both: 'Very honest. Most moments hold both. You can choose which one to feed.',
  unsure: 'That is fine. Noticing is enough for now.',
};

function OpenHands({ open, onOpen }) {
  return (
    <div className="fl-center">
      <svg className={`fl-hands ${open ? 'open' : ''}`} viewBox="0 0 180 140" aria-hidden="true">
        <circle className="fl-mote" cx="90" cy="70" r="5" fill="#f6dfa4" />
        <circle className="fl-mote" cx="76" cy="78" r="3.5" fill="#e8c77a" />
        <circle className="fl-mote" cx="104" cy="76" r="3" fill="#fff8e1" />
        <g fill="none" stroke="#e8c77a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path className="fl-hand l" d="M88 120 C70 118 52 108 44 92 C40 84 46 80 52 86 L60 94 L54 64 C52 56 62 54 64 62 L70 86 L68 56 C68 48 78 48 78 56 L80 86 L82 60 C82 52 91 52 91 60 L88 120Z" />
          <path className="fl-hand r" d="M92 120 C110 118 128 108 136 92 C140 84 134 80 128 86 L120 94 L126 64 C128 56 118 54 116 62 L110 86 L112 56 C112 48 102 48 102 56 L100 86 L98 60 C98 52 89 52 89 60 L92 120Z" />
        </g>
      </svg>
      <Button variant={open ? 'soft' : 'primary'} block disabled={open} onClick={() => { buzz(30); onOpen(); }}>
        {open ? 'Released' : 'Open my hands'}
      </Button>
      {open && <p className="gold" style={{ marginTop: 10 }}>Let it go — or simply let it be.</p>}
    </div>
  );
}

export default function Checkin({ params = {} }) {
  const id = CHECKINS[params.id] ? params.id : 'awareness';
  const C = CHECKINS[id];
  const journal = useStore((s) => s.journal);
  const [stage, setStage] = useState('intro');
  const [i, setI] = useState(0);
  const [a, setA] = useState({});
  const [saved, setSaved] = useState(false);
  const started = useRef(Date.now());
  const recorded = useRef(false);
  const set = (patch) => setA((x) => ({ ...x, ...patch }));
  const text = Object.values(a).filter((v) => typeof v === 'string').join('. ');

  const today = todayKey();
  const todays = journal.filter((e) => e.at && todayKey(new Date(e.at)) === today);

  const complete = () => {
    if (recorded.current) return;
    recorded.current = true;
    const minutes = Math.max(1, Math.round((Date.now() - started.current) / 60000));
    addCompletion({ type: 'checkin', ref: id, title: C.title, minutes, before: a.intensity ?? null });
    if (id === 'inventory' && a.feeling?.length) addMood(a.feeling[0], a.feeling.join(', '));
    if (params.slotId) markSlot(params.slotId, { done: true, at: new Date().toISOString() });
  };

  if (stage === 'intro') {
    return (
      <Screen title={C.title}>
        <Card glow>
          <Eyebrow>{C.eyebrow}</Eyebrow>
          <p className="lead">{C.intro}</p>
          <p className="muted small">{C.steps.length} short prompts · about {id === 'evening' ? 3 : 1}–{id === 'evening' ? 5 : 2} minutes. Skip anything you like.</p>
        </Card>
        <div className="fl-actions"><Button onClick={() => { buzz(); started.current = Date.now(); setStage('q'); }}>Begin</Button></div>
      </Screen>
    );
  }

  if (stage === 'done') {
    const save = () => {
      const intention = a.when || a.will ? `Next time I notice ${a.when || '___'}, I will ${a.will || '___'}.` : '';
      const base = { source: 'checkin', title: C.title, notes: intention };
      const map = {
        awareness: { thought: a.attention || '', belief: a.loveFear ? `Serving: ${a.loveFear}` : '' },
        inventory: { emotion: (a.feeling || []).join(', '), belief: a.believing || '', attachment: a.carrying || '', intensityBefore: a.intensity ?? null },
        control: { attachment: a.force || '', response: a.mine || '', loving: a.release || '' },
        evening: { trigger: a.review || '', loving: [a.forgiveSelf && `I forgive myself for ${a.forgiveSelf}`, a.forgiveOther && `I release ${a.forgiveOther}`].filter(Boolean).join('. '), gratitude: a.gratitude || '', lesson: a.learned || '' },
      };
      addJournal({ ...base, ...map[id], patterns: detectPatterns(text) });
      setSaved(true); toast('Saved to your journal');
    };
    return (
      <Screen title={C.title}>
        <Card glow className="fl-celebrate">
          <div className="fl-spark" aria-hidden="true" />
          <h2>Well done.</h2>
          <p>{C.win}</p>
          <p className="muted small">Every return counts — there is no such thing as falling behind here.</p>
        </Card>
        <Card>
          <Eyebrow>Plant a seed for next time</Eyebrow>
          <p className="small muted">A simple "when… then…" plan makes a new response far more likely to happen on its own.</p>
          <Field single label="Next time I notice…" value={a.when} placeholder="my jaw tightening / that old thought" onChange={(v) => set({ when: v })} />
          <Field single label="I will…" value={a.will} placeholder="take one slow breath and soften my shoulders" onChange={(v) => set({ will: v })} />
          {(a.when || a.will) && <p className="quote small" style={{ margin: 0 }}>Next time I notice {a.when || '___'}, I will {a.will || '___'}.</p>}
        </Card>
        <SafetyNotice text={text} />
        <div className="fl-actions">
          <Button variant="ghost" onClick={() => back()}>Done</Button>
          <Button onClick={save} disabled={saved}>{saved ? 'Saved ✓' : 'Save to journal'}</Button>
        </div>
      </Screen>
    );
  }

  const key = C.steps[i];
  const S = STEP[key];
  const last = i === C.steps.length - 1;
  const step = (d) => {
    buzz();
    if (d > 0 && last) { complete(); setStage('done'); return; }
    setI(Math.max(0, i + d));
    requestAnimationFrame(() => document.querySelector('.scroll')?.scrollTo({ top: 0 }));
  };

  let body;
  if (key === 'loveFear') {
    body = (
      <>
        {a.attention && <p className="quote small">{a.attention}</p>}
        <Chips options={LOVE_FEAR} value={a.loveFear} onChange={(v) => set({ loveFear: v })} />
        {a.loveFear && <p className="gold" style={{ marginTop: 14 }}>{LF_NOTE[a.loveFear]}</p>}
      </>
    );
  } else if (key === 'breath') {
    body = <BreathGuide cycles={3} inhale={4} exhale={6} onDone={() => set({ breathed: true })} />;
  } else if (key === 'feeling') {
    body = (
      <>
        <Chips multi options={FEELINGS} value={a.feeling || []} onChange={(v) => set({ feeling: v })} />
        <div className="spacer" />
        <Intensity label="How strongly" value={a.intensity} onChange={(v) => set({ intensity: v })} />
      </>
    );
  } else if (key === 'release') {
    body = (
      <>
        <Field key={key} autoFocus value={a.release} placeholder={S.placeholder} onChange={(v) => set({ release: v })} />
        <OpenHands open={!!a.opened} onOpen={() => set({ opened: true })} />
      </>
    );
  } else if (key === 'review') {
    body = (
      <>
        {todays.length ? (
          <Card>
            <Eyebrow>From your journal today</Eyebrow>
            <ul className="fl-list">
              {todays.slice(0, 6).map((e) => (
                <li key={e.id}>
                  <span className="muted small">{fmtTime(e.at)}{e.emotion ? ` · ${e.emotion}` : ''}</span>
                  <span className="block">{e.trigger || e.thought || e.title || 'Entry'}</span>
                </li>
              ))}
            </ul>
          </Card>
        ) : <p className="muted">No triggers were recorded today. Was there a moment that stirred you, even briefly?</p>}
        <Field key={key} label="What do I notice, looking back?" value={a.review} placeholder="The moment that stirred me most was…" onChange={(v) => set({ review: v })} />
      </>
    );
  } else if (key === 'forgive') {
    body = (
      <>
        <Field key="fs" autoFocus label="I forgive myself for…" value={a.forgiveSelf} placeholder="not being patient when I was tired" onChange={(v) => set({ forgiveSelf: v })} />
        <Field key="fo" label="I release (someone else) from…" value={a.forgiveOther} placeholder="the weight I have been carrying about…" onChange={(v) => set({ forgiveOther: v })} />
        <p className="notice small">Forgiveness does not mean what happened was okay, and it never means accepting continued harm. It means you stop carrying it inside.</p>
      </>
    );
  } else {
    body = <Field key={key} autoFocus value={a[key]} placeholder={S.placeholder} onChange={(v) => set({ [key]: v })} />;
  }

  return (
    <Screen title={C.title}>
      <div className="fl-wrap">
        <Progress step={i} total={C.steps.length} />
        <SafetyNotice text={text} />
        <div className="fl-q fl-grow" key={key}>
          <h2 className="fl-prompt">{S.prompt}</h2>
          {S.hint && <p className="fl-hint">{S.hint}</p>}
          {body}
        </div>
        <FlowActions onBack={i > 0 ? () => step(-1) : undefined} onNext={() => step(1)} nextLabel={last ? 'Finish' : 'Next'}
          onSkip={!last ? () => step(1) : undefined} skipLabel="Skip" />
        {id !== 'evening' && <div className="fl-center"><button type="button" className="fl-skip" onClick={() => go('triggered', { mode: 'quick' })}>Feeling triggered? Take a 60-second reset</button></div>}
      </div>
    </Screen>
  );
}
