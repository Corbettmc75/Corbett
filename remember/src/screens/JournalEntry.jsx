import { useState } from 'react';
import { Screen, Card, Button, Sheet, Eyebrow, toast, fmtDateTime } from '../components/ui.jsx';
import { go, back } from '../nav.js';
import { useStore, deleteJournal, JOURNAL_FIELDS } from '../store.js';
import { getPattern, labelFor, sourceLabel, entryHeadline, entryMarkdown } from './Journal.jsx';
import './Journal.css';

export default function JournalEntry({ params = {} }) {
  const e = useStore((s) => s.journal.find((x) => x.id === params.id));
  const [confirm, setConfirm] = useState(false);

  if (!e) {
    return (
      <Screen title="Entry">
        <p className="muted">This entry is no longer here.</p>
        <Button variant="soft" onClick={() => back()}>Back to journal</Button>
      </Screen>
    );
  }

  const share = async () => {
    const text = entryMarkdown(e).replace(/\*\*/g, '').replace(/^## /, '').replace(/^\*(.*)\*$/m, '$1');
    try {
      if (navigator.share) { await navigator.share({ title: entryHeadline(e), text }); return; }
    } catch (err) { if (err?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); }
    catch { toast('Copy is not available here'); }
  };
  const remove = () => { deleteJournal(e.id); setConfirm(false); toast('Entry deleted'); back(); };

  const hasShift = e.intensityBefore != null || e.intensityAfter != null;

  return (
    <Screen title="Reflection" subtitle={fmtDateTime(e.at)}>
      <Eyebrow>{sourceLabel(e.source)}</Eyebrow>
      <h2>{entryHeadline(e)}</h2>
      {e.updatedAt && <p className="muted tiny">Edited {fmtDateTime(e.updatedAt)}</p>}

      {hasShift && <ShiftCard before={e.intensityBefore} after={e.intensityAfter} />}

      <Card>
        {JOURNAL_FIELDS.filter(([k]) => e[k]).map(([k, label]) => (
          <div key={k} className="jr-read-field">
            <span className="jr-read-label">{label}</span>
            <p>{e[k]}</p>
          </div>
        ))}
        {e.notes && <div className="jr-read-field"><span className="jr-read-label">Notes</span><p>{e.notes}</p></div>}
        {!JOURNAL_FIELDS.some(([k]) => e[k]) && !e.notes && <p className="muted">No details were written for this entry.</p>}
      </Card>

      {(e.patterns || []).length > 0 && (
        <>
          <Eyebrow>Patterns noticed</Eyebrow>
          {e.patterns.map((id) => {
            const p = getPattern(id);
            return (
              <Card key={id} className="jr-pat-card">
                <h3>{labelFor(id)}</h3>
                {p?.insight && <p className="small">{p.insight}</p>}
                {p?.practice && <p className="small"><span className="gold">Practice · </span>{p.practice}</p>}
              </Card>
            );
          })}
        </>
      )}

      <div className="btn-row">
        <Button variant="soft" onClick={() => go('journalEdit', { id: e.id })}>Edit</Button>
        <Button variant="ghost" onClick={share}>{typeof navigator !== 'undefined' && navigator.share ? 'Share' : 'Copy'}</Button>
      </div>
      <div className="spacer" />
      <Button variant="danger" block onClick={() => setConfirm(true)}>Delete entry</Button>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Delete this entry?">
        <p className="muted center">It will be removed from this device. This can't be undone.</p>
        <div className="btn-row">
          <Button variant="soft" onClick={() => setConfirm(false)}>Keep it</Button>
          <Button variant="danger" onClick={remove}>Delete</Button>
        </div>
      </Sheet>
    </Screen>
  );
}

function ShiftCard({ before, after }) {
  const x = (v) => 14 + (v / 10) * 272;
  const shift = before != null && after != null ? after - before : null;
  return (
    <Card className="jr-shiftcard">
      <div className="row-between"><span className="jr-read-label">Intensity</span>
        {shift != null && <span className="small" style={{ color: shift <= 0 ? 'var(--teal)' : 'var(--rose)' }}>{shift === 0 ? 'unchanged' : shift < 0 ? `eased by ${-shift}` : `rose by ${shift}`}</span>}
      </div>
      <div className="jr-shiftviz">
        <svg viewBox="0 0 300 56" role="img" aria-label={`Before ${before ?? 'not recorded'}, after ${after ?? 'not recorded'}, out of 10`}>
          <defs>
            <linearGradient id="jrTrack" x1="0" x2="1"><stop offset="0" stopColor="#8fd3d0" stopOpacity=".5" /><stop offset="1" stopColor="#e9a3a0" stopOpacity=".5" /></linearGradient>
          </defs>
          <rect x="14" y="26" width="272" height="4" rx="2" fill="url(#jrTrack)" />
          {before != null && after != null && <line x1={x(before)} x2={x(after)} y1="28" y2="28" stroke="var(--gold)" strokeWidth="2" strokeDasharray="3 4" />}
          {before != null && <g><circle cx={x(before)} cy="28" r="8" fill="#0b1435" stroke="var(--rose)" strokeWidth="2" /><text x={x(before)} y="12" textAnchor="middle" fontSize="11" fill="var(--muted)">before {before}</text></g>}
          {after != null && <g><circle cx={x(after)} cy="28" r="8" fill="var(--gold)" /><text x={x(after)} y="52" textAnchor="middle" fontSize="11" fill="var(--gold-2)">after {after}</text></g>}
        </svg>
      </div>
    </Card>
  );
}
