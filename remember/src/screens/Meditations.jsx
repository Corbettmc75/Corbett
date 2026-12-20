// Guided meditations library: choose a practice and a length.
import { useStore, todayKey } from '../store.js';
import { go } from '../nav.js';
import { Screen, Card, Eyebrow } from '../components/ui.jsx';
import { buzz } from '../lib/haptics.js';
import { MEDITATIONS } from '../content/meditations.js';
import { MED_COVER } from '../lib/art.js';
import { ProceduralCover } from '../components/Emblems.jsx';
import './Meditations.css';


export default function Meditations() {
  const done = useStore((s) => new Set(s.completions.filter((c) => c.type === 'meditation' && todayKey(new Date(c.at)) === todayKey()).map((c) => c.ref)));
  const list = Array.isArray(MEDITATIONS) ? MEDITATIONS : [];
  return (
    <Screen title="Meditations" subtitle="Guided returns to who you are">
      <p className="muted md-intro">Choose a practice. Short versions fit any pause in the day; extended versions go deeper.</p>
      {list.map((m) => (
        <Card key={m.id} className="md-card">
          {done.has(m.id) && <span className="badge md-done">Today ✓</span>}
          <div className="md-cover" aria-hidden="true">
            {MED_COVER[m.id] ? <img src={MED_COVER[m.id]} alt="" loading="lazy" decoding="async" /> : <ProceduralCover visual={m.visual} />}
          </div>
          <div className="md-head">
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
