import { useRef, useState } from 'react';
import { Screen, Card, Button, Eyebrow, Field, Toggle, Sheet, toast } from '../components/ui.jsx';
import { go } from '../nav.js';
import { useStore, update, setSetting, exportAll, importAll, wipeAll, download, todayKey } from '../store.js';
import { speak, stopSpeaking, ttsSupported } from '../lib/speech.js';
import './Settings.css';

export default function Settings() {
  const profile = useStore((s) => s.profile);
  const st = useStore((s) => s.settings);
  const fileRef = useRef(null);
  const [wipeOpen, setWipeOpen] = useState(false);
  const [wipeText, setWipeText] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const testConnection = async () => {
    if (!st.aiEndpoint) { setTestResult({ ok: false, msg: 'Add your endpoint URL first.' }); return; }
    setTesting(true); setTestResult(null);
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
    try {
      // Prefer the proxy's /health route (see server/README.md); fall back to a tiny POST ping.
      let res = null;
      try { res = await fetch(new URL('/health', st.aiEndpoint).toString(), { signal: ctl.signal }); } catch (e) { if (e?.name === 'AbortError') throw e; }
      if (res && res.ok) {
        const j = await res.json().catch(() => ({}));
        setTestResult(j.keyConfigured === false
          ? { ok: false, msg: 'Your server answered, but no API key is configured on it yet.' }
          : { ok: true, msg: `Connected${j.model ? ` (model ${j.model})` : ''}. Your endpoint is reachable.` });
      } else {
        res = await fetch(st.aiEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ping: true }), signal: ctl.signal });
        setTestResult(res.status < 500 && res.status !== 404
          ? { ok: true, msg: 'Your endpoint is reachable.' }
          : { ok: false, msg: `The endpoint answered with status ${res.status}. Check its setup.` });
      }
    } catch (e) {
      setTestResult({ ok: false, msg: e?.name === 'AbortError' ? 'No answer within 8 seconds.' : 'Could not reach the endpoint (network or CORS).' });
    } finally { clearTimeout(t); setTesting(false); }
  };

  const onImport = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    try { importAll(await f.text()); toast('Backup restored'); }
    catch (err) { toast(err?.message || 'That file could not be read'); }
  };

  return (
    <Screen title="Settings">
      <Eyebrow>Profile</Eyebrow>
      <Card>
        <Field single label="Your name (optional)" value={profile.name} placeholder="How should REMEMBER greet you?"
          onChange={(v) => update((s) => { s.profile.name = v; })} />
      </Card>

      <Eyebrow>Personalization</Eyebrow>
      <Card>
        <label className="field st-slider">
          <span className="field-label">Text size: <strong className="gold">{Math.round((st.textScale || 1) * 100)}%</strong></span>
          <input type="range" className="range" min="0.9" max="1.3" step="0.05" value={st.textScale || 1} aria-label="Text size"
            onChange={(e) => setSetting('textScale', Number(e.target.value))} />
          <span className="range-legend muted small"><span>A</span><span style={{ fontSize: '1.3em' }}>A</span></span>
        </label>
      </Card>

      <Eyebrow>Accessibility</Eyebrow>
      <Card>
        <span className="field-label">Reduced motion</span>
        <div className="st-seg" role="radiogroup" aria-label="Reduced motion">
          {[[null, 'Device default'], [true, 'On'], [false, 'Off']].map(([v, l]) => (
            <button key={l} role="radio" aria-checked={st.reducedMotion === v} className={`st-seg-btn ${st.reducedMotion === v ? 'on' : ''}`} onClick={() => setSetting('reducedMotion', v)}>{l}</button>
          ))}
        </div>
        <Toggle label="Haptics" hint="Gentle vibration on taps, where supported" checked={st.haptics} onChange={(v) => setSetting('haptics', v)} />
      </Card>

      <Eyebrow>Sound & voice</Eyebrow>
      <Card>
        <Toggle label="Ambient sound" hint="A soft, generated drone during the app" checked={st.ambientSound} onChange={(v) => setSetting('ambientSound', v)} />
        <Toggle label="Voice guidance" hint={ttsSupported() ? 'Read practices aloud with your device voice' : 'Not supported in this browser'} checked={st.voiceGuidance} onChange={(v) => setSetting('voiceGuidance', v)} />
        <label className="field st-slider">
          <span className="field-label">Voice pace: <strong className="gold">{(st.voiceRate || 0.9).toFixed(2)}×</strong></span>
          <input type="range" className="range" min="0.6" max="1.2" step="0.05" value={st.voiceRate || 0.9} aria-label="Voice pace" onChange={(e) => setSetting('voiceRate', Number(e.target.value))} />
          <span className="range-legend muted small"><span>slower</span><span>faster</span></span>
        </label>
        <Button variant="ghost" className="btn-small" disabled={!ttsSupported()} onClick={() => { stopSpeaking(); speak('Breathe in slowly. You are the awareness that notices this breath.', { force: true }); }}>Test voice</Button>
      </Card>

      <Eyebrow>Reminders</Eyebrow>
      <Card onClick={() => go('schedule')} className="st-link">
        <span><h3>Daily schedule & reminders</h3><span className="muted small">Times, notifications and calendar export</span></span>
        <span className="chev" aria-hidden="true">›</span>
      </Card>

      <Eyebrow>Live AI companion (optional)</Eyebrow>
      <Card>
        <p className="small muted">Companions work fully offline with built-in reflections. If you run your own small server, they can also answer with a live AI model.</p>
        <Toggle label="Use live AI" checked={st.aiEnabled} onChange={(v) => setSetting('aiEnabled', v)} />
        {st.aiEnabled && (
          <>
            <Field single label="Your endpoint URL" value={st.aiEndpoint} placeholder="https://your-server.example/api/companion" onChange={(v) => setSetting('aiEndpoint', v.trim())} />
            <Toggle label="I consent to sending companion messages"
              hint="When on, the text you type to a companion is sent to this endpoint. Journal entries are never sent."
              checked={st.aiConsent} onChange={(v) => setSetting('aiConsent', v)} />
            <p className="small muted st-note">API keys live only on your own server, never in this app. See <code>server/README.md</code> for setup.</p>
            <Button variant="soft" className="btn-small" disabled={testing} onClick={testConnection}>{testing ? 'Testing…' : 'Test connection'}</Button>
            {testResult && <p className={`small st-result ${testResult.ok ? 'ok' : 'bad'}`} role="status">{testResult.msg}</p>}
          </>
        )}
      </Card>

      <Eyebrow>Privacy & data</Eyebrow>
      <Card>
        <p className="st-privacy"><span className="st-lock" aria-hidden="true">◉</span> All data is stored only on this device. There are no accounts, no analytics and no cloud sync.</p>
        <div className="stack">
          <Button variant="soft" block onClick={() => { download(`remember-backup-${todayKey()}.json`, exportAll()); toast('Backup created'); }}>Export all data (JSON)</Button>
          <Button variant="soft" block onClick={() => fileRef.current?.click()}>Import a backup</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onImport} />
          <Button variant="danger" block onClick={() => { setWipeText(''); setWipeOpen(true); }}>Delete all data</Button>
        </div>
        <p className="muted tiny st-note">Importing replaces what is on this device with the backup's contents.</p>
      </Card>

      <Eyebrow>Install on your phone</Eyebrow>
      <Card>
        <ol className="st-steps small">
          <li><strong>iPhone / iPad:</strong> open in Safari, tap <em>Share</em> → <em>Add to Home Screen</em>.</li>
          <li><strong>Android:</strong> open in Chrome, tap the menu → <em>Install app</em>.</li>
          <li>Once installed, REMEMBER opens full-screen and works offline.</li>
        </ol>
      </Card>

      <Eyebrow>About</Eyebrow>
      <Card className="st-about">
        <p className="lead center">Withdraw your belief, not your love.</p>
        <p className="small">REMEMBER is a sanctuary for noticing your thoughts from the awareness beneath them — meeting each one with love, without identifying with it.</p>
        <p className="small muted">Inspired by A Course in Miracles, A Course in Love, the Law of One, Michael Singer, Eckhart Tolle, Neville Goddard, Byron Katie, nondual teachings and the practice of unconditional love. All writing here is original; these teachers are named only as inspiration.</p>
        <p className="notice notice-warn small">REMEMBER is not a substitute for mental health care. If you are in crisis, call or text <strong>988</strong> (US) or your local emergency number.</p>
      </Card>

      <Sheet open={wipeOpen} onClose={() => setWipeOpen(false)} title="Delete everything?">
        <p className="muted center">Your journal, practice history, schedule and settings will be erased from this device. Consider exporting a backup first.</p>
        <label className="field"><span className="field-label">Type DELETE to confirm</span>
          <input className="input" value={wipeText} onChange={(e) => setWipeText(e.target.value)} autoCapitalize="characters" autoComplete="off" />
        </label>
        <div className="btn-row">
          <Button variant="soft" onClick={() => setWipeOpen(false)}>Cancel</Button>
          <Button variant="danger" disabled={wipeText.trim() !== 'DELETE'} onClick={() => { wipeAll(); try { localStorage.removeItem('remember.notified'); } catch {} setWipeOpen(false); toast('All data deleted'); }}>Delete</Button>
        </div>
      </Sheet>
    </Screen>
  );
}
