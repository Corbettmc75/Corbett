import { useEffect, useRef, useState } from 'react';
import { Screen, Button, Field, Chips, Sheet, SpeakButton, toast } from '../components/ui.jsx';
import { useStore, update, addCompletion } from '../store.js';
import { getCompanion, STARTER_PROMPTS } from '../content/companions.js';
import { respondOffline } from '../lib/companionEngine.js';
import { aiAvailable, askAI, endpointHost, hasSessionConsent, grantSessionConsent } from '../lib/ai.js';
import { Orb, ModeBadge } from './Companions.jsx';
import './Companions.css';

// Companions already counted as a completed practice in this app session.
const countedThisSession = new Set();

function SourceBadge({ source }) {
  return source === 'ai'
    ? <span className="badge badge-ai">Live AI · generated</span>
    : <span className="badge badge-offline">Offline guide · prewritten</span>;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Companion({ params = {} }) {
  const c = getCompanion(params.id);
  const chat = useStore((s) => s.companionChats?.[c.id]) || [];
  const settings = useStore((s) => s.settings);
  const live = aiAvailable(settings);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [pending, setPending] = useState(null); // text awaiting consent
  const [menu, setMenu] = useState(false);
  const endRef = useRef(null);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  useEffect(() => {
    if (chat.length || typing) endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [chat.length, typing]);

  const append = (msg) => update((s) => {
    s.companionChats = s.companionChats || {};
    s.companionChats[c.id] = [...(s.companionChats[c.id] || []), { at: new Date().toISOString(), ...msg }];
  });

  async function reply(userText, useLive) {
    const prior = chat; // history before this user message
    setTyping(true);
    let msg;
    if (useLive) {
      try {
        const history = [...prior, { role: 'user', text: userText }].slice(-12)
          .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
        const out = await askAI({ companion: c, messages: history });
        msg = { role: 'guide', text: out, source: 'ai' };
      } catch (e) {
        msg = { role: 'guide', text: respondOffline(c.id, userText, prior), source: 'offline', note: `Live AI unavailable (${e.message}) — offline guide answered.` };
      }
    } else {
      await wait(650 + Math.min(900, userText.length * 6));
      msg = { role: 'guide', text: respondOffline(c.id, userText, prior), source: 'offline' };
    }
    append(msg);
    if (alive.current) setTyping(false);
  }

  function send(raw, { forceOffline = false, consented = false } = {}) {
    const t = (raw ?? text).trim();
    if (!t || typing) return;
    if (live && !forceOffline && !consented && !hasSessionConsent()) { setPending(t); return; }
    setText('');
    append({ role: 'user', text: t });
    if (!countedThisSession.has(c.id)) {
      countedThisSession.add(c.id);
      addCompletion({ type: 'companion', ref: c.id, title: c.name, minutes: 3 });
    }
    reply(t, live && !forceOffline);
  }

  function clear() {
    update((s) => { if (s.companionChats) delete s.companionChats[c.id]; });
    setMenu(false);
    toast('Conversation cleared');
  }

  const hasUser = chat.some((m) => m.role === 'user');

  return (
    <Screen
      title={c.name}
      subtitle={`Inspired by ${c.inspiredBy}`}
      right={<button className="icon-btn" aria-label="Conversation options" onClick={() => setMenu(true)}>⋯</button>}
    >
      <div style={{ '--c': c.color }}>
        <div className="cp-head">
          <Orb c={c} size="lg" />
          <p className="cp-essence">{c.essence}</p>
          <p style={{ margin: '8px 0 0' }}><ModeBadge live={live} /></p>
        </div>

        <div className="cp-thread" aria-live="polite">
          <div className="cp-msg cp-msg-guide">
            {c.intro}
            <div className="cp-msg-foot"><SourceBadge source="offline" /><SpeakButton text={c.intro} label="Listen" /></div>
          </div>

          {chat.map((m, i) => m.role === 'user' ? (
            <div key={i} className="cp-msg cp-msg-user">{m.text}</div>
          ) : (
            <div key={i} className="cp-msg cp-msg-guide">
              {m.text}
              <div className="cp-msg-foot">
                <SourceBadge source={m.source} />
                <SpeakButton text={m.text} label="Listen" />
                {m.note && <span className="cp-note block">{m.note}</span>}
              </div>
            </div>
          ))}

          {typing && <div className="cp-typing" role="status" aria-label={`${c.name} is reflecting`}><i /><i /><i /></div>}
          <div ref={endRef} />
        </div>

        {!hasUser && !typing && (
          <div className="cp-starters">
            <p className="muted small" style={{ margin: '10px 0 8px' }}>Not sure where to begin?</p>
            <Chips options={STARTER_PROMPTS} value={null} onChange={(v) => v && send(v)} />
          </div>
        )}

        <form className="cp-composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <Field value={text} onChange={setText} rows={1} placeholder={`Share with ${c.name}…`} />
          <Button type="submit" disabled={!text.trim() || typing} aria-label="Send">Send</Button>
        </form>
      </div>

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Send to live AI?">
        <p>Your message will be sent to <strong>{endpointHost(settings)}</strong>. Continue?</p>
        <p className="muted small">It goes to the endpoint you set in Settings (with the recent conversation for context). We will not ask again this session. You can choose the offline guide instead — then nothing leaves this device.</p>
        <div className="stack">
          <Button block onClick={() => { const t = pending; setPending(null); grantSessionConsent(); send(t, { consented: true }); }}>Continue with live AI</Button>
          <Button block variant="soft" onClick={() => { const t = pending; setPending(null); send(t, { forceOffline: true }); }}>Use offline guide this time</Button>
        </div>
      </Sheet>

      <Sheet open={menu} onClose={() => setMenu(false)} title="Conversation">
        <p className="muted small">Conversations are stored only on this device.</p>
        <div className="stack">
          <Button block variant="danger" onClick={clear} disabled={!chat.length}>Clear conversation</Button>
          <Button block variant="ghost" onClick={() => setMenu(false)}>Close</Button>
        </div>
      </Sheet>
    </Screen>
  );
}
