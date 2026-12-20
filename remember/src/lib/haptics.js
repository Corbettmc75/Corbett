import { getState } from '../store.js';
export function buzz(ms = 10) { try { if (getState().settings.haptics && navigator.vibrate) navigator.vibrate(ms); } catch {} }
