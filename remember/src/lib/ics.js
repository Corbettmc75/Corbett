// Calendar export (RFC 5545). Builds daily recurring events with a reminder alarm,
// so practice reminders work even when the app is closed.
import { download } from '../store.js';

const CRLF = '\r\n';

/** Escape TEXT values per RFC 5545 §3.3.11. */
const esc = (s = '') => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Fold lines longer than 75 octets (UTF-8 aware) with CRLF + space. */
function fold(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = ''; let len = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    const limit = out.length ? 74 : 75; // continuation lines start with a space
    if (len + n > limit) { out.push(cur); cur = ''; len = 0; }
    cur += ch; len += n;
  }
  if (cur) out.push(cur);
  return out.join(CRLF + ' ');
}

const z = (n) => String(n).padStart(2, '0');
const stampUTC = (d) => `${d.getUTCFullYear()}${z(d.getUTCMonth() + 1)}${z(d.getUTCDate())}T${z(d.getUTCHours())}${z(d.getUTCMinutes())}${z(d.getUTCSeconds())}Z`;
const localFloating = (d) => `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}T${z(d.getHours())}${z(d.getMinutes())}00`;

/**
 * Build an iCalendar file for schedule slots.
 * Times are "floating" local times, so 07:00 stays 07:00 wherever the phone is.
 */
export function buildICS(slots, { recurring = true, start = new Date() } = {}) {
  const now = new Date();
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//REMEMBER//Practice Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:REMEMBER practice',
  ];
  for (const s of slots) {
    if (!s || !s.time) continue;
    const [h, m] = s.time.split(':').map(Number);
    const d = new Date(start); d.setHours(h, m, 0, 0);
    if (!recurring && d < now) d.setDate(d.getDate() + 1); // a one-off slot already passed → tomorrow
    const end = new Date(d.getTime() + 10 * 60000);
    const title = s.title || 'Practice';
    const desc = [s.desc, 'Open REMEMBER to begin. Withdraw your belief, not your love.'].filter(Boolean).join('\n\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:remember-${s.id || title.replace(/\W+/g, '-').toLowerCase()}-${recurring ? 'daily' : localFloating(d)}@remember.app`,
      `DTSTAMP:${stampUTC(now)}`,
      `DTSTART:${localFloating(d)}`,
      `DTEND:${localFloating(end)}`,
      ...(recurring ? ['RRULE:FREQ=DAILY'] : []),
      `SUMMARY:${esc(title)}`,
      `DESCRIPTION:${esc(desc)}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(title)}`,
      'TRIGGER:-PT0M',
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join(CRLF) + CRLF;
}

/** Build and download an .ics file. */
export function downloadICS(slots, filename = 'remember-schedule.ics', opts) {
  download(filename, buildICS(slots, opts), 'text/calendar;charset=utf-8');
}
