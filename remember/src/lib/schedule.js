// Schedule helpers shared by Home, Schedule and reminders.
import { go } from '../nav.js';
import { todayKey } from '../store.js';

export const toMinutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const fmtClock = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
};

/** Today's slots with effective time (after snooze / reschedule) and status. */
export function slotsForToday(state, now = new Date()) {
  const log = state.scheduleLog[todayKey(now)] || {};
  const nowM = now.getHours() * 60 + now.getMinutes();
  return state.schedule.filter((s) => s.enabled).map((s) => {
    const l = log[s.id] || {};
    const time = l.movedTo || l.snoozedUntil || s.time;
    const done = !!l.done; const skipped = !!l.skipped;
    const status = done ? 'done' : skipped ? 'skipped' : toMinutes(time) <= nowM ? 'due' : 'upcoming';
    return { ...s, time, origTime: s.time, done, skipped, status, snoozed: !!l.snoozedUntil };
  }).sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
}

/** The next slot that is not done: a due one first, else the next upcoming. */
export function nextSlot(state, now = new Date()) {
  const slots = slotsForToday(state, now).filter((s) => !s.done && !s.skipped);
  return slots.find((s) => s.status === 'due') || slots.find((s) => s.status === 'upcoming') || null;
}

/** Open the practice a slot points at. */
export function runAction(action, slotId) {
  const [kind, arg] = (action || '').split(':');
  if (kind === 'meditation') return go('meditation', { id: arg, length: 'short', slotId });
  if (kind === 'checkin') return go('checkin', { id: arg, slotId });
  if (kind === 'mirror') return go('mirror', { slotId });
  if (kind === 'fiveas') return go('fiveas', { slotId });
  if (kind === 'triggered') return go('triggered', { slotId });
  if (kind === 'declaration') return go('declaration', { slotId });
  return go('checkin', { id: arg || 'awareness', slotId });
}
