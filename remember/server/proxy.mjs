#!/usr/bin/env node
// REMEMBER — tiny companion proxy. Dependency-free (Node 18+: node:http + global fetch).
// Holds ANTHROPIC_API_KEY server-side so the app never sees a key.
// POST /api/companion  { system, messages: [{ role: 'user'|'assistant', content }] }  ->  { text }
// Message content is never logged.
import http from 'node:http';

const PORT = Number(process.env.PORT) || 8787;
const API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const ALLOWED = (process.env.ALLOWED_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',').map((s) => s.trim()).filter(Boolean);
const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;
const MAX_SYSTEM = 8000;
const MAX_BODY = 128 * 1024;
const UPSTREAM_TIMEOUT = 24000;
// Models that accept the server-side refusal fallback (beta). Others are called without it.
const FALLBACK_MODELS = /^claude-(sonnet-5-5|opus-5-5|opus-5|fable-5-1|fable-5-2)$/;

// Very small per-IP rate limit: 30 requests / 5 minutes.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 30;
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && (ALLOWED.includes('*') || ALLOWED.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED.includes('*') ? '*' : origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
    return true;
  }
  return !origin; // non-browser clients (curl) have no Origin
}

function send(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function validate(body) {
  if (!body || typeof body !== 'object') return 'Invalid JSON body.';
  const { system = '', messages } = body;
  if (typeof system !== 'string' || system.length > MAX_SYSTEM) return 'Invalid system prompt.';
  if (!Array.isArray(messages) || !messages.length) return 'messages must be a non-empty array.';
  if (messages.length > MAX_MESSAGES) return `At most ${MAX_MESSAGES} messages.`;
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) return 'Each message needs role user or assistant.';
    if (typeof m.content !== 'string' || !m.content.trim()) return 'Each message needs text content.';
    if (m.content.length > MAX_CHARS) return `Each message must be at most ${MAX_CHARS} characters.`;
  }
  if (messages[0].role !== 'user') return 'The first message must be from the user.';
  if (messages[messages.length - 1].role !== 'user') return 'The last message must be from the user.';
  return null;
}

async function callClaude(system, messages, plain = false) {
  const payload = {
    model: MODEL,
    max_tokens: 400,
    system,
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  };
  if (!plain) payload.output_config = { effort: 'low' }; // short, conversational replies
  const headers = {
    'content-type': 'application/json',
    'x-api-key': API_KEY,
    'anthropic-version': '2023-06-01',
  };
  if (!plain && FALLBACK_MODELS.test(MODEL)) {
    headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
    payload.fallbacks = 'default';
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), UPSTREAM_TIMEOUT);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers, body: JSON.stringify(payload), signal: ctrl.signal });
    const data = await r.json().catch(() => null);
    if (r.status === 400 && !plain) {
      // An optional setting (effort / fallback beta) may not be supported by this model or account: retry without them.
      clearTimeout(timer);
      return callClaude(system, messages, true);
    }
    if (!r.ok) {
      const kind = data?.error?.type || 'error';
      console.warn(`[proxy] upstream ${r.status} ${kind}`); // status only, never content
      const status = r.status === 429 || r.status === 529 ? 429 : 502;
      throw Object.assign(new Error(status === 429 ? 'The AI service is busy. Please try again shortly.' : 'The AI service returned an error.'), { status });
    }
    if (data?.stop_reason === 'refusal') {
      return 'I would rather not respond to that directly. If you are going through something hard, please reach out to someone you trust or a local crisis line (988 in the US).';
    }
    const text = (data?.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    if (!text) throw Object.assign(new Error('Empty reply from the AI service.'), { status: 502 });
    return text;
  } catch (e) {
    if (e.name === 'AbortError') throw Object.assign(new Error('The AI service timed out.'), { status: 504 });
    if (e.status) throw e;
    throw Object.assign(new Error('Could not reach the AI service.'), { status: 502 });
  } finally {
    clearTimeout(timer);
  }
}

const server = http.createServer(async (req, res) => {
  const okOrigin = cors(req, res);
  const path = (req.url || '').split('?')[0];
  if (req.method === 'OPTIONS') { res.writeHead(okOrigin ? 204 : 403); return res.end(); }
  if (req.method === 'GET' && path === '/health') return send(res, 200, { ok: true, model: MODEL, keyConfigured: !!API_KEY });
  if (path !== '/api/companion') return send(res, 404, { error: 'Not found.' });
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  if (!okOrigin) return send(res, 403, { error: 'Origin not allowed.' });
  if (!API_KEY) return send(res, 500, { error: 'The proxy has no ANTHROPIC_API_KEY configured.' });
  if (!/application\/json/i.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'Send JSON.' });
  const ip = req.socket.remoteAddress || 'unknown';
  if (limited(ip)) return send(res, 429, { error: 'Too many requests. Please slow down.' });

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) { return send(res, e.status || 400, { error: e.status === 413 ? 'Request too large.' : 'Invalid JSON body.' }); }
  const problem = validate(body);
  if (problem) return send(res, 400, { error: problem });

  try {
    const text = await callClaude(body.system || '', body.messages);
    send(res, 200, { text });
  } catch (e) {
    send(res, e.status || 500, { error: e.message || 'Something went wrong.' });
  }
});

server.listen(PORT, () => {
  console.log(`REMEMBER companion proxy on http://localhost:${PORT}/api/companion (model ${MODEL})`);
  console.log(`Allowed origins: ${ALLOWED.join(', ')}`);
  if (!API_KEY) console.warn('Warning: ANTHROPIC_API_KEY is not set; requests will fail.');
});
