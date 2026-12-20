import { useState } from 'react';
import { Screen, Card, Button, Eyebrow, Sheet, Toggle, Field, toast } from '../components/ui.jsx';
import { useStore, update, markSlot, setSetting, DEFAULT_SCHEDULE, uid } from '../store.js';
import { slotsForToday, runAction, fmtClock } from '../lib/schedule.js';
import { downloadICS } from '../lib/ics.js';
import { requestReminderPermission, testReminder, notificationPermission } from '../lib/reminders.js';
import './Schedule.css';

const ACTIONS = [
  ['meditation:remembering', 'Remembering meditation'],
  ['checkin:awareness', 'Awareness check-in'],
  ['checkin:inventory', 'Emotional inventory'],
  ['checkin:control', 'Release control'],
  ['checkin:evening', 'Evening integration'],
  ['mirror', 'Relationship mirror'],
  ['fiveas', "The Five A's"],
  ['declaration', 'Daily declaration'],
  ['triggered', '60-second reset'],
];
const z = (n) => String(n).padStart(2, '0');
const plusMinutes = (mins) => { const d = new Date(Date.now() + mins * 60000); return `${z(d.getHours())}:${z(d.getMinutes())}`; };
const STATUS = { done: 'Done', due: 'Now', upcoming: 'Later', skipped: 'Resting', snoozed: 'Snoozed' };

export default function Schedule() {
  const state = useStore();
  const [editing, setEditing] = useState(false);
  const slots = slotsForToday(state);
  const doneCount = slots.filter((s) => s.done).length;

  return (
    <Screen title="Daily Schedule" subtitle={editing ? 'Shape your rhythm' : `${doneCount} of ${slots.length} today`}
      right={<button className="icon-btn sc-edit-btn" aria-label={editing ? 'Finish editing' : 'Edit schedule'} onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</button>}>
      {editing ? <EditSchedule schedule={state.schedule} /> : <Today slots={slots} />}
      <Reminders settings={state.settings} />
      <Calendar schedule={state.schedule} />
    </Screen>
  );
}

function Today({ slots }) {
  const [open, setOpen] = useState(null);
  const [moveTo, setMoveTo] = useState('');
  const slot = slots.find((s) => s.id === open);
  const close = () => { setOpen(null); setMoveTo(''); };

  if (!slots.length) return <Card><p className="muted">No practices are turned on. Tap Edit to choose a gentle rhythm for your day.</p></Card>;

  return (
    <>
      <p className="muted small">A rhythm, not a rulebook. Whatever you return to is enough.</p>
      <ol className="sc-timeline">
        {slots.map((s) => {
          const st = s.snoozed && s.status === 'upcoming' ? 'snoozed' : s.status;
          return (
            <li key={s.id} className={`sc-slot sc-${st}`}>
              <span className="sc-node" aria-hidden="true" />
              <div className="sc-slot-body">
                <div className="row-between">
                  <span className="sc-time serif">{fmtClock(s.time)}{s.time !== s.origTime && <span className="muted tiny"> (was {fmtClock(s.origTime)})</span>}</span>
                  <span className={`sc-status sc-status-${st}`}>{STATUS[st]}</span>
                </div>
                <h3>{s.title}</h3>
                <p className="muted small">{s.desc}</p>
                {!s.done && !s.skipped ? (
                  <div className="sc-actions">
                    <Button className="btn-small" variant={s.status === 'due' ? 'primary' : 'soft'} onClick={() => runAction(s.action, s.id)}>Start</Button>
                    <Button className="btn-small" variant="ghost" onClick={() => { markSlot(s.id, { done: true, at: new Date().toISOString() }); toast('Marked done — beautifully held'); }}>Done</Button>
                    <Button className="btn-small" variant="ghost" onClick={() => setOpen(s.id)} aria-label={`More options for ${s.title}`}>•••</Button>
                  </div>
                ) : (
                  <button className="sc-undo muted tiny" onClick={() => markSlot(s.id, { done: false, skipped: false })}>{s.done ? 'Mark not done' : 'Bring it back today'}</button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <Sheet open={!!slot} onClose={close} title={slot?.title}>
        {slot && (
          <div className="stack">
            <div className="btn-row">
              <Button variant="soft" onClick={() => { markSlot(slot.id, { snoozedUntil: plusMinutes(15), movedTo: null }); toast('Snoozed 15 minutes'); close(); }}>Snooze 15 min</Button>
              <Button variant="soft" onClick={() => { markSlot(slot.id, { snoozedUntil: plusMinutes(60), movedTo: null }); toast('Snoozed 1 hour'); close(); }}>Snooze 1 hr</Button>
            </div>
            <label className="field">
              <span className="field-label">Move to a different time today</span>
              <div className="row">
                <input className="input" type="time" value={moveTo || slot.time} onChange={(e) => setMoveTo(e.target.value)} />
                <Button variant="soft" onClick={() => { if (!moveTo) return close(); markSlot(slot.id, { movedTo: moveTo, snoozedUntil: null }); toast(`Moved to ${fmtClock(moveTo)}`); close(); }}>Move</Button>
              </div>
            </label>
            <Button variant="ghost" block onClick={() => { markSlot(slot.id, { skipped: true }); toast('Resting from this one today. That is okay.'); close(); }}>Let this one rest today</Button>
            <p className="muted tiny center">Skipping is not failing. Tomorrow it will be here again.</p>
          </div>
        )}
      </Sheet>
    </>
  );
}

function EditSchedule({ schedule }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ title: '', desc: '', time: '08:00', action: 'checkin:awareness' });
  const [confirmReset, setConfirmReset] = useState(false);
  const patch = (id, p) => update((s) => { const i = s.schedule.findIndex((x) => x.id === id); if (i >= 0) s.schedule[i] = { ...s.schedule[i], ...p }; });
  const remove = (id) => update((s) => { s.schedule = s.schedule.filter((x) => x.id !== id); });
  const sorted = [...schedule].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      {sorted.map((s) => (
        <Card key={s.id} className={`sc-edit ${s.enabled ? '' : 'sc-off'}`}>
          <div className="row-between">
            <input className="input sc-time-input" type="time" value={s.time} aria-label={`Time for ${s.title}`} onChange={(e) => e.target.value && patch(s.id, { time: e.target.value })} />
            <input type="checkbox" role="switch" className="switch" checked={!!s.enabled} aria-label={`Enable ${s.title}`} onChange={(e) => patch(s.id, { enabled: e.target.checked })} />
          </div>
          <input className="input sc-title-input" value={s.title} aria-label="Title" onChange={(e) => patch(s.id, { title: e.target.value })} />
          <textarea className="input" rows={2} value={s.desc} aria-label="Description" onChange={(e) => patch(s.id, { desc: e.target.value })} />
          <div className="row-between sc-edit-foot">
            <select className="input sc-select" value={s.action} aria-label="Practice" onChange={(e) => patch(s.id, { action: e.target.value })}>
              {ACTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <button className="sc-delete" aria-label={`Delete ${s.title}`} onClick={() => { remove(s.id); toast('Removed'); }}>Delete</button>
          </div>
        </Card>
      ))}

      <div className="btn-row">
        <Button variant="soft" onClick={() => setAdding(true)}>+ Add a practice</Button>
        <Button variant="ghost" onClick={() => setConfirmReset(true)}>Restore defaults</Button>
      </div>

      <Sheet open={adding} onClose={() => setAdding(false)} title="Add a practice">
        <Field single label="Title" value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} placeholder="e.g. Midday pause" />
        <Field label="Description" rows={2} value={draft.desc} onChange={(v) => setDraft({ ...draft, desc: v })} placeholder="A short invitation to yourself" />
        <label className="field"><span className="field-label">Time</span><input className="input" type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} /></label>
        <label className="field"><span className="field-label">Practice</span>
          <select className="input" value={draft.action} onChange={(e) => setDraft({ ...draft, action: e.target.value })}>
            {ACTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <Button block disabled={!draft.title.trim() || !draft.time} onClick={() => {
          update((s) => { s.schedule.push({ id: 'c-' + uid(), enabled: true, ...draft, title: draft.title.trim() }); });
          setDraft({ title: '', desc: '', time: '08:00', action: 'checkin:awareness' }); setAdding(false); toast('Added to your day');
        }}>Add</Button>
      </Sheet>

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Restore the default rhythm?">
        <p className="muted center">Your custom times and practices will be replaced with the six default moments.</p>
        <div className="btn-row">
          <Button variant="soft" onClick={() => setConfirmReset(false)}>Cancel</Button>
          <Button onClick={() => { update((s) => { s.schedule = structuredClone(DEFAULT_SCHEDULE); }); setConfirmReset(false); toast('Defaults restored'); }}>Restore</Button>
        </div>
      </Sheet>
    </>
  );
}

function Reminders({ settings }) {
  const [perm, setPerm] = useState(notificationPermission());
  const enable = async (on) => {
    if (!on) { setSetting('reminders', false); return; }
    const p = await requestReminderPermission(); setPerm(p);
    if (p === 'granted') { setSetting('reminders', true); toast('Reminders on'); }
    else { setSetting('reminders', false); toast(p === 'unsupported' ? 'Notifications are not available here' : 'Permission was not granted'); }
  };
  return (
    <>
      <Eyebrow>Reminders</Eyebrow>
      <Card>
        <Toggle label="Notifications" hint={perm === 'denied' ? 'Blocked in browser settings — you can allow them there.' : perm === 'unsupported' ? 'Not supported in this browser. In-app reminders still appear.' : 'A gentle nudge at each practice time.'}
          checked={settings.reminders && perm === 'granted'} onChange={enable} />
        <Button variant="ghost" className="btn-small sc-test" onClick={async () => { const ok = await testReminder(); if (!ok && perm !== 'granted') toast('Shown in-app only — notifications are off'); }}>Send a test reminder</Button>
        <div className="sc-explain small muted">
          <p><strong className="gold">What works where</strong></p>
          <ul>
            <li>In-app reminders appear whenever REMEMBER is open, or was recently in the background.</li>
            <li>Web apps can't wake a closed phone at an exact time, so notifications are best-effort.</li>
            <li>On iPhone, web notifications need iOS 16.4 or later and REMEMBER added to your Home Screen (Share → Add to Home Screen), opened from there.</li>
            <li>For reminders you can count on, add your schedule to your calendar below — its alarms work even when the app is closed.</li>
          </ul>
        </div>
      </Card>
    </>
  );
}

function Calendar({ schedule }) {
  const enabled = schedule.filter((s) => s.enabled);
  const fname = (s) => `remember-${(s.title || 'practice').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  return (
    <>
      <Eyebrow>Calendar</Eyebrow>
      <Card>
        <p className="small muted">Adds daily repeating events with an alert at each time. Open the downloaded file to add it to Apple Calendar, Google Calendar or Outlook.</p>
        <Button block disabled={!enabled.length} onClick={() => { downloadICS(enabled, 'remember-schedule.ics'); toast('Calendar file created'); }}>Add all to calendar (.ics)</Button>
        <div className="sc-ics-list">
          {enabled.map((s) => (
            <button key={s.id} className="list-item" onClick={() => { downloadICS([s], fname(s)); toast(`${s.title} — calendar file created`); }}>
              <span className="grow"><span className="block">{s.title}</span><span className="muted tiny">{fmtClock(s.time)} daily</span></span>
              <span className="gold small">.ics</span>
            </button>
          ))}
        </div>
      </Card>
    </>
  );
}
