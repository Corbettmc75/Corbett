import { useMemo, useState } from 'react';
import { Screen, Card, Button, Eyebrow, fmtDate } from '../components/ui.jsx';
import { go } from '../nav.js';
import { useStore, todayKey } from '../store.js';
import { weeklySummary, patternLabel, entryPatterns } from '../lib/patterns.js';
import './Insights.css';

const DAY = 86400000;
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const mondayOf = (d) => { const x = startOfDay(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const isNum = (v) => typeof v === 'number' && !Number.isNaN(v);
const TYPE_LABELS = {
  triggered: 'Triggered', fiveas: "Five A's", simulator: 'Simulator', meditation: 'Meditation', program: '30-Day', mirror: 'Mirror',
  declaration: 'Declaration', checkin: 'Check-in', council: 'Council', remember: 'Remember', companion: 'Companion',
};
const splitEmotions = (s) => (s || '').split(/[,;/]| and /).map((x) => x.trim().toLowerCase()).filter(Boolean);

export default function Insights() {
  const completions = useStore((s) => s.completions);
  const journal = useStore((s) => s.journal);
  const [weekOffset, setWeekOffset] = useState(0);
  const now = new Date();
  const empty = !completions.length && !journal.length;

  const data = useMemo(() => {
    const byDay = {};
    completions.forEach((c) => { const k = todayKey(new Date(c.at)); byDay[k] = (byDay[k] || 0) + 1; });
    journal.forEach((e) => { const k = todayKey(new Date(e.at)); byDay[k] = byDay[k] || 0; }); // journal alone doesn't count as a practice

    const today = startOfDay(now);
    const days14 = Array.from({ length: 14 }, (_, i) => { const d = addDays(today, i - 13); return { d, v: byDay[todayKey(d)] || 0 }; });

    const thisMon = mondayOf(now);
    const weeks8 = Array.from({ length: 8 }, (_, i) => {
      const s = addDays(thisMon, (i - 7) * 7); const e = addDays(s, 7);
      const v = completions.filter((c) => { const t = new Date(c.at); return t >= s && t < e; }).reduce((a, c) => a + (Number(c.minutes) || 0), 0);
      return { d: s, v };
    });

    const practiced = new Set(completions.map((c) => todayKey(new Date(c.at))));
    const heatStart = addDays(thisMon, -28);
    const heat = Array.from({ length: 35 }, (_, i) => { const d = addDays(heatStart, i); const k = todayKey(d); return { d, k, n: byDay[k] || 0, future: d > today }; });
    const monthPrefix = todayKey(now).slice(0, 7);
    const monthDays = [...practiced].filter((k) => k.startsWith(monthPrefix)).length;

    const emo = {}; const pat = {};
    journal.forEach((e) => {
      splitEmotions(e.emotion).forEach((x) => { emo[x] = (emo[x] || 0) + 1; });
      (entryPatterns(e) || []).forEach((p) => { pat[p] = (pat[p] || 0) + 1; });
    });
    const topEmo = Object.entries(emo).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const topPat = Object.entries(pat).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => [patternLabel(id), n]);

    const pairs = [
      ...journal.filter((e) => isNum(e.intensityBefore) && isNum(e.intensityAfter)).map((e) => ({ at: e.at, b: e.intensityBefore, a: e.intensityAfter, label: e.title || e.trigger || 'Journal entry' })),
      ...completions.filter((c) => isNum(c.before) && isNum(c.after)).map((c) => ({ at: c.at, b: c.before, a: c.after, label: c.title || TYPE_LABELS[c.type] || c.type })),
    ].sort((x, y) => x.at.localeCompare(y.at)).slice(-10);
    const avgShift = pairs.length ? Math.round((pairs.reduce((s, p) => s + (p.b - p.a), 0) / pairs.length) * 10) / 10 : null;

    const mix = {};
    completions.forEach((c) => { mix[c.type] = (mix[c.type] || 0) + 1; });
    const mixRows = Object.entries(mix).sort((a, b) => b[1] - a[1]).map(([t, n]) => [TYPE_LABELS[t] || t, n]);

    return { days14, weeks8, heat, monthDays, topEmo, topPat, pairs, avgShift, mixRows };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completions, journal, todayKey(now)]);

  const summary = useMemo(() => weeklySummary({ journal, completions }, addDays(mondayOf(now), -7 * weekOffset)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [journal, completions, weekOffset]);

  return (
    <Screen title="Insights" back={false}>
      <p className="muted small in-note">These reflect your own entries. They don't measure consciousness or spiritual progress.</p>

      {empty && (
        <Card glow className="in-empty">
          <div className="in-empty-orb" aria-hidden="true" />
          <p className="lead">Your reflections will gather here.</p>
          <p className="muted">After a practice or a journal entry, gentle patterns begin to appear — what stirs you, what helps, and how often you return.</p>
          <div className="btn-row">
            <Button onClick={() => go('meditations')}>Begin a practice</Button>
            <Button variant="ghost" onClick={() => go('journalEdit')}>Write</Button>
          </div>
        </Card>
      )}

      <WeeklyCard s={summary} offset={weekOffset} setOffset={setWeekOffset} />

      <ChartCard title="Practices per day" caption="The last 14 days." empty={!data.days14.some((d) => d.v)} emptyText="Completed practices will appear here as soft columns of light.">
        <Bars data={data.days14} label={(d) => d.d.toLocaleDateString(undefined, { weekday: 'narrow' })} tip={(d) => `${fmtDate(d.d.toISOString())}: ${d.v} practice${d.v === 1 ? '' : 's'}`} highlightLast />
      </ChartCard>

      <ChartCard title="Time in awareness" caption="Minutes of practice per week, last 8 weeks." empty={!data.weeks8.some((d) => d.v)} emptyText="Minutes spent in practice will collect here week by week.">
        <Bars data={data.weeks8} label={(d) => `${d.d.getMonth() + 1}/${d.d.getDate()}`} tip={(d) => `Week of ${fmtDate(d.d.toISOString())}: ${d.v} min`} unit=" min" highlightLast />
      </ChartCard>

      <ChartCard title="Consistency" caption="Every return counts. Missed days are simply days.">
        <Heatmap cells={data.heat} />
        <p className="in-stat"><span className="in-stat-num serif">{data.monthDays}</span> <span className="muted small">day{data.monthDays === 1 ? '' : 's'} practiced this month</span></p>
      </ChartCard>

      <ChartCard title="Recurring emotional triggers" caption="Emotions named most often in your journal." empty={!data.topEmo.length} emptyText="When you name an emotion in the journal, it will be gently counted here.">
        <HBars rows={data.topEmo.map(([n, v]) => [n[0].toUpperCase() + n.slice(1), v])} tone="rose" />
      </ChartCard>

      <ChartCard title="Common underlying patterns" caption="Beliefs and fears noticed across your entries — lenses, not labels." empty={!data.topPat.length} emptyText="Patterns detected in your writing will appear here.">
        <HBars rows={data.topPat} tone="violet" />
      </ChartCard>

      <ChartCard title="Intensity before and after" caption={data.avgShift != null ? `Average shift: ${data.avgShift > 0 ? `eased by ${data.avgShift}` : data.avgShift < 0 ? `rose by ${-data.avgShift}` : 'no change'} (of 10) across the last ${data.pairs.length}.` : 'How strong a feeling was before and after you paused.'}
        empty={!data.pairs.length} emptyText="When you rate intensity before and after a practice, each pause will show here as a pair of points.">
        <Dumbbell pairs={data.pairs} />
      </ChartCard>

      <ChartCard title="Practice mix" caption="Which practices you return to." empty={!data.mixRows.length} emptyText="The kinds of practice you choose will be shown here.">
        <HBars rows={data.mixRows} tone="gold" />
      </ChartCard>
    </Screen>
  );
}

function ChartCard({ title, caption, empty = false, emptyText, children }) {
  return (
    <Card className="in-card">
      <h3>{title}</h3>
      <p className="muted small in-caption">{caption}</p>
      {empty ? <div className="in-empty-chart"><span className="in-empty-dot" aria-hidden="true" /><p className="muted small">{emptyText}</p></div> : children}
    </Card>
  );
}

/** Vertical bars. data: [{d, v}] */
function Bars({ data, label, tip, unit = '', highlightLast = false }) {
  const [sel, setSel] = useState(null);
  const W = 320; const H = 150; const padB = 22; const padT = 18; const n = data.length;
  const max = Math.max(1, ...data.map((d) => d.v));
  const slot = W / n; const bw = Math.min(16, slot * 0.55);
  const y = (v) => H - padB - (v / max) * (H - padB - padT);
  const shown = sel ?? (highlightLast ? n - 1 : null);
  return (
    <div className="in-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={data.map(tip).join('; ')}>
        <defs>
          <linearGradient id="inBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6dfa4" /><stop offset="1" stopColor="#b8913f" stopOpacity=".55" /></linearGradient>
          <filter id="inGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        {[0.5, 1].map((f) => <line key={f} x1="0" x2={W} y1={y(max * f)} y2={y(max * f)} className="in-grid" />)}
        <text x={W} y={y(max) - 5} textAnchor="end" className="in-axis">{max}{unit}</text>
        <line x1="0" x2={W} y1={H - padB} y2={H - padB} className="in-base" />
        {data.map((d, i) => {
          const cx = slot * i + slot / 2; const top = y(d.v); const h = H - padB - top;
          return (
            <g key={i} onClick={() => setSel(i === sel ? null : i)} className="in-hit">
              <rect x={slot * i} y={padT} width={slot} height={H - padT} fill="transparent" />
              {d.v > 0 ? (
                <>
                  {i === shown && <rect x={cx - bw / 2} y={top} width={bw} height={h} rx="4" fill="#e8c77a" opacity=".5" filter="url(#inGlow)" />}
                  <path d={`M${cx - bw / 2},${H - padB} V${top + 4} q0,-4 4,-4 h${bw - 8} q4,0 4,4 V${H - padB} z`} fill="url(#inBar)" opacity={shown == null || i === shown ? 1 : 0.65} />
                </>
              ) : <circle cx={cx} cy={H - padB - 3} r="1.6" fill="rgba(236,231,220,.25)" />}
              <text x={cx} y={H - 6} textAnchor="middle" className="in-axis">{label(d)}</text>
              <title>{tip(d)}</title>
            </g>
          );
        })}
      </svg>
      <p className="in-readout small" aria-live="polite">{shown != null ? tip(data[shown]) : '\u00a0'}</p>
    </div>
  );
}

/** 5-week calendar heatmap, Monday-first. */
function Heatmap({ cells }) {
  const size = 34; const gap = 6; const W = 7 * size + 6 * gap; const top = 18;
  const H = top + 5 * size + 4 * gap;
  const max = Math.max(1, ...cells.map((c) => c.n));
  const today = todayKey();
  const dows = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return (
    <div className="in-chart in-heat">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Practice calendar: ${cells.filter((c) => c.n).length} of the last 35 days included a practice`}>
        {dows.map((d, i) => <text key={i} x={i * (size + gap) + size / 2} y="11" textAnchor="middle" className="in-axis">{d}</text>)}
        {cells.map((c, i) => {
          const x = (i % 7) * (size + gap); const yy = top + Math.floor(i / 7) * (size + gap);
          const a = c.n ? 0.35 + 0.65 * (c.n / max) : 0;
          return (
            <g key={c.k}>
              <rect x={x} y={yy} width={size} height={size} rx="9"
                fill={c.future ? 'transparent' : c.n ? `rgba(232,199,122,${a})` : 'rgba(255,255,255,0.05)'}
                stroke={c.k === today ? '#f6dfa4' : c.future ? 'rgba(255,255,255,0.06)' : 'none'} strokeWidth={c.k === today ? 1.5 : 1}
                strokeDasharray={c.future ? '3 3' : undefined} />
              <text x={x + size / 2} y={yy + size / 2 + 4} textAnchor="middle" className={`in-heat-num ${c.n ? 'on' : ''}`}>{c.d.getDate()}</text>
              <title>{`${fmtDate(c.d.toISOString())}: ${c.future ? 'ahead' : c.n ? `${c.n} practice${c.n === 1 ? '' : 's'}` : 'a quiet day'}`}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Horizontal labelled bars. rows: [[label, value]] */
function HBars({ rows, tone = 'gold' }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <ul className={`in-hbars in-tone-${tone}`}>
      {rows.map(([label, v]) => (
        <li key={label}>
          <span className="in-hbar-label">{label}</span>
          <span className="in-hbar-track"><span className="in-hbar-fill" style={{ width: `${Math.max(6, (v / max) * 100)}%` }} /></span>
          <span className="in-hbar-val">{v}</span>
        </li>
      ))}
    </ul>
  );
}

/** Paired before/after dots on a 0–10 scale. */
function Dumbbell({ pairs }) {
  const W = 320; const rowH = 26; const left = 10; const right = 10; const top = 8;
  const H = top + pairs.length * rowH + 22;
  const x = (v) => left + (v / 10) * (W - left - right);
  return (
    <div className="in-chart">
      <div className="in-legend small"><span><i className="in-dot in-dot-before" /> before</span><span><i className="in-dot in-dot-after" /> after</span></div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={pairs.map((p) => `${p.label}: ${p.b} to ${p.a}`).join('; ')}>
        {[0, 5, 10].map((v) => (
          <g key={v}><line x1={x(v)} x2={x(v)} y1={top - 4} y2={H - 18} className="in-grid" /><text x={x(v)} y={H - 4} textAnchor="middle" className="in-axis">{v}</text></g>
        ))}
        {pairs.map((p, i) => {
          const cy = top + i * rowH + rowH / 2;
          return (
            <g key={i}>
              <line x1={x(p.b)} x2={x(p.a)} y1={cy} y2={cy} stroke={p.a <= p.b ? 'rgba(232,199,122,.55)' : 'rgba(233,163,160,.5)'} strokeWidth="2" />
              <circle cx={x(p.b)} cy={cy} r="5" fill="#0b1435" stroke="#e9a3a0" strokeWidth="2" />
              <circle cx={x(p.a)} cy={cy} r="5" fill="#e8c77a" stroke="#0b1435" strokeWidth="2" />
              <title>{`${fmtDate(p.at)} · ${p.label}: ${p.b} → ${p.a}`}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function WeeklyCard({ s, offset, setOffset }) {
  const fmt = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return (
    <Card glow className="in-week">
      <div className="row-between">
        <button className="icon-btn" aria-label="Previous week" onClick={() => setOffset(offset + 1)}>‹</button>
        <div className="center">
          <Eyebrow>{offset === 0 ? 'This week' : offset === 1 ? 'Last week' : `${offset} weeks ago`}</Eyebrow>
          <p className="muted small in-week-range">{fmt(s.range.start)} – {fmt(s.range.end)}</p>
        </div>
        <button className="icon-btn" aria-label="Next week" onClick={() => setOffset(Math.max(0, offset - 1))} disabled={offset === 0}>›</button>
      </div>
      <div className="in-week-stats">
        <div><span className="serif in-stat-num">{s.practices}</span><span className="muted tiny">practices</span></div>
        <div><span className="serif in-stat-num">{s.minutes}</span><span className="muted tiny">minutes</span></div>
        <div><span className="serif in-stat-num">{s.entries}</span><span className="muted tiny">entries</span></div>
        <div><span className="serif in-stat-num">{s.avgShift != null ? (s.avgShift > 0 ? `−${s.avgShift}` : s.avgShift < 0 ? `+${-s.avgShift}` : '0') : '—'}</span><span className="muted tiny">avg shift</span></div>
      </div>
      <p className="in-reflection">{s.reflection}</p>
      {s.suggestion && <p className="small in-suggest"><span className="gold">For the week ahead · </span>{s.suggestion}</p>}
    </Card>
  );
}
