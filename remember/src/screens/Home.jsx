// Home — the sanctuary. Sphere, today's teaching, intention, state, schedule and progress.
import { useMemo, useState } from 'react';
import { SIM_ART } from '../lib/art.js';
import { createPortal } from 'react-dom';
import { useStore, setIntention, addMood, todayKey } from '../store.js';
import { go } from '../nav.js';
import { Screen, Card, Button, Eyebrow, Field, Chips, Sheet, SpeakButton, toast, fmtTime } from '../components/ui.jsx';
import Sphere from '../components/Sphere.jsx';
import { slotsForToday, nextSlot, runAction, fmtClock } from '../lib/schedule.js';
import { getDailyTeaching, INTENTIONS } from '../content/teachings.js';
import '../components/visuals.css';
import './Home.css';

const MOODS = ['peaceful', 'grateful', 'open', 'tired', 'anxious', 'tender', 'frustrated', 'heavy'];
const WHISPERS = ['You are here.', 'Breathe. Nothing to fix right now.', 'You are the sky, not the weather.', 'Notice the one who notices.', 'Love does not require the cloud to leave.'];
const TYPE_LABEL = {
  triggered: "I'm Triggered", fiveas: "The Five A's", simulator: 'Consciousness Simulator', meditation: 'Meditation',
  program: '30-day program', mirror: 'Relationship mirror', declaration: 'Daily declaration', checkin: 'Check-in',
  council: 'Inner council', remember: 'Remember Who I Am', companion: 'Companion',
};

function greeting(h) {
  if (h < 5) return 'Peaceful night';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 22) return 'Good evening';
  return 'Peaceful night';
}

function teachingParts(t) {
  if (!t) return { title: '', text: '' };
  if (typeof t === 'string') return { title: '', text: t };
  return {
    title: t.title || t.heading || '',
    text: t.text || t.body || t.teaching || t.content || '',
    source: t.lens || t.source || '',
    practice: t.practice || t.reflection || t.prompt || '',
  };
}

export default function Home() {
  const state = useStore();
  const { profile, schedule, completions, intentions, moods } = state;
  const now = new Date();
  const today = todayKey(now);
  const [sheet, setSheet] = useState(false);
  const [draft, setDraft] = useState('');
  const [whisper, setWhisper] = useState(0);

  const teaching = useMemo(() => {
    try { return teachingParts(getDailyTeaching(now)); } catch { return teachingParts(null); }
  }, [today]); // eslint-disable-line
  const intention = intentions[today] || '';
  const todayMood = [...moods].reverse().find((m) => todayKey(new Date(m.at)) === today)?.state || null;
  const doneToday = completions.filter((c) => todayKey(new Date(c.at)) === today);
  const enabled = schedule.filter((s) => s.enabled).length || 1;
  const pct = Math.min(1, doneToday.length / enabled);
  const slots = slotsForToday(state, now);
  const morning = slots.find((s) => s.id === 'morning') || schedule.find((s) => s.id === 'morning');
  const nxt = nextSlot(state, now);
  const rest = slots.filter((x) => !x.done && !x.skipped && x.id !== 'morning');
  const next = nxt && nxt.id === 'morning' && !morning?.done ? (rest.find((x) => x.status === 'due') || rest.find((x) => x.status === 'upcoming') || null) : nxt;
  const suggestions = Array.isArray(INTENTIONS) ? INTENTIONS.map((x) => (typeof x === 'string' ? x : x.text || x.label)).filter(Boolean).slice(0, 8) : [];

  const openIntent = () => { setDraft(intention); setSheet(true); };
  const saveIntent = () => { setIntention(draft.trim()); setSheet(false); toast(draft.trim() ? 'Intention set for today' : 'Intention cleared'); };

  const gear = (
    <button className="icon-btn" aria-label="Settings" onClick={() => go('settings')}>
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
      </svg>
    </button>
  );

  const C = 2 * Math.PI * 40;

  return (
    <Screen back={false} right={gear}>
      <div className="hm-greet">
        <h1>{greeting(now.getHours())}{profile.name ? `, ${profile.name}` : ''}</h1>
        <p className="muted small">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>

      <div className="hm-sphere">
        <div className="hm-orb-wrap">
          <img className="hm-corona" src={SIM_ART.corona} alt="" aria-hidden="true" />
          <Sphere size={210} onTap={() => setWhisper((w) => w + 1)} label="Sphere of awareness. Touch to receive a reminder." />
        </div>
        <p className="hm-whisper vx-fade" key={whisper} aria-live="polite">{WHISPERS[whisper % WHISPERS.length]}</p>
      </div>

      <div className="hm-actions">
        <Button variant="urgent" block onClick={() => go('triggered')}>I'm Triggered</Button>
        <button className="vx-glow-btn" onClick={() => go('remember')}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" opacity=".9" /><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".5" /></svg>
          Remember Who I Am
        </button>
      </div>

      {(teaching.text || teaching.title) && (
        <Card glow>
          <Eyebrow>Today's teaching</Eyebrow>
          {teaching.title && <h2 className="hm-teach-title">{teaching.title}</h2>}
          <p className="hm-teach-text">{teaching.text}</p>
          {teaching.practice && <p className="muted small">{teaching.practice}</p>}
          <div className="hm-teach-foot">
            {teaching.source ? <span className="badge">{teaching.source}</span> : <span />}
            <SpeakButton text={[teaching.title, teaching.text, teaching.practice].filter(Boolean).join('. ')} />
          </div>
        </Card>
      )}

      <Card onClick={openIntent} aria-label="Edit today's intention">
        <div className="row-between"><Eyebrow>Today's intention</Eyebrow><span className="muted tiny">{intention ? 'Edit' : 'Set'}</span></div>
        <p className={`hm-intent ${intention ? '' : 'empty'}`}>{intention || 'Tap to choose how you want to meet today.'}</p>
      </Card>

      <Card>
        <Eyebrow>Current emotional state</Eyebrow>
        <Chips options={MOODS} value={todayMood} onChange={(v) => { if (v) { addMood(v); toast(`Noticed: ${v}. All of it is welcome here.`); } }} />
      </Card>

      {morning && (
        <Card onClick={() => runAction(morning.action, morning.id)}>
          <div className="hm-slot">
            <span className={`hm-slot-time ${morning.status === 'due' ? 'due' : ''}`}>{morning.done ? '✓ Done' : fmtClock(morning.time)}</span>
            <div className="grow"><Eyebrow>Morning practice</Eyebrow><h3>{morning.title}</h3><p className="muted small">{morning.desc}</p></div>
            <span className="chev" aria-hidden="true">›</span>
          </div>
        </Card>
      )}

      <Card onClick={next ? () => runAction(next.action, next.id) : () => go('schedule')}>
        <div className="hm-slot">
          <span className={`hm-slot-time ${next?.status === 'due' ? 'due' : ''}`}>{next ? (next.status === 'due' ? 'Now' : fmtClock(next.time)) : '✦'}</span>
          <div className="grow">
            <Eyebrow>Next practice</Eyebrow>
            {next ? <><h3>{next.title}</h3><p className="muted small">{next.desc}</p></>
              : <p className="muted small">Today's rhythm is complete. Rest in what you are.</p>}
          </div>
          <span className="chev" aria-hidden="true">›</span>
        </div>
      </Card>

      <Card>
        <Eyebrow>Today</Eyebrow>
        <div className="hm-prog">
          <div className="hm-ring" role="img" aria-label={`${doneToday.length} of ${enabled} practices today`}>
            <svg viewBox="0 0 92 92" width="92" height="92">
              <defs><linearGradient id="hmg" x1="0" x2="1"><stop offset="0" stopColor="#f6dfa4" /><stop offset="1" stopColor="#b8913f" /></linearGradient></defs>
              <circle cx="46" cy="46" r="40" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
              <circle cx="46" cy="46" r="40" fill="none" stroke="url(#hmg)" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ filter: 'drop-shadow(0 0 6px rgba(232,199,122,.5))' }} />
            </svg>
            <span className="hm-ring-num"><span><b>{doneToday.length}</b><span className="muted tiny">of {enabled}</span></span></span>
          </div>
          {doneToday.length ? (
            <ul className="hm-done">
              {doneToday.slice(-5).reverse().map((c) => (
                <li key={c.id}><span>{c.title || TYPE_LABEL[c.type] || c.type}</span><span className="t">{fmtTime(c.at)}</span></li>
              ))}
            </ul>
          ) : <p className="muted small" style={{ margin: 0 }}>Each practice you return to is a moment of remembering. No pressure, just invitation.</p>}
        </div>
      </Card>

      {createPortal(<Sheet open={sheet} onClose={() => setSheet(false)} title="Today's intention">
        <Field single value={draft} onChange={setDraft} placeholder="Today I choose…" />
        {suggestions.length > 0 && <div className="hm-sugg"><Chips options={suggestions} value={draft} onChange={(v) => setDraft(v || '')} /></div>}
        <Button block onClick={saveIntent}>Save intention</Button>
      </Sheet>, document.body)}
    </Screen>
  );
}
