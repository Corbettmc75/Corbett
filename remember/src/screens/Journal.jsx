import { useMemo, useState } from 'react';
import { Screen, Card, Button, Sheet, Eyebrow, toast, fmtDate, fmtTime, fmtDateTime } from '../components/ui.jsx';
import { go } from '../nav.js';
import { useStore, JOURNAL_FIELDS, download, todayKey } from '../store.js';
import { PATTERNS, patternLabel, EMOTIONS, detectPatterns } from '../lib/patterns.js';
import './Journal.css';

// ---------- Shared journal helpers (also used by JournalEdit / JournalEntry / Insights) ----------

/** Look up a pattern definition whether PATTERNS is an array or an id-keyed map. */
export function getPattern(id) {
  if (!PATTERNS) return null;
  if (Array.isArray(PATTERNS)) return PATTERNS.find((p) => p.id === id) || null;
  const p = PATTERNS[id];
  return p ? { id, ...p } : null;
}
export function allPatterns() {
  if (!PATTERNS) return [];
  return Array.isArray(PATTERNS) ? PATTERNS : Object.entries(PATTERNS).map(([id, p]) => ({ id, ...p }));
}
export function labelFor(id) {
  try { const l = patternLabel(id); if (l) return l; } catch { /* fall back */ }
  const p = getPattern(id);
  return p?.label || p?.name || p?.title || String(id);
}
/** Normalize detectPatterns output to an array of ids. */
export function detectIds(text) {
  try { return (detectPatterns(text) || []).map((x) => (typeof x === 'string' ? x : x?.id)).filter(Boolean); } catch { return []; }
}
export function emotionOptions() {
  return (EMOTIONS || []).map((e) => (typeof e === 'string' ? e : e.label || e.name || e.id)).filter(Boolean);
}

export const SOURCE_LABELS = {
  manual: 'Manual', triggered: 'Triggered', mirror: 'Mirror', program: 'Program', checkin: 'Check-in', fiveas: "Five A's",
  simulator: 'Simulator', meditation: 'Meditation', declaration: 'Declaration', council: 'Council', remember: 'Remember', companion: 'Companion',
};
export const sourceLabel = (s) => SOURCE_LABELS[s] || (s ? s[0].toUpperCase() + s.slice(1) : 'Manual');

export function entryText(e) {
  return [e.title, ...JOURNAL_FIELDS.map(([k]) => e[k]), e.notes].filter(Boolean).join(' \n');
}
export function entryHeadline(e) {
  return e.title || e.trigger || e.thought || e.lesson || e.gratitude || e.notes || 'Untitled reflection';
}
export function entryMarkdown(e) {
  const out = [`## ${entryHeadline(e)}`, `*${fmtDateTime(e.at)} · ${sourceLabel(e.source)}*`, ''];
  if (e.intensityBefore != null || e.intensityAfter != null) out.push(`**Intensity:** ${e.intensityBefore ?? '—'} → ${e.intensityAfter ?? '—'} (of 10)`, '');
  for (const [k, label] of JOURNAL_FIELDS) if (e[k]) out.push(`**${label}:** ${e[k]}`, '');
  if (e.notes) out.push(`**Notes:** ${e.notes}`, '');
  if (e.patterns?.length) out.push(`**Patterns:** ${e.patterns.map(labelFor).join(', ')}`, '');
  return out.join('\n');
}
const csvCell = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export function journalCSV(entries) {
  const cols = ['at', 'source', 'title', ...JOURNAL_FIELDS.map(([k]) => k), 'notes', 'intensityBefore', 'intensityAfter', 'patterns'];
  const rows = entries.map((e) => cols.map((c) => csvCell(c === 'patterns' ? (e.patterns || []).map(labelFor).join('; ') : e[c])).join(','));
  return '\uFEFF' + [cols.join(','), ...rows].join('\r\n');
}

// ---------- Screen ----------

export default function Journal() {
  const journal = useStore((s) => s.journal);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'src:<source>' | 'pat:<id>'
  const [exportOpen, setExportOpen] = useState(false);

  const sources = useMemo(() => {
    const set = new Set(journal.map((e) => e.source || 'manual'));
    return ['triggered', 'mirror', 'program', 'manual', ...[...set].filter((s) => !['triggered', 'mirror', 'program', 'manual'].includes(s))].filter((s) => set.has(s));
  }, [journal]);
  const patterns = useMemo(() => {
    const c = {};
    journal.forEach((e) => (e.patterns || []).forEach((p) => { c[p] = (c[p] || 0) + 1; }));
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => id);
  }, [journal]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return journal.filter((e) => {
      if (filter.startsWith('src:') && (e.source || 'manual') !== filter.slice(4)) return false;
      if (filter.startsWith('pat:') && !(e.patterns || []).includes(filter.slice(4))) return false;
      if (!needle) return true;
      return (entryText(e) + ' ' + (e.patterns || []).map(labelFor).join(' ')).toLowerCase().includes(needle);
    }).sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  }, [journal, q, filter]);

  const doExport = (kind) => {
    const stamp = todayKey();
    if (kind === 'json') download(`remember-journal-${stamp}.json`, JSON.stringify(journal, null, 2), 'application/json');
    if (kind === 'md') download(`remember-journal-${stamp}.md`, `# REMEMBER — Journal\n\n_Exported ${new Date().toLocaleString()}_\n\n` + journal.map(entryMarkdown).join('\n---\n\n'), 'text/markdown');
    if (kind === 'csv') download(`remember-journal-${stamp}.csv`, journalCSV(journal), 'text/csv');
    setExportOpen(false); toast('Journal exported');
  };

  const exportBtn = journal.length ? (
    <button className="icon-btn" aria-label="Export journal" onClick={() => setExportOpen(true)}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5" /></svg>
    </button>
  ) : null;

  return (
    <Screen title="Journal" back={false} right={exportBtn}>
      {journal.length === 0 ? (
        <div className="jr-empty">
          <div className="jr-empty-orb" aria-hidden="true" />
          <p className="lead">A quiet place to see yourself clearly.</p>
          <p className="muted">Write about a moment that stirred you, a thought you noticed, or something you're grateful for. There is no right way to begin.</p>
          <Button block onClick={() => go('journalEdit')}>Write your first entry</Button>
          <p className="muted small jr-empty-note">Entries you save from practices will gather here too. Everything stays on this device.</p>
        </div>
      ) : (
        <>
          <label className="jr-search">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" strokeLinecap="round" /></svg>
            <input className="input" type="search" placeholder="Search your reflections" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search journal" />
          </label>
          <div className="jr-filters" role="group" aria-label="Filter entries">
            <FilterChip on={filter === 'all'} onClick={() => setFilter('all')}>All</FilterChip>
            {sources.map((s) => <FilterChip key={s} on={filter === 'src:' + s} onClick={() => setFilter('src:' + s)}>{sourceLabel(s)}</FilterChip>)}
            {patterns.map((p) => <FilterChip key={p} pattern on={filter === 'pat:' + p} onClick={() => setFilter('pat:' + p)}>{labelFor(p)}</FilterChip>)}
          </div>

          <p className="muted small">{list.length} {list.length === 1 ? 'entry' : 'entries'}</p>
          {list.length === 0 && <p className="muted center jr-none">Nothing matches yet. Try another word or filter.</p>}
          {list.map((e) => <EntryCard key={e.id} e={e} />)}
        </>
      )}

      {journal.length > 0 && (
        <div className="jr-fab-wrap">
          <Button className="jr-fab" onClick={() => go('journalEdit')}>+ New entry</Button>
        </div>
      )}

      <Sheet open={exportOpen} onClose={() => setExportOpen(false)} title="Export your journal">
        <p className="muted small center">Files are created on this device. Nothing is uploaded.</p>
        <div className="stack">
          <Button variant="soft" block onClick={() => doExport('md')}>Readable text (Markdown)</Button>
          <Button variant="soft" block onClick={() => doExport('csv')}>Spreadsheet (CSV)</Button>
          <Button variant="soft" block onClick={() => doExport('json')}>Data (JSON)</Button>
          <Button variant="ghost" block onClick={() => setExportOpen(false)}>Cancel</Button>
        </div>
      </Sheet>
    </Screen>
  );
}

function FilterChip({ on, onClick, children, pattern = false }) {
  return <button type="button" className={`chip ${on ? 'on' : ''} ${pattern ? 'jr-chip-pat' : ''}`} aria-pressed={on} onClick={onClick}>{children}</button>;
}

function EntryCard({ e }) {
  const hasShift = e.intensityBefore != null && e.intensityAfter != null;
  return (
    <Card className="jr-item" onClick={() => go('journalEntry', { id: e.id })}>
      <div className="row-between jr-meta">
        <span className="muted tiny">{fmtDate(e.at)} · {fmtTime(e.at)}</span>
        <span className="badge jr-src">{sourceLabel(e.source)}</span>
      </div>
      <h3 className="jr-title">{entryHeadline(e)}</h3>
      {e.title && (e.trigger || e.thought) && <p className="muted small jr-excerpt">{e.trigger || e.thought}</p>}
      <div className="jr-tags">
        {e.emotion && <span className="jr-emotion">{e.emotion}</span>}
        {hasShift && (
          <span className="jr-shift" aria-label={`Intensity ${e.intensityBefore} to ${e.intensityAfter}`}>
            {e.intensityBefore}<span className="jr-arrow">→</span>{e.intensityAfter}
          </span>
        )}
        {(e.patterns || []).slice(0, 3).map((p) => <span key={p} className="badge jr-pat">{labelFor(p)}</span>)}
      </div>
    </Card>
  );
}
