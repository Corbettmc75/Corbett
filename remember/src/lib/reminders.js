// Practice reminders. Web apps cannot schedule true alarms, so this checks the schedule
// every 30 seconds while the app (or installed PWA) is running and shows a notification
// plus an in-app toast when a slot arrives. For guaranteed alarms, export to calendar (.ics).
import { getState, todayKey } from '../store.js';
import { slotsForToday, toMinutes } from './schedule.js';
import { toast } from '../components/ui.jsx';

const NKEY = 'remember.notified';
const WINDOW_MIN = 10; // only remind for slots that arrived within the last 10 minutes

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;
export const notificationPermission = () => (notificationsSupported() ? Notification.permission : 'unsupported');

function readNotified() {
  try {
    const v = JSON.parse(localStorage.getItem(NKEY) || '{}');
    return v && v.day === todayKey() ? v : { day: todayKey(), ids: {} };
  } catch { return { day: todayKey(), ids: {} }; }
}
function writeNotified(v) { try { localStorage.setItem(NKEY, JSON.stringify(v)); } catch { /* ignore */ } }

/** Show a system notification (via the service worker when possible). Returns true if shown. */
export async function showNotification(title, body, tag = 'remember') {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false;
  const opts = { body, tag, icon: './icon-192.png', badge: './icon-192.png', data: { url: './' } };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg && reg.showNotification) { await reg.showNotification(title, opts); return true; }
  } catch { /* fall through */ }
  try { new Notification(title, opts); return true; } catch { return false; }
}

/** One pass: notify for any slot whose time has just arrived. Exported for testing. */
export function checkReminders(now = new Date()) {
  const state = getState();
  const notified = readNotified();
  const nowM = now.getHours() * 60 + now.getMinutes();
  let changed = false;
  for (const s of slotsForToday(state, now)) {
    if (s.done || s.skipped) continue;
    const t = toMinutes(s.time);
    const key = `${s.id}@${s.time}`; // a snooze/reschedule gets its own reminder
    if (notified.ids[key] || t > nowM || nowM - t > WINDOW_MIN) continue;
    notified.ids[key] = true; changed = true;
    toast(`${s.title} — ${s.desc || 'a moment to return'}`);
    if (state.settings.reminders) showNotification(s.title, s.desc || 'A gentle moment to return to awareness.', `slot-${s.id}`);
  }
  if (changed) writeNotified(notified);
}

/** Start the loop. Called once from App. Returns a cleanup function. */
export function startReminderLoop() {
  if (typeof window === 'undefined') return () => {};
  const tick = () => { try { checkReminders(); } catch { /* never break the app */ } };
  const first = setTimeout(tick, 1500);
  const id = setInterval(tick, 30000);
  const onVis = () => { if (document.visibilityState === 'visible') tick(); };
  document.addEventListener('visibilitychange', onVis);
  return () => { clearTimeout(first); clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
}

/** Ask for notification permission. Resolves to 'granted' | 'denied' | 'default' | 'unsupported'. */
export async function requestReminderPermission() {
  if (!notificationsSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try { return await Notification.requestPermission(); } catch { return Notification.permission; }
}

/** Fire a sample reminder now. */
export async function testReminder() {
  toast('This is how a reminder will look in the app.');
  return showNotification('REMEMBER', 'A gentle reminder: pause, breathe, and notice who is aware.', 'remember-test');
}
