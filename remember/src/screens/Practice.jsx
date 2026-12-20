import { Screen, Card, Eyebrow } from '../components/ui.jsx';
import { go } from '../nav.js';
import { useStore } from '../store.js';
import { buzz } from '../lib/haptics.js';
import './Practice.css';

const I = {
  program: <><circle cx="12" cy="12" r="8.5" opacity=".4" /><path d="M12 3.5a8.5 8.5 0 018.5 8.5" /><circle cx="12" cy="12" r="2.2" /></>,
  meditation: <><circle cx="12" cy="7" r="2.6" /><path d="M5 19c1.5-4 4-5.5 7-5.5s5.5 1.5 7 5.5M3.5 19h17" /></>,
  fiveas: <><path d="M12 3l2.1 6.4H21l-5.5 4 2.1 6.4L12 15.8l-5.6 4 2.1-6.4-5.5-4h6.9z" /></>,
  declaration: <><path d="M6 4h12v16H6z" opacity=".5" /><path d="M9 9h6M9 13h6M9 17h3" /></>,
  schedule: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
  remember: <><circle cx="12" cy="12" r="3.2" /><circle cx="12" cy="12" r="6.5" opacity=".55" /><circle cx="12" cy="12" r="9.5" opacity=".25" /></>,
  learn: <><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" /><path d="M12 6v13.5" /></>,
};
export function Icon({ name, size = 26 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[name]}</svg>
  );
}

const CHECKINS = [
  { id: 'awareness', label: 'Awareness', hint: 'Where is my attention?' },
  { id: 'inventory', label: 'Emotional inventory', hint: 'What am I carrying?' },
  { id: 'control', label: 'Release control', hint: 'What am I forcing?' },
  { id: 'evening', label: 'Evening integration', hint: 'Review and forgive' },
];

export default function Practice() {
  const program = useStore((s) => s.program);
  const doneCount = Object.keys(program.completed || {}).length;
  const day = Math.min(30, Math.max(1, program.currentDay || 1));
  const started = !!program.startedAt || doneCount > 0;
  const finished = doneCount >= 30;

  return (
    <Screen title="Practice" back={false}>
      <p className="muted pr-intro">Small, sincere returns to awareness. Choose what feels right for this moment.</p>

      <Card glow className="pr-program" onClick={() => go('program')}>
        <div className="pr-program-ring" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="64" height="64">
            <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(232,199,122,.15)" strokeWidth="3" />
            {doneCount > 0 && <circle cx="32" cy="32" r="27" fill="none" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round"
              strokeDasharray={`${(doneCount / 30) * 169.6} 169.6`} transform="rotate(-90 32 32)" />}
          </svg>
          <span className="pr-program-day serif">{finished ? '✓' : day}</span>
        </div>
        <div className="pr-grow">
          <Eyebrow>30-Day Training</Eyebrow>
          <h3>{finished ? 'Training complete — revisit any day' : started ? `Continue with Day ${day}` : 'Begin Day 1'}</h3>
          <p className="muted small">{doneCount} of 30 days explored · go at your own pace</p>
        </div>
      </Card>

      <div className="pr-grid">
        <Tile icon="meditation" title="Guided Meditations" desc="Short and extended sessions" onClick={() => go('meditations')} />
        <Tile icon="fiveas" title="The Five A's" desc="A loving way through a thought" onClick={() => go('fiveas')} />
        <Tile icon="declaration" title="Daily Declaration" desc="Set the tone of your day" onClick={() => go('declaration')} />
        <Tile icon="schedule" title="Daily Schedule" desc="Rhythm and reminders" onClick={() => go('schedule')} />
      </div>

      <Eyebrow>Quick check-ins</Eyebrow>
      <div className="pr-checkins" role="list">
        {CHECKINS.map((c) => (
          <button key={c.id} role="listitem" className="pr-checkin" onClick={() => { buzz(); go('checkin', { id: c.id }); }}>
            <span className="pr-checkin-dot" aria-hidden="true" />
            <span className="pr-checkin-label">{c.label}</span>
            <span className="muted tiny">{c.hint}</span>
          </button>
        ))}
      </div>

      <Card className="pr-row" onClick={() => go('remember')}>
        <span className="pr-icon"><Icon name="remember" /></span>
        <span className="pr-grow"><h3>Remember Who I Am</h3><span className="muted small">A quiet return to the awareness beneath it all</span></span>
        <span className="chev" aria-hidden="true">›</span>
      </Card>
      <Card className="pr-row" onClick={() => go('learn')}>
        <span className="pr-icon"><Icon name="learn" /></span>
        <span className="pr-grow"><h3>Understanding</h3><span className="muted small">The ideas behind the practice, in plain words</span></span>
        <span className="chev" aria-hidden="true">›</span>
      </Card>
    </Screen>
  );
}

function Tile({ icon, title, desc, onClick }) {
  return (
    <Card className="pr-tile" onClick={onClick}>
      <span className="pr-icon"><Icon name={icon} /></span>
      <h3>{title}</h3>
      <p className="muted small">{desc}</p>
    </Card>
  );
}
