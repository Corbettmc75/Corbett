// REMEMBER — local-first data store.
// Everything lives in localStorage on this device. Nothing is sent anywhere
// unless the person turns on the optional AI guide AND consents per request.
import { useSyncExternalStore } from 'react';

const KEY = 'remember.v1';

export const DEFAULT_SCHEDULE = [
  { id: 'morning', time: '07:00', title: 'Morning remembrance', desc: '5-minute awareness meditation and daily intention.', action: 'meditation:remembering', enabled: true },
  { id: 'awareness', time: '09:30', title: 'Awareness check', desc: 'What am I giving my attention to?', action: 'checkin:awareness', enabled: true },
  { id: 'inventory', time: '12:00', title: 'Emotional inventory', desc: 'What am I feeling, believing and carrying?', action: 'checkin:inventory', enabled: true },
  { id: 'control', time: '15:00', title: 'Release control', desc: 'What am I trying to force or manipulate?', action: 'checkin:control', enabled: true },
  { id: 'mirror', time: '18:00', title: 'Relationship mirror', desc: 'What did another person reveal about my own beliefs today?', action: 'mirror', enabled: true },
  { id: 'evening', time: '21:00', title: 'Evening integration', desc: 'Review triggers, practice forgiveness and journal.', action: 'checkin:evening', enabled: true },
];

export const DEFAULT_STATE = {
  version: 1,
  profile: { name: '', onboarded: false, createdAt: null },
  settings: {
    reducedMotion: null,      // null = follow the device setting
    ambientSound: false,
    voiceGuidance: false,
    voiceRate: 0.9,
    textScale: 1,
    reminders: false,         // browser notifications while app is open / installed
    aiEnabled: false,         // optional live AI companion
    aiEndpoint: '',           // URL of the user's own proxy (server/proxy.mjs). No keys stored here.
    aiConsent: false,         // explicit consent to send the typed situation to that endpoint
    haptics: true,
  },
  schedule: DEFAULT_SCHEDULE,
  // per-day schedule state: { 'YYYY-MM-DD': { [slotId]: { done: true, at, snoozedUntil, movedTo } } }
  scheduleLog: {},
  // completions: { id, type, ref, title, at (ISO), minutes, before?, after? }
  // type ∈ triggered | fiveas | simulator | meditation | program | mirror | declaration | checkin | council | remember
  completions: [],
  // journal entries — see JOURNAL_FIELDS
  journal: [],
  // intentions: { 'YYYY-MM-DD': 'text' }
  intentions: {},
  // moods: [{ at, state, note }]
  moods: [],
  program: { startedAt: null, currentDay: 1, completed: {} /* day -> ISO */, notes: {} /* day -> {q1,q2,q3,evening} */ },
  companionChats: {}, // companionId -> [{role:'user'|'guide', text, source:'offline'|'ai', at}]
};

export const JOURNAL_FIELDS = [
  ['trigger', 'Trigger', 'What happened?'],
  ['thought', 'Original thought', 'The thought that arose'],
  ['emotion', 'Emotion', 'e.g. fear, anger, jealousy'],
  ['belief', 'Underlying belief', 'What was I believing?'],
  ['fear', 'Fear', 'What was I afraid of?'],
  ['attachment', 'Attachment', 'What was I holding on to?'],
  ['response', 'Chosen response', 'How did I choose to respond?'],
  ['lesson', 'Lesson learned', ''],
  ['loving', 'Loving alternative', 'What would love have chosen?'],
  ['gratitude', 'Gratitude', 'Something I am grateful for'],
];
// A journal entry: { id, at, updatedAt, source, title, intensityBefore (0-10|null), intensityAfter, patterns:[ids], ...JOURNAL_FIELDS keys, notes }

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const data = JSON.parse(raw);
    return merge(structuredClone(DEFAULT_STATE), data);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function merge(base, data) {
  for (const k of Object.keys(data || {})) {
    const v = data[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      base[k] = merge(base[k], v);
    } else {
      base[k] = v;
    }
  }
  return base;
}

let state = load();
const listeners = new Set();

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or private mode */ }
}

export function getState() { return state; }

/** Update immutably-ish: fn receives a draft clone and may mutate it, or return a new state. */
export function update(fn) {
  const draft = structuredClone(state);
  const out = fn(draft);
  state = out || draft;
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(l) { listeners.add(l); return () => listeners.delete(l); }

/** React hook. useStore() → whole state; useStore(s => s.journal) → slice. */
export function useStore(selector = (s) => s) {
  return selector(useSyncExternalStore(subscribe, getState, getState));
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const todayKey = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

// ---------- Actions ----------

export function addCompletion({ type, ref = '', title = '', minutes = 1, before = null, after = null }) {
  const c = { id: uid(), type, ref, title, minutes, before, after, at: new Date().toISOString() };
  update((s) => { s.completions.push(c); });
  return c;
}

export function addJournal(entry) {
  const e = { id: uid(), at: new Date().toISOString(), updatedAt: null, source: 'manual', patterns: [], intensityBefore: null, intensityAfter: null, ...entry };
  update((s) => { s.journal.unshift(e); });
  return e;
}

export function updateJournal(id, patch) {
  update((s) => {
    const i = s.journal.findIndex((e) => e.id === id);
    if (i >= 0) s.journal[i] = { ...s.journal[i], ...patch, updatedAt: new Date().toISOString() };
  });
}

export function deleteJournal(id) {
  update((s) => { s.journal = s.journal.filter((e) => e.id !== id); });
}

export function setSetting(key, value) { update((s) => { s.settings[key] = value; }); }

export function setIntention(text, day = todayKey()) { update((s) => { s.intentions[day] = text; }); }

export function addMood(stateName, note = '') {
  update((s) => { s.moods.push({ at: new Date().toISOString(), state: stateName, note }); });
}

export function markSlot(slotId, patch, day = todayKey()) {
  update((s) => {
    s.scheduleLog[day] = s.scheduleLog[day] || {};
    s.scheduleLog[day][slotId] = { ...(s.scheduleLog[day][slotId] || {}), ...patch };
  });
}

export function exportAll() { return JSON.stringify(state, null, 2); }

export function importAll(json) {
  const data = JSON.parse(json);
  if (!data || typeof data !== 'object' || !('journal' in data)) throw new Error('This does not look like a REMEMBER backup.');
  update(() => merge(structuredClone(DEFAULT_STATE), data));
}

export function wipeAll() {
  localStorage.removeItem(KEY);
  update(() => structuredClone(DEFAULT_STATE));
}

/** Trigger a file download of text content. */
export function download(filename, text, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Whether motion should be reduced, honoring the user override first. */
export function prefersReducedMotion() {
  const o = state.settings.reducedMotion;
  if (o === true || o === false) return o;
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
