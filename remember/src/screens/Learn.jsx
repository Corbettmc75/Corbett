// "Understanding" — the reading library. params: { section?, item? }
import { useEffect, useMemo, useState } from 'react';
import { Screen, Card, Button, Eyebrow, SpeakButton } from '../components/ui.jsx';
import { LIBRARY, RESPONSES } from '../content/teachings.js';
import './Learn.css';

const RESPONSE_COLOR = Object.fromEntries(RESPONSES.map((r) => [r.id, r.color]));
const accentFor = (sectionId, itemId) => (sectionId === 'responses' ? RESPONSE_COLOR[itemId] || '#e8c77a' : null);
const paras = (body) => body.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
const readMinutes = (body) => Math.max(1, Math.round(body.split(/\s+/).length / 200));

export default function Learn({ params = {} }) {
  const [sectionId, setSectionId] = useState(params.section || null);
  const [itemId, setItemId] = useState(params.item || null);

  // Follow param changes if the screen is reused with new params.
  useEffect(() => { setSectionId(params.section || null); setItemId(params.item || null); }, [params.section, params.item]);

  const section = useMemo(() => LIBRARY.find((s) => s.id === sectionId) || null, [sectionId]);
  const itemIndex = section ? section.items.findIndex((i) => i.id === itemId) : -1;
  const item = itemIndex >= 0 ? section.items[itemIndex] : null;

  const scrollUp = () => requestAnimationFrame(() => document.querySelector('.scroll')?.scrollTo({ top: 0, behavior: 'smooth' }));
  const openSection = (id) => { setSectionId(id); setItemId(null); scrollUp(); };
  const openItem = (id) => { setItemId(id); scrollUp(); };

  // Local "back" within the library before falling back to the navigator.
  const localBack = item ? () => openItem(null) : section && !params.section ? () => openSection(null) : null;
  const backBtn = localBack ? (
    <button className="icon-btn" aria-label="Back to list" onClick={localBack}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
    </button>
  ) : null;

  if (item) {
    const prev = section.items[itemIndex - 1];
    const next = section.items[itemIndex + 1];
    const accent = accentFor(section.id, item.id);
    const ps = paras(item.body);
    return (
      <Screen title={section.title} right={backBtn} className="lrn">
        <article className="lrn-article page-in" key={item.id} style={accent ? { '--lrn-accent': accent } : undefined}>
          <Eyebrow>{section.title} · {itemIndex + 1} of {section.items.length}</Eyebrow>
          <h1 className="lrn-h">{item.title}</h1>
          <div className="row lrn-meta">
            <span className="muted small">{readMinutes(item.body)} min read</span>
            <SpeakButton text={`${item.title}. ${ps.join(' ')}`} />
          </div>
          <div className="lrn-prose">
            {ps.map((p, i) => <Para key={i} text={p} first={i === 0} />)}
          </div>
          {section.id === 'safety' && (
            <p className="notice small">If you are in immediate danger, contact your local emergency number now. In the US you can call or text 988.</p>
          )}
        </article>
        <nav className="lrn-pager" aria-label="More in this section">
          <Button variant="soft" disabled={!prev} onClick={() => prev && openItem(prev.id)} aria-label={prev ? `Previous: ${prev.title}` : 'No previous'}>
            ‹ {prev ? <span className="lrn-pager-t">{prev.title}</span> : 'Previous'}
          </Button>
          <Button variant={next ? 'primary' : 'ghost'} onClick={() => (next ? openItem(next.id) : openItem(null))}>
            {next ? <span className="lrn-pager-t">{next.title}</span> : 'All readings'} {next ? '›' : ''}
          </Button>
        </nav>
      </Screen>
    );
  }

  if (section) {
    return (
      <Screen title={section.title} right={backBtn} className="lrn">
        <div className="page-in" key={section.id}>
          <p className="lead lrn-intro">{section.intro}</p>
          {section.id === 'thoughtforms' && (
            <p className="notice small">The metaphysical lens here is interpretation, not science. The science reading is kept separate on purpose.</p>
          )}
          <ol className="lrn-items">
            {section.items.map((it, i) => {
              const accent = accentFor(section.id, it.id);
              return (
                <li key={it.id}>
                  <Card onClick={() => openItem(it.id)} className={`lrn-item ${accent ? 'lrn-accented' : ''}`} style={accent ? { '--lrn-accent': accent } : undefined}>
                    <span className="lrn-num serif" aria-hidden="true">{i + 1}</span>
                    <span className="lrn-item-main">
                      <h3>{it.title}</h3>
                      <span className="muted small lrn-snip">{snippet(it.body)}</span>
                    </span>
                    <span className="chev" aria-hidden="true">›</span>
                  </Card>
                </li>
              );
            })}
          </ol>
        </div>
      </Screen>
    );
  }

  return (
    <Screen title="Understanding" subtitle="The ideas beneath the practice" className="lrn">
      <div className="page-in">
        <p className="lead lrn-intro">Withdraw your belief, not your love. These readings explore what that means — and where it gets complicated.</p>
        {LIBRARY.map((s, i) => (
          <Card key={s.id} onClick={() => openSection(s.id)} className="lrn-section" glow={i === 0}>
            <Eyebrow>{s.items.length} readings</Eyebrow>
            <h2>{s.title}</h2>
            <p className="muted">{s.intro}</p>
            {s.id === 'responses' && (
              <span className="lrn-swatches" aria-hidden="true">
                {RESPONSES.map((r) => <span key={r.id} style={{ background: r.color }} />)}
              </span>
            )}
          </Card>
        ))}
      </div>
    </Screen>
  );
}

/** Paragraph renderer: lines that begin with "Label:" get a gentle emphasis on the label. */
function Para({ text, first }) {
  const m = text.match(/^(How you can tell|What it costs|A practice|Instructions|Why it helps|Attention|Cognitive defusion|Rumination|Affect labeling|The stress response):\s*/);
  if (m) {
    return <p><strong className="lrn-label">{m[1]}.</strong> {text.slice(m[0].length)}</p>;
  }
  return <p className={first ? 'lrn-first' : ''}>{text}</p>;
}

function snippet(body) {
  const first = body.split(/\n\n/)[0];
  return first.length > 110 ? first.slice(0, 108).replace(/\s+\S*$/, '') + '…' : first;
}
