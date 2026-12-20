// Guided meditations library: choose a practice and a length.
import { useStore, todayKey } from '../store.js';
import { go } from '../nav.js';
import { Screen, Card, Eyebrow } from '../components/ui.jsx';
import { buzz } from '../lib/haptics.js';
import { MEDITATIONS } from '../content/meditations.js';
import './Meditations.css';

const GLYPH = {
  sphere: <><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="9" opacity=".4" /></>,
  ocean: <path d="M2 14c3 0 3-3 6.5-3S12 14 15 14s3.5-3 7-3M2 19c3 0 3-2 6.5-2s3.5 2 6.5 2 3.5-2 7-2" />,
  thought: <path d="M7 17a4 4 0 01-.5-8 5 5 0 019.6-1A4 4 0 0117 17z" />,
  release: <path d="M3 12c3 0 4-5 7-5s2 10 5 10 4-5 6-5" />,
  surrender: <path d="M5 19c8 0 14-6 14-14C11 5 5 11 5 19zm0 0l7-7" />,
  forgive: <><path d="M12 3v18M3 12h18" opacity=".4" /><circle cx="12" cy="12" r="4" /></>,
  oneness: <><circle cx="12" cy="12" r="2.5" /><circle cx="5" cy="7" r="1" /><circle cx="19" cy="7" r="1" /><circle cx="6" cy="18" r="1" /><circle cx="18" cy="17" r="1" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />,
  right: <><circle cx="9" cy="12" r="5.5" /><circle cx="15" cy="12" r="5.5" /></>,
  rest: <><path d="M3 15h18" /><ellipse cx="12" cy="15" rx="5" ry="1.6" opacity=".5" /><ellipse cx="12" cy="15" rx="8.5" ry="3" opacity=".3" /></>,
};

export default function Meditations() {
  const done = useStore((s) => new Set(s.completions.filter((c) => c.type === 'meditation' && todayKey(new Date(c.at)) === todayKey()).map((c) => c.ref)));
  const list = Array.isArray(MEDITATIONS) ? MEDITATIONS : [];
  return (
    <Screen title="Meditations" subtitle="Guided returns to who you are">
      <p className="muted md-intro">Choose a practice. Short versions fit any pause in the day; extended versions go deeper.</p>
      {list.map((m) => (
        <Card key={m.id} className="md-card">
          {done.has(m.id) && <span className="badge md-done">Today ✓</span>}
          <div className="md-head">
            <span className="md-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">{GLYPH[m.visual] || GLYPH.sphere}</svg>
            </span>
            <div>
              {m.theme && <Eyebrow>{m.theme}</Eyebrow>}
              <h3>{m.title}</h3>
              <p className="muted small">{m.subtitle}</p>
            </div>
          </div>
          <div className="md-lengths">
            {['short', 'extended'].map((len) => m[len] && (
              <button key={len} className="md-len" onClick={() => { buzz(); go('meditation', { id: m.id, length: len }); }}
                aria-label={`${m.title}, ${len}, ${m[len].minutes} minutes`}>
                <span>{len === 'short' ? 'Short' : 'Extended'}</span>
                <small>{m[len].minutes} min</small>
              </button>
            ))}
          </div>
        </Card>
      ))}
    </Screen>
  );
}
