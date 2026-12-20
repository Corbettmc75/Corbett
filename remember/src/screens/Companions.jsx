import { Screen, Card, Eyebrow } from '../components/ui.jsx';
import { go } from '../nav.js';
import { useStore } from '../store.js';
import { COMPANIONS } from '../content/companions.js';
import { aiAvailable, endpointHost } from '../lib/ai.js';
import { CompanionEmblem } from '../components/Emblems.jsx';
import './Companions.css';

export function Orb({ c, size = '' }) {
  return (
    <span className={`cp-orb ${size}`} style={{ '--c': c.color }} aria-hidden="true">
      <CompanionEmblem id={c.id} color={c.color} />
    </span>
  );
}

export function CouncilRing() {
  return (
    <span className="cp-council-ring" aria-hidden="true">
      <span className="cp-spin">
        {COMPANIONS.map((c, i) => <span key={c.id} style={{ '--c': c.color, '--a': `${i * 72}deg` }} />)}
      </span>
    </span>
  );
}

export function ModeBadge({ live }) {
  return live
    ? <span className="badge badge-ai">Live AI</span>
    : <span className="badge badge-offline">Offline guide</span>;
}

export default function Companions() {
  const settings = useStore((s) => s.settings);
  const live = aiAvailable(settings);

  return (
    <Screen title="Spiritual Companions" subtitle="Five guides, one heart">
      <p className="lead cp-intro">Sit with a guide who sees your situation through a particular light. Each one is warm — and honest enough to gently question what you believe.</p>

      <Card glow className="cp-council-card" onClick={() => go('council')} aria-label="Open the Council of Wisdom">
        <div className="cp-council-inner">
          <CouncilRing />
          <div>
            <Eyebrow>All five together</Eyebrow>
            <h3 style={{ margin: '0 0 4px' }}>Council of Wisdom</h3>
            <p className="muted small" style={{ margin: 0 }}>Bring one situation. Hear five perspectives, then one integrated way forward.</p>
          </div>
        </div>
      </Card>

      <Eyebrow>Choose a guide</Eyebrow>
      {COMPANIONS.map((c) => (
        <Card key={c.id} className="cp-card" onClick={() => go('companion', { id: c.id })} style={{ '--c': c.color }} aria-label={`Talk with ${c.name}`}>
          <Orb c={c} />
          <span className="cp-meta">
            <h3>{c.name}</h3>
            <p className="cp-inspired">Inspired by {c.inspiredBy}</p>
            <p className="cp-essence">{c.essence}</p>
          </span>
          <span className="chev" aria-hidden="true">›</span>
        </Card>
      ))}

      <div className="notice cp-mode" role="note">
        <div className="row-between">
          <strong>How the guides answer</strong>
          <ModeBadge live={live} />
        </div>
        {live ? (
          <p className="small" style={{ margin: 0 }}>
            Live AI is on. Your messages go only to <strong>{endpointHost(settings)}</strong>, and you will be asked to confirm before the first one each session. Replies are generated and marked “Live AI”. If it fails, the offline guide answers instead.
          </p>
        ) : (
          <p className="small" style={{ margin: 0 }}>
            Right now the guides answer with prewritten wisdom composed on this device — nothing leaves your phone. You can connect your own live AI in Settings; nothing is ever sent without your consent.
          </p>
        )}
        <p className="tiny muted" style={{ margin: '8px 0 0' }}>The guides are inspired by these teachers, not endorsed by them. Spiritual ideas are offered as perspectives, not facts, and are not a substitute for professional care.</p>
      </div>
    </Screen>
  );
}
