import { useEffect, useRef, useState } from 'react';
import { Screen, Card, Button, Field, Eyebrow, Sheet, SpeakButton, toast } from '../components/ui.jsx';
import { useStore, addCompletion, addJournal, markSlot, prefersReducedMotion } from '../store.js';
import { go } from '../nav.js';
import { COMPANIONS, getCompanion } from '../content/companions.js';
import { council } from '../lib/companionEngine.js';
import { aiAvailable, askAI, endpointHost, hasSessionConsent, grantSessionConsent } from '../lib/ai.js';
import { detectPatterns } from '../lib/patterns.js';
import { Orb, CouncilRing, ModeBadge } from './Companions.jsx';
import './Companions.css';

const STAGGER_MS = 900;

export default function Council({ params = {} }) {
  const settings = useStore((s) => s.settings);
  const live = aiAvailable(settings);
  const [situation, setSituation] = useState('');
  const [result, setResult] = useState(null); // { situation, perspectives:[{id,text,source}], synthesis }
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(0);
  const [ask, setAsk] = useState(false);
  const [saved, setSaved] = useState(false);
  const completed = useRef(false);
  const topRef = useRef(null);

  // Staggered reveal: five perspectives, then the synthesis (index 5).
  useEffect(() => {
    if (!result) return;
    if (prefersReducedMotion()) { setShown(6); return; }
    if (shown >= 6) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 250 : STAGGER_MS);
    return () => clearTimeout(t);
  }, [result, shown]);

  useEffect(() => {
    if (result && shown >= 6 && !completed.current) {
      completed.current = true;
      addCompletion({ type: 'council', title: 'Council of Wisdom', minutes: 4 });
      if (params.slotId) markSlot(params.slotId, { done: true, at: new Date().toISOString() });
    }
  }, [result, shown, params.slotId]);

  async function convene(useLive) {
    const s = situation.trim();
    if (!s) return;
    setBusy(true);
    const offline = council(s);
    let perspectives = offline.perspectives.map((p) => ({ ...p, source: 'offline' }));
    let failed = 0;
    if (useLive) {
      const settled = await Promise.allSettled(COMPANIONS.map((c) => askAI({
        companion: c,
        messages: [{ role: 'user', content: `The Council of Wisdom has been convened. Here is my situation:\n\n${s}\n\nOffer your distinct perspective in under 90 words, ending with one question or one small practice.` }],
      })));
      perspectives = perspectives.map((p) => {
        const i = COMPANIONS.findIndex((c) => c.id === p.id);
        const r = settled[i];
        if (r && r.status === 'fulfilled') return { id: p.id, text: r.value, source: 'ai' };
        failed += 1;
        return p;
      });
      if (failed) toast(failed === 5 ? 'Live AI unavailable — the offline council answered.' : `${failed} guide${failed > 1 ? 's' : ''} answered offline.`);
    }
    completed.current = false;
    setSaved(false);
    setShown(0);
    setResult({ situation: s, perspectives, synthesis: offline.synthesis });
    setBusy(false);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }

  function start() {
    if (!situation.trim() || busy) return;
    if (live && !hasSessionConsent()) { setAsk(true); return; }
    convene(live);
  }

  function save() {
    if (!result || saved) return;
    const notes = result.perspectives.map((p) => `${getCompanion(p.id).name}: ${p.text}`).join('\n\n');
    let patterns = [];
    try { patterns = detectPatterns(result.situation) || []; } catch { /* optional */ }
    addJournal({ source: 'council', title: 'Council of Wisdom', trigger: result.situation, lesson: result.synthesis, notes, patterns });
    setSaved(true);
    toast('Saved to your journal');
  }

  function reset() {
    setResult(null); setShown(0); setSituation(''); setSaved(false); completed.current = false;
  }

  return (
    <Screen title="Council of Wisdom" subtitle="Five perspectives, one way forward">
      <div ref={topRef} />
      {!result ? (
        <>
          <div className="cp-council-hero">
            <CouncilRing />
            <p className="lead" style={{ margin: 0 }}>Bring one situation to the circle.</p>
            <p className="muted small">Each guide will see it through their own light. Then their wisdom is woven into one clear next step.</p>
          </div>
          <Field label="What is happening?" value={situation} onChange={setSituation} rows={5}
            placeholder="e.g. My friend cancelled again and I keep telling myself I'm not important to her." />
          <div className="row-between" style={{ marginBottom: 14 }}>
            <span className="muted small">Answers from</span>
            <ModeBadge live={live} />
          </div>
          <Button block onClick={start} disabled={!situation.trim() || busy}>{busy ? 'The council is gathering…' : 'Convene the Council'}</Button>
          {busy && <div className="cp-waiting muted small" role="status">Listening to each guide…</div>}
          <p className="tiny muted" style={{ marginTop: 14 }}>Perspectives are offered for reflection, not as fact or professional advice. If you are in danger, please contact local emergency services.</p>
        </>
      ) : (
        <>
          <Eyebrow>Your situation</Eyebrow>
          <p className="cp-situation">“{result.situation}”</p>

          {result.perspectives.slice(0, Math.min(shown, 5)).map((p) => {
            const c = getCompanion(p.id);
            return (
              <Card key={p.id} className="cp-persp" style={{ '--c': c.color }}>
                <div className="cp-persp-head">
                  <Orb c={c} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3>{c.name}</h3>
                    <span className="tiny muted">{c.inspiredBy}</span>
                  </div>
                  {p.source === 'ai' ? <span className="badge badge-ai">Live AI</span> : <span className="badge badge-offline">Offline</span>}
                </div>
                <p>{p.text}</p>
              </Card>
            );
          })}

          {shown < 6 && <div className="cp-waiting muted small" role="status">The council is speaking…</div>}

          {shown >= 6 && (
            <>
              <Card glow className="cp-synth">
                <Eyebrow>The Council’s synthesis</Eyebrow>
                <p className="lead" style={{ fontSize: '1.08em' }}>{result.synthesis}</p>
                <div className="row" style={{ marginTop: 10 }}>
                  <span className="badge badge-offline">Offline guide · prewritten</span>
                  <SpeakButton text={result.synthesis} label="Listen" />
                </div>
              </Card>
              <div className="cp-actions btn-row">
                <Button variant={saved ? 'soft' : 'primary'} onClick={save} disabled={saved}>{saved ? 'Saved ✓' : 'Save to journal'}</Button>
                <Button variant="ghost" onClick={reset}>New situation</Button>
              </div>
              <p className="center" style={{ marginTop: 12 }}>
                <button className="btn btn-ghost btn-small" onClick={() => go('companions')}>Talk with one guide</button>
              </p>
            </>
          )}
        </>
      )}

      <Sheet open={ask} onClose={() => setAsk(false)} title="Send to live AI?">
        <p>Your message will be sent to <strong>{endpointHost(settings)}</strong>. Continue?</p>
        <p className="muted small">Your situation is sent once to each of the five guides through your endpoint. We will not ask again this session. Or let the offline council answer — then nothing leaves this device.</p>
        <div className="stack">
          <Button block onClick={() => { setAsk(false); grantSessionConsent(); convene(true); }}>Continue with live AI</Button>
          <Button block variant="soft" onClick={() => { setAsk(false); convene(false); }}>Use the offline council</Button>
        </div>
      </Sheet>
    </Screen>
  );
}
