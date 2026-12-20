import { useState } from 'react';
import { Screen, Card, Button, Eyebrow, Sheet } from '../components/ui.jsx';
import { go } from '../nav.js';
import './Transform.css';

const I = {
  sim: <><circle cx="12" cy="12" r="3" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" opacity=".7" /></>,
  mirror: <><ellipse cx="12" cy="10" rx="6" ry="7.5" /><path d="M12 17.5V21M8.5 21h7" /><path d="M9.5 7.5c.8-1 1.6-1.4 2.5-1.5" opacity=".6" /></>,
  companions: <><circle cx="8" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><path d="M2.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M10.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5" opacity=".75" /></>,
  council: <><circle cx="12" cy="12" r="2.5" /><circle cx="12" cy="4.5" r="1.6" /><circle cx="19.2" cy="9.5" r="1.6" /><circle cx="16.5" cy="18" r="1.6" /><circle cx="7.5" cy="18" r="1.6" /><circle cx="4.8" cy="9.5" r="1.6" /></>,
  responses: <><path d="M4 12h16M12 4v16" opacity=".5" /><circle cx="12" cy="12" r="7" /></>,
  question: <><path d="M9.2 9a2.9 2.9 0 115 2c-.9.8-2.2 1.4-2.2 3" /><circle cx="12" cy="18" r=".6" fill="currentColor" /><circle cx="12" cy="12" r="9.5" opacity=".35" /></>,
  tensions: <><path d="M4 8h10M10 16h10" /><path d="M14 5l3 3-3 3M10 13l-3 3 3 3" opacity=".7" /></>,
};
function Icon({ name }) {
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[name]}</svg>;
}

const TOOLS = [
  { icon: 'sim', title: 'Consciousness Simulator', desc: 'Watch how each response shapes a thought', to: ['simulator'] },
  { icon: 'mirror', title: 'Relationship Mirror', desc: 'What another person reveals in you', to: ['mirror'] },
  { icon: 'companions', title: 'Spiritual Companions', desc: 'Gentle guides for a hard moment', to: ['companions'] },
  { icon: 'council', title: 'Council of Wisdom', desc: 'Hear several perspectives at once', to: ['council'] },
];
const LEARN = [
  { icon: 'responses', title: 'The Four Responses', desc: 'Attachment, resistance, suppression, healing', to: ['learn', { section: 'responses' }] },
  { icon: 'question', title: 'The Central Question', desc: 'Loving without identifying', to: ['learn', { section: 'question' }] },
  { icon: 'tensions', title: 'Honest Contradictions', desc: 'Oneness, boundaries and discernment', to: ['learn', { section: 'tensions' }] },
];

export default function Transform() {
  const [open, setOpen] = useState(false);
  return (
    <Screen title="Transform" back={false}>
      <section className="tf-urgent">
        <div className="tf-halo" aria-hidden="true" />
        <p className="lead tf-urgent-lead">Something just stirred you?</p>
        <p className="muted small">You are not the storm. You are the one who notices it.</p>
        <Button variant="urgent" block onClick={() => setOpen(true)}>I'm Triggered</Button>
      </section>

      <Eyebrow>Tools for transformation</Eyebrow>
      {TOOLS.map((t) => <Row key={t.title} {...t} />)}

      <Eyebrow>Understanding</Eyebrow>
      {LEARN.map((t) => <Row key={t.title} {...t} />)}

      <Sheet open={open} onClose={() => setOpen(false)} title="Take a breath first">
        <p className="muted center">Choose what you have room for right now.</p>
        <div className="stack">
          <Card glow className="tf-choice" onClick={() => { setOpen(false); go('triggered', { mode: 'quick' }); }}>
            <h3>60-second reset</h3>
            <p className="muted small">Breathe, name it, and come back to yourself.</p>
          </Card>
          <Card className="tf-choice" onClick={() => { setOpen(false); go('triggered', { mode: 'deep' }); }}>
            <h3>Guided inquiry</h3>
            <p className="muted small">Gently look at the belief and fear beneath the reaction.</p>
          </Card>
          <p className="muted tiny center">If you are in danger, please reach out for help (988 in the US, or your local emergency number).</p>
        </div>
      </Sheet>
    </Screen>
  );
}

function Row({ icon, title, desc, to }) {
  return (
    <Card className="tf-row" onClick={() => go(...to)}>
      <span className="tf-icon"><Icon name={icon} /></span>
      <span className="tf-grow"><h3>{title}</h3><span className="muted small">{desc}</span></span>
      <span className="chev" aria-hidden="true">›</span>
    </Card>
  );
}
