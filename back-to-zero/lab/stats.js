// Pure functions: schedule, scoring, tests, CSV reading. No page access here.
const SIX = ['breath', 'heart', 'grat', 'vis', 'obs', 'love'];
const BANDS = ['alpha', 'beta', 'theta', 'delta', 'gamma'];
const num = v => (v === '' || v == null || !isFinite(+v) ? null : +v);
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const sd = a => { if (a.length < 2) return null; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
const diff = (s, k) => { const a = num(s.before?.[k]), b = num(s.during?.[k]); return a == null || b == null ? null : b - a; };

function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function makePairs(f, block, r, count = 5) {
  return Array.from({ length: count }, (_, i) => { const first = r() < .5; return [{ st: 'final', b: block + i, f, rest: first }, { st: 'final', b: block + i, f, rest: !first }]; }).flat();
}
function makeSchedule(r = Math.random) {
  const out = Array.from({ length: 4 }, () => ({ st: 'base', c: 'rest' }));
  const th = shuffle(Object.keys(RELEASE), r);
  for (let b = 0; b < 2; b++) {
    let block;
    do block = shuffle([...SIX.map(c => ({ st: 'screen', c, b })), ...[0, 1].map(i => ({ st: 'screen', c: 'rel', t: th[b * 2 + i], b }))], r);
    while (block.some((x, i) => { const p = i ? block[i - 1] : out[out.length - 1]; return p.c === x.c; }));
    out.push(...block);
  }
  return out.concat(makePairs(0, 0, r));
}
const condOf = (slot, set) => slot.st !== 'final' ? slot.c : !set.finalists?.[slot.f] ? null : slot.rest ? 'rest' : set.finalists[slot.f]; // null until a finalist is chosen

// What each metric is, and which direction counts toward the score (0 = never scored).
const METRICS = {
  score: { n: 'Overall score', u: '' }, hr: { n: 'Heart rate', u: ' bpm', d: -1 }, hrv: { n: 'HRV', u: ' ms', d: 1 }, alpha: { n: 'Alpha share', u: ' pts', d: 1 },
  coh: { n: 'Coherence', u: ' pts' }, resp: { n: 'Breaths per minute', u: '' },
};
const rawValue = diff;

function analyse(sits, eegOK = true) {
  const good = sits.filter(s => !s.bad), rank = good.filter(s => s.cond !== 'rel');
  const stat = {};
  // Noise = pooled spread between repeats of the same practice; centre = your quiet-rest average.
  const pooled = get => { let ss = 0, df = 0; for (const c of ['rest', ...SIX]) { const v = rank.filter(s => s.cond === c).map(get).filter(x => x != null); if (v.length > 1) { const m = mean(v); ss += v.reduce((a, x) => a + (x - m) ** 2, 0); df += v.length - 1; } } return df >= 2 ? Math.sqrt(ss / df) : null; };
  const restOf = get => rank.filter(s => s.cond === 'rest').map(get).filter(x => x != null);
  for (const k of [...BANDS, 'hr', 'hrv', 'resp', 'att', 'rel', 'coh']) { const g = s => rawValue(s, k), r = restOf(g); stat[k] = { rest: mean(r), n: r.length, sd: pooled(g), restSd: sd(r) }; }
  const z = (s, k) => { const v = rawValue(s, k), t = stat[k]; if (v == null || t.n < 3 || !(t.sd > 0)) return null; return Math.max(-3, Math.min(3, METRICS[k].d * (v - t.rest) / t.sd)); };
  const avg = a => mean(a.filter(x => x != null));
  const scored = good.map(s => {
    const body = avg([z(s, 'hr'), z(s, 'hrv')]), brain = eegOK ? z(s, 'alpha') : null;
    const all = avg([body, brain]);
    return { ...s, score: all == null ? null : 50 + 10 * all };
  });
  const val = (s, k) => k === 'score' ? s.score : rawValue(s, k);
  const summary = k => {
    const g = s => val(s, k), rs = scored.filter(s => s.cond === 'rest').map(g).filter(x => x != null);
    let ss = 0, df = 0; const rows = ['rest', ...SIX].map(c => { const p = scored.filter(s => s.cond === c && g(s) != null), v = p.map(g); const m = mean(v); if (v.length > 1) { ss += v.reduce((a, x) => a + (x - m) ** 2, 0); df += v.length - 1; } return { c, p, v, m }; });
    const noise = df >= 2 ? Math.sqrt(ss / df) : null, rm = mean(rs);
    return { rows, noise, rest: rm, k };
  };
  return { scored, stat, val, summary };
}
// Ranking from the screening stage only, so the final test stays independent.
function screening(sits, eegOK) {
  const A = analyse(sits.filter(s => s.st !== 'final'), eegOK), S = A.summary('score');
  const rows = S.rows.filter(r => r.c !== 'rest' && r.m != null).map(r => ({ ...r, beat: r.v.filter(x => x > S.rest).length })).sort((a, b) => b.m - a.m);
  const gap = rows.length > 1 ? rows[0].m - rows[1].m : null, need = S.noise && rows.length > 1 ? 2 * S.noise * Math.sqrt(1 / rows[0].v.length + 1 / rows[1].v.length) : null;
  return { rows, gap, need, clear: gap != null && need != null && gap > need, rest: S.rest };
}
// Exact paired randomization test: flip every pair both ways and see how rare your result is.
function headToHead(scored, sched, f) {
  const by = {}; scored.forEach(s => { const x = sched[s.n]; if (x?.st === 'final' && x.f === f && s.score != null) (by[x.b] ??= {})[x.rest ? 'r' : 'p'] = s; });
  const pairs = Object.keys(by).sort((a, b) => a - b).map(b => by[b]).filter(x => x.r && x.p).map(x => ({ ...x, d: x.p.score - x.r.score }));
  if (!pairs.length) return { pairs, p: null, wins: 0 };
  const n = pairs.length, obs = pairs.reduce((a, x) => a + x.d, 0); let hit = 0;
  for (let m = 0; m < 2 ** n; m++) { let t = 0; for (let i = 0; i < n; i++) t += (m >> i & 1 ? -1 : 1) * pairs[i].d; if (t >= obs - 1e-9) hit++; }
  return { pairs, p: hit / 2 ** n, wins: pairs.filter(x => x.d > 0).length, avg: obs / n };
}

// ---- Flowtime CSV ----
function parseCSV(t) {
  const rows = []; let r = [], c = '', q = false, br = 0; t = t.replace(/^\ufeff/, '');
  const sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < t.length; i++) { const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
    else if (x === '"') q = true;
    else if (x === '[') { br++; c += x; } else if (x === ']') { br--; c += x; } // unquoted lists keep their commas
    else if (x === sep && br <= 0) { r.push(c); c = ''; }
    else if (x === '\n') { r.push(c); rows.push(r); r = []; c = ''; br = 0; }
    else if (x !== '\r') c += x; }
  if (c || r.length) { r.push(c); rows.push(r); }
  return rows.filter(r => r.some(x => x.trim()));
}
const listCell = c => /^\s*\[/.test(c || '') ? c.replace(/[\[\]\s]/g, '').split(',').map(v => v === '' ? NaN : +v) : null;
const GUESS = { alpha: /alpha|α/i, beta: /beta|β/i, theta: /theta|θ/i, delta: /delta|δ/i, gamma: /gamma|γ/i, hrv: /hrv|variab/i, hr: /heart|(^|[^a-z])hr([^v]|$)/i, resp: /resp|breath.?rate/i, att: /attention|focus/i, rel: /relax/i };
function readExport(text) {
  const rows = parseCSV(text), first = rows.findIndex(r => r.some(c => (listCell(c)?.length || 0) > 20));
  if (first < 0) return null;
  const heads = rows.slice(0, first), w = Math.max(...rows.map(r => r.length));
  const cols = [];
  for (let i = 0; i < w; i++) {
    if (!rows.slice(first).some(r => (listCell(r[i])?.length || 0) > 20)) continue;
    // Header may span two rows, or say only "raw_data": borrow the nearest named column to the left.
    let name = heads.map((h, hi) => { let j = i; if (hi < heads.length - 1) while (j > 0 && !(h[j] || '').trim()) j--; return (h[j] || '').trim(); }).filter(Boolean).join(' / ') || 'column ' + (i + 1);
    if (/^raw.?data(\.\d+)?$/i.test(name)) for (let j = i - 1; j >= 0; j--) { const h = (heads[heads.length - 1]?.[j] || ''); if (h && !/^raw.?data/i.test(h)) { name += ' (after ' + h + ')'; break; } }
    cols.push({ i, name });
  }
  const guess = {}; for (const [k, re] of Object.entries(GUESS)) { const c = cols.find(c => re.test(c.name) && !(k === 'hr' && GUESS.hrv.test(c.name)) && !Object.values(guess).includes(c.i)); if (c) guess[k] = c.i; }
  const sessions = rows.slice(first).filter(r => r.some(listCell)).map(r => ({ label: r.filter(c => !listCell(c) && c.trim()).slice(0, 3).join(', ').slice(0, 60) || 'session', r }));
  // The newest session is the one with the latest date; without dates, the last row.
  let row = sessions.length - 1, best = -1; sessions.forEach((x, i) => { for (const v of x.r) if (!listCell(v) && /\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/.test(v)) { const t = Date.parse(v.trim().replace(/\./g, '-')); if (t >= best) { best = t; row = i; } break; } });
  return { cols, guess, sessions, row };
}
const minutesOf = (row, map) => { const k = map.hr ?? map.alpha; return k == null || k === '' ? 0 : listCell(row[k]).length * .6 / 60; }; // Flowtime documents one sample per 0.6 s
// Share of heart-rate rhythm power that sits in one narrow peak between 0.04 and 0.26 Hz. 100 = a perfect wave.
function smoothness(a, dt) {
  if (a.length < 60 || a.filter(x => x > 0).length < a.length * .8) return null;
  let last = a.find(x => x > 0); const v = a.map(x => x > 0 ? (last = x) : last), n = v.length, mx = (n - 1) / 2, my = mean(v);
  const b = v.reduce((t, y, i) => t + (i - mx) * (y - my), 0) / v.reduce((t, _, i) => t + (i - mx) ** 2, 0), y = v.map((q, i) => (q - my - b * (i - mx)) * (.5 - .5 * Math.cos(2 * Math.PI * i / (n - 1))));
  const P = []; for (let f = .04; f <= .26; f += .004) { let re = 0, im = 0; y.forEach((q, i) => { re += q * Math.cos(2 * Math.PI * f * i * dt); im += q * Math.sin(2 * Math.PI * f * i * dt); }); P.push([f, re * re + im * im]); }
  const tot = P.reduce((t, p) => t + p[1], 0); if (!(tot > 1e-6)) return null; const pk = P.reduce((m, p) => p[1] > m[1] ? p : m); return 100 * P.filter(p => Math.abs(p[0] - pk[0]) <= .0125).reduce((t, p) => t + p[1], 0) / tot;
}
// Windows skip the 30 s calibration and the first practice minute, so one state does not leak into the next.
function windows(row, map, minutes, unit, base) {
  const W = { before: [.5, 3], during: [4, base ? 11 : 12] }, out = { before: {}, during: {} }, warn = [];
  const cut = (a, w) => a.filter((_, i) => { const t = (i + .5) / a.length * minutes; return t >= w[0] && t < w[1]; });
  const L = {}; for (const k in map) if (map[k] !== '' && map[k] != null) L[k] = listCell(row[map[k]]);
  const r1 = x => Math.round(x * 10) / 10;
  for (const w in W) {
    for (const k of ['hr', 'hrv', 'resp', 'att', 'rel']) if (L[k]) { const a = cut(L[k], W[w]), g = a.filter(x => x > 0); if (g.length) out[w][k] = r1(mean(g)); if (a.length && g.length / a.length < .8) warn.push(k); }
    if (BANDS.every(k => L[k])) {
      const c = BANDS.map(k => cut(L[k], W[w])), n = Math.min(...c.map(a => a.length)), sh = BANDS.map(() => []);
      for (let i = 0; i < n; i++) { let v = c.map(a => a[i]); if (v.some(x => !isFinite(x)) || v.every(x => x === 0)) continue; if (unit === 'dB') v = v.map(x => 10 ** (x / 10)); const t = v.reduce((a, b) => a + b, 0); if (t > 0) v.forEach((x, j) => sh[j].push(100 * x / t)); }
      BANDS.forEach((k, j) => { if (sh[j].length) out[w][k] = r1(mean(sh[j])); }); if (n && sh[0].length / n < .8) warn.push('EEG');
    }
  }
  // Two-minute pieces on both sides, so rest and practice are compared at equal length.
  if (L.hr) { const dt = minutes * 60 / L.hr.length, piece = t => smoothness(cut(L.hr, [t, t + 2]), dt), put = (w, ts) => { const v = mean(ts.map(piece).filter(x => x != null)); if (v != null) out[w].coh = r1(v); }; put('before', [1]); put('during', base ? [4, 6, 8] : [4, 6, 8, 10]); }
  const share = w => { const c = BANDS.map(k => cut(L[k] || [], w)), v = []; for (let i = 0; i < c[0].length; i++) { let q = c.map(a => a[i]); if (q.some(x => !isFinite(x)) || q.every(x => x === 0)) continue; if (unit === 'dB') q = q.map(x => 10 ** (x / 10)); const t = q.reduce((a, b) => a + b, 0); if (t > 0) v.push(100 * q[0] / t); } return v.length ? r1(mean(v)) : null; };
  const eeg = BANDS.every(k => L[k]), line = { hr: [], alpha: [] };
  for (let m = 0; m < 12; m++) { line.hr.push(L.hr ? (h => h.length ? r1(mean(h)) : null)(cut(L.hr, [m, m + 1]).filter(x => x > 0)) : null); line.alpha.push(eeg ? share([m, m + 1]) : null); }
  const w = [...new Set(warn)];
  // A stream with more than a fifth of its samples missing is dropped; with nothing left, the sit is set aside.
  for (const o of [out.before, out.during]) { if (w.includes('hr')) { delete o.hr; delete o.hrv; delete o.coh; } if (w.includes('hrv')) delete o.hrv; if (w.includes('EEG')) BANDS.forEach(k => delete o[k]); }
  const has = k => out.before[k] != null && out.during[k] != null;
  return { ...out, line, warn: w, bad: !has('hr') && !has('alpha'), ...(base && eeg && !w.includes('EEG') ? { ec: share([9.8, 11]), eo: share([11.2, 12]) } : {}) };
}
// Plain-language state for one sit. Until your own spread is known, small fixed margins stand in.
function readState(s, A, eegOK) {
  const lim = (k, d) => Math.max(d, A.stat[k]?.sd || 0), move = (k, d) => { const v = diff(s, k); return v == null ? null : v > lim(k, d) ? 1 : v < -lim(k, d) ? -1 : 0; };
  const hr = move('hr', 1), hrv = move('hrv', 3), alpha = eegOK ? move('alpha', 2) : null, body = hr == null && hrv == null ? null : Math.sign((hrv || 0) - (hr || 0));
  return { body, alpha, dir: body === -1 ? 'soft' : body === 1 ? (alpha === 1 || alpha == null ? 'steady' : 'wide') : alpha === 1 ? 'ground' : 'still' };
}
function guessUnit(row, map) { const L = BANDS.map(k => map[k] === '' || map[k] == null ? null : listCell(row[map[k]])); if (L.some(x => !x)) return 'pct'; const t = []; for (let i = 0; i < L[0].length; i++) { const s = L.reduce((a, l) => a + l[i], 0); if (s) t.push(s); } t.sort((a, b) => a - b); const m = t[t.length >> 1]; return (m > 95 && m < 105) || (m > .95 && m < 1.05) ? 'pct' : 'dB'; }

// Simulated record for the example view.
function exampleData() {
  let x = 237570; const r = () => (x = x * 16807 % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(r())) * Math.cos(6.2832 * r());
  const fx = { rest: [0, 0, 0, 0, 1], breath: [1.1, 1.3, 1.5, 1.2, 5], heart: [.4, 1, .7, .3, 4], grat: [0, .4, 1.3, .1, 3], vis: [-.3, .2, .9, .2, 2], obs: [.9, .4, .6, .8, 8], love: [.1, .5, 1.2, .1, 4], rel: [-.2, -1, -.2, 0, 6] };
  const set = { sched: makeSchedule(r), finalists: ['breath'], revealed: false, eeg: null };
  const sits = set.sched.map((sl, n) => {
    const cond = condOf(sl, set), f = fx[cond], b = { alpha: 24 + 2 * g(), theta: 33 + 2 * g(), delta: 6 + g(), gamma: 2.5 + .4 * g(), hr: 66 + 2 * g(), hrv: 42 + 4 * g(), resp: 14 + g(), att: 48 + 5 * g(), rel: 52 + 5 * g() , coh: 35 + 5 * g() };
    b.beta = 100 - b.alpha - b.theta - b.delta - b.gamma;
    const d = { alpha: b.alpha + 1.5 + 2 * (f[0] + g()), theta: b.theta + (cond === 'vis' ? 3 : 1) + g(), delta: b.delta + (cond === 'vis' ? 1.5 : 0) + .6 * g(), gamma: b.gamma - .2 + .3 * g(), hr: b.hr - 2 - 1.5 * (f[1] + g()), hrv: b.hrv + 3 + 3 * (f[1] + g()), resp: b.resp - 1 - f[4] * .5 + .6 * g(), att: b.att + 5 * g(), rel: b.rel + 3 + 5 * g(), coh: b.coh + 3 + f[4] * 3 + 4 * g() };
    d.beta = 100 - d.alpha - d.theta - d.delta - d.gamma;
    for (const o of [b, d]) for (const k in o) o[k] = Math.round(o[k] * 10) / 10;
    const s = { id: 'x' + n, n, st: sl.st, cond, theme: sl.t || null, at: null, before: b, during: d, bad: false };
    s.line = { hr: [], alpha: [] }; for (let m = 0; m < 12; m++) { const q = m < 3 ? 0 : Math.min(1, (m - 2) / 4); s.line.hr.push(Math.round((b.hr + (d.hr - b.hr) * q * 1.15 + .4 * g()) * 10) / 10); s.line.alpha.push(Math.round((b.alpha + (d.alpha - b.alpha) * q * 1.15 + .7 * g()) * 10) / 10); }
    if (n < 4) { s.eo = Math.round(19 + g()); s.ec = Math.round(25 + g()); }
    return s;
  });
  return { set, sits };
}
if (typeof module !== 'undefined') module.exports = { makeSchedule, analyse, screening, headToHead, readExport, windows, guessUnit, minutesOf, smoothness, readState, exampleData, condOf };
