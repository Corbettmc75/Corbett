// Optional live AI for the Spiritual Companions.
// Security model: the app never holds an API key. It only talks to an endpoint the person configures
// (their own proxy — see server/proxy.mjs), and only after they have turned AI on AND consented.
import { getState } from '../store.js';

const TIMEOUT_MS = 25000;
const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;

/** True only when live AI is switched on, an endpoint is set, and consent was given. */
export function aiAvailable(settings = getState().settings) {
  return !!(settings && settings.aiEnabled && settings.aiEndpoint && String(settings.aiEndpoint).trim() && settings.aiConsent);
}

/** Host name of the configured endpoint, for consent prompts. */
export function endpointHost(settings = getState().settings) {
  try { return new URL(settings.aiEndpoint).host; } catch { return settings?.aiEndpoint || 'your AI endpoint'; }
}

/**
 * Ask a companion via the configured proxy.
 * messages: [{ role: 'user'|'assistant', content }] (also accepts { role: 'guide', text } from stored chats).
 * Resolves to the reply text; rejects with a friendly Error.
 */
export async function askAI({ companion, messages }) {
  const settings = getState().settings;
  if (!aiAvailable(settings)) throw new Error('Live AI is not set up. Using the offline guide.');
  let url;
  try {
    url = new URL(String(settings.aiEndpoint).trim());
    if (!/^https?:$/.test(url.protocol)) throw new Error();
  } catch { throw new Error('The AI endpoint in Settings is not a valid web address.'); }

  const clean = (messages || [])
    .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content ?? m.text ?? '').slice(0, MAX_CHARS) }))
    .filter((m) => m.content.trim());
  // The conversation must start with a user turn.
  while (clean.length && clean[0].role !== 'user') clean.shift();
  const trimmed = clean.slice(-MAX_MESSAGES);
  while (trimmed.length && trimmed[0].role !== 'user') trimmed.shift();
  if (!trimmed.length) throw new Error('There is nothing to send yet.');

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ system: companion?.systemPrompt || '', messages: trimmed }),
      signal: ctrl.signal,
      credentials: 'omit',
      cache: 'no-store',
    });
  } catch (e) {
    if (e?.name === 'AbortError') throw new Error('The AI guide took too long to answer.');
    throw new Error('Could not reach the AI endpoint. Check your connection or that the proxy is running.');
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try { data = await res.json(); } catch { /* non-JSON */ }
  if (!res.ok) {
    if (res.status === 429) throw new Error('The AI guide is busy right now. Try again in a moment.');
    if (res.status === 413) throw new Error('That message is too long for the AI guide.');
    throw new Error((data && typeof data.error === 'string' && data.error.length < 200 ? data.error : null) || `The AI endpoint returned an error (${res.status}).`);
  }
  const text = data && typeof data.text === 'string' ? data.text.trim() : '';
  if (!text) throw new Error('The AI guide sent an empty reply.');
  return text;
}

// Per-session consent: asked once per app session before the first live message (Companion and Council share it).
let sessionConsent = false;
export const hasSessionConsent = () => sessionConsent;
export function grantSessionConsent() { sessionConsent = true; }
