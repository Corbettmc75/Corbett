import { useMemo, useState } from 'react';
import { Screen, Field, Intensity, Eyebrow, Button, toast, fmtDateTime } from '../components/ui.jsx';
import { back } from '../nav.js';
import { useStore, addJournal, updateJournal, JOURNAL_FIELDS } from '../store.js';
import { allPatterns, labelFor, detectIds, emotionOptions, entryText } from './Journal.jsx';
import './Journal.css';

const z = (n) => String(n).padStart(2, '0');
const toLocalInput = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
const splitEmotions = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);

export default function JournalEdit({ params = {} }) {
  const existing = useStore((s) => (params.id ? s.journal.find((e) => e.id === params.id) : null));
  const [draft, setDraft] = useState(() => {
    const base = existing || { title: '', ...(params.prefill || {}) };
    return { ...base };
  });
  const [when, setWhen] = useState(() => toLocalInput(existing?.at || new Date().toISOString()));

  // Manual pattern overrides relative to the auto-detected set.
  const initialAuto = useMemo(() => detectIds(entryText(draft)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [manualOn, setManualOn] = useState(() => new Set((draft.patterns || []).filter((p) => !initialAuto.includes(p))));
  const [manualOff, setManualOff] = useState(() => (existing ? new Set(initialAuto.filter((p) => !(existing.patterns || []).includes(p))) : new Set()));

  const auto = useMemo(() => detectIds(entryText(draft)), [draft]);
  const active = useMemo(() => {
    const s = new Set([...auto, ...manualOn]); manualOff.forEach((p) => s.delete(p)); return [...s];
  }, [auto, manualOn, manualOff]);
  const shown = useMemo(() => {
    const ids = new Set([...auto, ...manualOn, ...manualOff]);
    allPatterns().forEach((p) => ids.add(p.id));
    return [...ids];
  }, [auto, manualOn, manualOff]);

  const set = (k) => (v) => setDraft((d) => ({ ...d, [k]: v }));
  const togglePattern = (id) => {
    const on = active.includes(id);
    const nOn = new Set(manualOn); const nOff = new Set(manualOff);
    if (on) { nOn.delete(id); if (auto.includes(id)) nOff.add(id); } else { nOff.delete(id); if (!auto.includes(id)) nOn.add(id); }
    setManualOn(nOn); setManualOff(nOff);
  };
  const emotions = splitEmotions(draft.emotion);
  const toggleEmotion = (em) => {
    const has = emotions.some((x) => x.toLowerCase() === em.toLowerCase());
    set('emotion')((has ? emotions.filter((x) => x.toLowerCase() !== em.toLowerCase()) : [...emotions, em]).join(', '));
  };

  const hasContent = !!entryText(draft).trim();
  const save = () => {
    if (!hasContent) { toast('Write a few words first'); return; }
    const at = when ? new Date(when).toISOString() : new Date().toISOString();
    const payload = { ...draft, patterns: active, at };
    delete payload.id; delete payload.updatedAt;
    if (existing) { updateJournal(existing.id, payload); toast('Entry updated'); }
    else { addJournal({ source: 'manual', ...payload }); toast('Saved to your journal'); }
    back();
  };

  if (params.id && !existing) {
    return <Screen title="Entry"><p className="muted">This entry could not be found.</p></Screen>;
  }

  return (
    <Screen title={existing ? 'Edit entry' : 'New entry'}>
      <div className="jr-edit-when">
        {existing ? (
          <label className="field" style={{ margin: 0, flex: 1 }}>
            <span className="field-label">Date and time</span>
            <input className="input" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </label>
        ) : <span className="muted small">{fmtDateTime(new Date().toISOString())}</span>}
      </div>

      <Field single label="Title (optional)" value={draft.title} onChange={set('title')} placeholder="A few words to remember this by" />

      {JOURNAL_FIELDS.map(([k, label, ph]) => (
        k === 'emotion' ? (
          <div key={k} className="field">
            <span className="field-label">{label}</span>
            <div className="chips" role="group" aria-label="Emotions" style={{ marginBottom: 10 }}>
              {emotionOptions().map((em) => {
                const on = emotions.some((x) => x.toLowerCase() === em.toLowerCase());
                return <button key={em} type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggleEmotion(em)}>{em}</button>;
              })}
            </div>
            <Field single value={draft.emotion} onChange={set('emotion')} placeholder={ph || 'Or describe it in your own words'} />
          </div>
        ) : (
          <Field key={k} label={label} value={draft[k]} onChange={set(k)} placeholder={ph} rows={k === 'trigger' || k === 'thought' ? 3 : 2} />
        )
      ))}

      <Intensity label="Intensity before" value={draft.intensityBefore ?? null} onChange={set('intensityBefore')} />
      <Intensity label="Intensity after" value={draft.intensityAfter ?? null} onChange={set('intensityAfter')} />

      <Eyebrow>Patterns</Eyebrow>
      <p className="muted small">Suggested from what you wrote (marked ✦). Tap to add or remove. They're only lenses — keep what feels true.</p>
      <div className="chips" role="group" aria-label="Patterns">
        {shown.map((id) => {
          const on = active.includes(id);
          return (
            <button key={id} type="button" className={`chip jr-pat-toggle ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => togglePattern(id)}>
              {labelFor(id)}{auto.includes(id) && <span className="jr-pat-auto" aria-label="suggested">✦</span>}
            </button>
          );
        })}
      </div>

      <div className="jr-save-bar">
        <Button variant="soft" onClick={() => back()}>Cancel</Button>
        <Button onClick={save} disabled={!hasContent}>{existing ? 'Save changes' : 'Save entry'}</Button>
      </div>
    </Screen>
  );
}
