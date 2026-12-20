import { useEffect, useRef, useState } from 'react';
import { Screen, Card, Button, Eyebrow, Field, SpeakButton, toast, fmtDate } from '../components/ui.jsx';
import { useStore, update, addCompletion, addJournal, markSlot } from '../store.js';
import { replace } from '../nav.js';
import { getDay, PROGRAM, WEEKS } from '../content/program.js';
import { buzz } from '../lib/haptics.js';
import './Program.css';

const fmtClock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function ExerciseTimer({ minutes }) {
  const total = Math.max(1, minutes) * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const ref = useRef(null);

  useEffect(() => { setLeft(total); setRunning(false); }, [total]);
  useEffect(() => {
    if (!running) return undefined;
    ref.current = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(ref.current);
  }, [running]);
  useEffect(() => {
    if (running && left === 0) {
      setRunning(false);
      buzz(60);
      toast('Time is complete. Take a breath before you return.');
    }
  }, [left, running]);

  const finished = left === 0;
  return (
    <div className="pgd-timer">
      <span className={`pgd-clock ${running ? 'running' : ''}`} aria-live="off">{fmtClock(left)}</span>
      <div className="row">
        {(left !== total) && !running && (
          <Button variant="soft" className="btn-small" onClick={() => setLeft(total)}>Reset</Button>
        )}
        <Button variant="ghost" className="btn-small" onClick={() => {
          if (finished) { setLeft(total); setRunning(true); return; }
          setRunning((r) => !r);
        }}>
          {running ? 'Pause' : finished ? 'Again' : left === total ? `Start ${minutes}-min timer` : 'Resume'}
        </Button>
      </div>
    </div>
  );
}

export default function ProgramDay({ params = {} }) {
  const dayNum = Math.min(30, Math.max(1, Number(params.day) || 1));
  const d = getDay(dayNum);
  const program = useStore((s) => s.program) || {};
  const notes = (program.notes && program.notes[dayNum]) || {};
  const doneAt = program.completed?.[dayNum];
  const [savedToJournal, setSavedToJournal] = useState(false);
  const week = WEEKS.find((w) => w.n === d.week);

  useEffect(() => { setSavedToJournal(false); }, [dayNum]);

  const setNote = (key, value) => update((s) => {
    s.program.notes = s.program.notes || {};
    s.program.notes[dayNum] = { ...(s.program.notes[dayNum] || {}), [key]: value };
  });

  const goDay = (n) => {
    update((s) => { s.program.currentDay = n; });
    replace('programDay', { day: n });
    requestAnimationFrame(() => document.querySelector('.scroll')?.scrollTo(0, 0));
  };

  const complete = () => {
    update((s) => {
      if (!s.program.startedAt) s.program.startedAt = new Date().toISOString();
      s.program.completed = s.program.completed || {};
      s.program.completed[dayNum] = new Date().toISOString();
      s.program.currentDay = Math.min(30, dayNum + 1);
    });
    addCompletion({ type: 'program', ref: String(dayNum), title: `Day ${dayNum}: ${d.title}`, minutes: d.exercise.minutes + 5 });
    if (params.slotId) markSlot(params.slotId, { done: true, at: new Date().toISOString() });
    buzz(30);
    toast(dayNum === 30 ? 'All thirty days walked. Welcome home.' : `Day ${dayNum} complete. Well remembered.`);
  };

  const markIncomplete = () => {
    update((s) => { if (s.program.completed) delete s.program.completed[dayNum]; });
    toast(`Day ${dayNum} marked as not yet complete.`);
  };

  const saveJournal = () => {
    const lesson = d.reflection
      .map((q, i) => ({ q, a: (notes[`q${i + 1}`] || '').trim() }))
      .filter((x) => x.a)
      .map((x) => `${x.q}\n${x.a}`)
      .join('\n\n');
    addJournal({
      source: 'program',
      title: `Day ${dayNum}: ${d.title}`,
      lesson,
      response: (notes.evening || '').trim(),
      loving: d.affirmation,
    });
    setSavedToJournal(true);
    toast('Reflections saved to your journal.');
  };

  const hasNotes = ['q1', 'q2', 'q3', 'evening'].some((k) => (notes[k] || '').trim());
  const stepsText = `${d.exercise.title}. ` + d.exercise.steps.map((s, i) => `Step ${i + 1}. ${s}`).join(' ');

  return (
    <Screen title={`Day ${dayNum}`} subtitle={week?.title}>
      <article className="page-in" key={dayNum}>
        <header className="pgd-head">
          <Eyebrow>Week {d.week} · Day {dayNum}{doneAt ? ' · ✓' : ''}</Eyebrow>
          <h1 className="pgd-title">{d.title}</h1>
        </header>

        <p className="quote pgd-principle">{d.principle}</p>

        <div className="pgd-teaching">
          {d.teaching.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <SpeakButton text={`${d.title}. ${d.principle} ${d.teaching.replace(/\n\n/g, ' ')}`} label="Listen to teaching" />
        </div>

        <Card className="pgd-section pgd-example">
          <Eyebrow>A real-life moment</Eyebrow>
          <p>{d.example}</p>
        </Card>

        <Card glow className="pgd-section">
          <div className="pgd-card-head">
            <div>
              <Eyebrow>Guided exercise · {d.exercise.minutes} min</Eyebrow>
              <h3>{d.exercise.title}</h3>
            </div>
            <SpeakButton text={stepsText} label="Guide me" />
          </div>
          <ol className="pgd-steps">
            {d.exercise.steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
          <ExerciseTimer minutes={d.exercise.minutes} />
        </Card>

        <Card glow className="pgd-section pgd-affirm">
          <Eyebrow>Affirmation</Eyebrow>
          <p className="pgd-affirm-text">{d.affirmation}</p>
          <SpeakButton text={d.affirmation} label="Speak it" />
        </Card>

        <Card className="pgd-section pgd-challenge">
          <Eyebrow>Today’s challenge</Eyebrow>
          <p>{d.challenge}</p>
        </Card>

        <section className="pgd-section">
          <Eyebrow>Reflection</Eyebrow>
          {d.reflection.map((q, i) => (
            <Field key={`${dayNum}-${i}`} label={q} value={notes[`q${i + 1}`]} onChange={(v) => setNote(`q${i + 1}`, v)}
              placeholder="Write freely — this stays on your device." />
          ))}
        </section>

        <Card className="pgd-section pgd-evening">
          <Eyebrow>Evening integration</Eyebrow>
          <p>{d.evening}</p>
          <Field label="What I noticed tonight" value={notes.evening} onChange={(v) => setNote('evening', v)}
            placeholder="A few honest words before sleep…" />
        </Card>

        <div className="pgd-section">
          {doneAt ? (
            <Card className="pgd-done">
              <p className="gold serif" style={{ fontSize: '1.15em', marginBottom: 4 }}>✓ Day {dayNum} completed</p>
              <p className="muted small">on {fmtDate(doneAt)}</p>
              <Button variant="soft" className="btn-small" onClick={markIncomplete}>Mark as not complete</Button>
            </Card>
          ) : (
            <Button block onClick={complete}>Complete Day {dayNum}</Button>
          )}
          {(doneAt || hasNotes) && (
            <Button variant="ghost" block className="pgd-saved" disabled={savedToJournal || !hasNotes} onClick={saveJournal}>
              {savedToJournal ? 'Saved to journal ✓' : hasNotes ? 'Save reflections to journal' : 'Write a reflection to save it'}
            </Button>
          )}
        </div>

        <nav className="pgd-nav" aria-label="Program days">
          <Button variant="soft" disabled={dayNum <= 1} onClick={() => goDay(dayNum - 1)}>‹ Day {Math.max(1, dayNum - 1)}</Button>
          <Button variant="soft" disabled={dayNum >= PROGRAM.length} onClick={() => goDay(dayNum + 1)}>Day {Math.min(30, dayNum + 1)} ›</Button>
        </nav>
      </article>
    </Screen>
  );
}
