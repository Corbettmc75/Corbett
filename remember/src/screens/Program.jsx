import { Screen, Card, Button, Eyebrow } from '../components/ui.jsx';
import { useStore, update } from '../store.js';
import { go } from '../nav.js';
import { WEEKS, PROGRAM, getDay, nextDay } from '../content/program.js';
import './Program.css';

export default function Program() {
  const program = useStore((s) => s.program) || {};
  const completed = program.completed || {};
  const doneCount = PROGRAM.filter((p) => completed[p.day]).length;
  const allDone = doneCount === PROGRAM.length;
  const suggested = nextDay(completed);
  const started = !!program.startedAt || doneCount > 0;
  const pct = Math.round((doneCount / PROGRAM.length) * 100);

  const open = (day) => {
    update((s) => {
      if (!s.program.startedAt) s.program.startedAt = new Date().toISOString();
      s.program.currentDay = day;
    });
    go('programDay', { day });
  };

  const R = 46;
  const C = 2 * Math.PI * R;

  return (
    <Screen title="30-Day Training" subtitle="Withdraw your belief, not your love">
      <Card glow className="pg-hero">
        <div className="pg-ring" aria-hidden="true">
          <svg viewBox="0 0 110 110" width="110" height="110">
            <circle cx="55" cy="55" r={R} className="pg-ring-track" />
            <circle cx="55" cy="55" r={R} className="pg-ring-fill"
              strokeDasharray={C} strokeDashoffset={C * (1 - doneCount / PROGRAM.length)} />
          </svg>
          <div className="pg-ring-label">
            <strong className="serif">{doneCount}</strong>
            <span className="muted tiny">of 30</span>
          </div>
        </div>
        <div className="pg-hero-text">
          <Eyebrow>{allDone ? 'Completed' : started ? 'In progress' : 'A month of remembering'}</Eyebrow>
          <p className="small muted" style={{ margin: 0 }}>
            {allDone
              ? 'You walked all thirty days. Return to any of them whenever you need to remember.'
              : started
                ? `${pct}% complete. Every day is open — go at your own pace, and begin again whenever you forget.`
                : 'Thirty short daily teachings, exercises and reflections. Every day is open; there is nothing to fall behind on.'}
          </p>
        </div>
      </Card>

      <Button block onClick={() => open(suggested)}>
        {allDone ? 'Revisit Day 30' : started ? `Continue · Day ${suggested}` : 'Begin Day 1'}
      </Button>
      {!allDone && <p className="center muted small pg-next-title">{getDay(suggested)?.title}</p>}

      {WEEKS.map((w) => {
        const wDone = w.days.filter((d) => completed[d]).length;
        return (
          <section key={w.n} className="pg-week">
            <div className="row-between pg-week-head">
              <div>
                <Eyebrow>Week {w.n}</Eyebrow>
                <h2 className="pg-week-title">{w.title}</h2>
                <p className="muted small pg-week-theme">{w.theme}</p>
              </div>
              <span className="badge">{wDone}/{w.days.length}</span>
            </div>
            <Card className="pg-days">
              {w.days.map((n) => {
                const d = getDay(n);
                const isDone = !!completed[n];
                const isNext = !allDone && n === suggested;
                return (
                  <button key={n} type="button" className={`list-item pg-day ${isDone ? 'done' : ''} ${isNext ? 'next' : ''}`}
                    onClick={() => open(n)} aria-label={`Day ${n}: ${d.title}${isDone ? ', completed' : ''}${isNext ? ', suggested next' : ''}`}>
                    <span className="pg-num" aria-hidden="true">{isDone ? '✓' : n}</span>
                    <span className="grow">
                      <span className="block pg-day-title">{d.title}</span>
                      {isNext && <span className="block tiny gold">Suggested next</span>}
                    </span>
                    <span className="chev" aria-hidden="true">›</span>
                  </button>
                );
              })}
            </Card>
          </section>
        );
      })}

      <p className="center muted tiny pg-foot">
        Teachings draw on contemplative traditions as lenses for reflection, not scientific claims.
        This program is not a substitute for professional care.
      </p>
    </Screen>
  );
}
