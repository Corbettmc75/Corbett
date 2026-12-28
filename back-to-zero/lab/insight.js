// What a session means, in numbers. Pure functions. Everything here is CALCULATED; measured values are passed through untouched.
const mid = a => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n ? (b[(n - 1) >> 1] + b[n >> 1]) / 2 : null; };
const key = s => s.cond + (s.theme ? ':' + s.theme : '');

// Heart rate and alpha share for every half minute.
function series(row, map, min, unit) {
  const n = Math.max(1, Math.round(min * 2)), at = (a, i) => a.slice(Math.floor(i / n * a.length), Math.floor((i + 1) / n * a.length)), r1 = x => x == null ? null : Math.round(x * 10) / 10;
  const L = k => map[k] === '' || map[k] == null ? null : listCell(row[map[k]]), hr = L('hr'), B = BANDS.map(L), eeg = B.every(Boolean), out = { hr: [], alpha: [] };
  for (let i = 0; i < n; i++) {
    out.hr.push(hr ? r1(mean(at(hr, i).filter(x => x > 0))) : null); if (!eeg) { out.alpha.push(null); continue; }
    const c = B.map(b => at(b, i)), v = []; for (let j = 0; j < Math.min(...c.map(a => a.length)); j++) { let q = c.map(a => a[j]); if (q.some(x => !isFinite(x)) || q.every(x => x === 0)) continue; if (unit === 'dB') q = q.map(x => 10 ** (x / 10)); const t = q.reduce((a, b) => a + b, 0); if (t > 0) v.push(100 * q[0] / t); }
    out.alpha.push(r1(mean(v)));
  }
  return out;
}
// Opening quarter against the rest, for a recording of any length. A twelve-minute sit gives exactly the lab's own windows.
function measure(row, map, min, unit) {
  const w = windows(row, map, 12, unit, false), hr = map.hr === '' || map.hr == null ? null : listCell(row[map.hr]); delete w.before.coh; delete w.during.coh;
  if (hr && !w.warn.includes('hr')) { const dt = min * 60 / hr.length, piece = t => smoothness(hr.slice(Math.floor(t * 60 / dt), Math.floor((t + 2) * 60 / dt)), dt), open = min / 4, a = piece(Math.max(0, Math.min(.5, open - 2))), later = []; for (let t = Math.max(open, 2); t + 2 <= min + .01; t += 2) { const c = piece(t); if (c != null) later.push(c); } if (a != null) w.before.coh = Math.round(a * 10) / 10; if (later.length) w.during.coh = Math.round(mean(later) * 10) / 10; }
  return { ...w, ser: series(row, map, min, unit), min: Math.round(min * 10) / 10 };
}

// The personal yardstick, one per data source because Flowtime's numbers and direct readings are not interchangeable.
const FLOOR = { hr: 1, hrv: 3, alpha: 1.5 }, USUAL = { hr: 3, hrv: 8, alpha: 4 }, SIGN = { hr: -1, hrv: 1, alpha: 1 };
const source = s => s.src || 'file';
function yardstick(all) {
  const Y = {}; for (const src of new Set(all.map(source))) {
    const S = all.filter(s => source(s) === src && !s.bad), y = Y[src] = { shot: src === 'shot', n: S.length };
    for (const k in SIGN) {
      const g = s => src === 'shot' ? num(s.during?.[k]) : diff(s, k), rest = S.filter(s => s.cond === 'rest').map(g).filter(x => x != null), groups = {}; for (const s of S) if (g(s) != null) (groups[key(s)] ??= []).push(g(s));
      let ss = 0, df = 0; for (const v of Object.values(groups)) if (v.length > 1) { const m = mean(v); ss += v.reduce((a, x) => a + (x - m) ** 2, 0); df += v.length - 1; }
      const every = S.map(g).filter(x => x != null); y[k] = { spread: Math.max(FLOOR[k], df >= 3 ? Math.sqrt(ss / df) : USUAL[k]), centre: src === 'shot' ? mean(every) : rest.length >= 3 ? mean(rest) : 0, n: every.length, rests: rest.length };
    }
  }
  return Y;
}
// 50 = no different from your own baseline. Half body (heart rate and HRV), half brain (alpha), each in units of your usual spread.
function score(s, Y, eegOK = true) {
  const y = Y[source(s)]; if (s.bad || !y || y.shot && y.n < 4) return null;
  const z = k => { const v = y.shot ? num(s.during?.[k]) : diff(s, k); return v == null ? null : Math.max(-3, Math.min(3, SIGN[k] * (v - y[k].centre) / y[k].spread)); }, avg = a => mean(a.filter(x => x != null));
  const all = avg([avg([z('hr'), z('hrv')]), eegOK ? z('alpha') : null]); return all == null ? null : Math.round(Math.max(1, Math.min(99, 50 + 15 * all)));
}
// Settled state: pulse below your opening AND alpha above it, by more than a small margin. With one sensor, that one alone.
function settled(s, eegOK = true) {
  const old = !s.ser && s.line, S = s.ser || s.line; if (!S || s.bad) return null; const dt = old ? 1 : s.min && s.ser ? s.min / s.ser.hr.length : .5, smooth = a => a.map((_, i) => mean(a.slice(Math.max(0, i - 1), i + 2).filter(x => x != null)));
  const h0 = num(s.before?.hr), a0 = eegOK ? num(s.before?.alpha) : null, hr = smooth(S.hr), al = smooth(S.alpha), useH = h0 != null && hr.some(x => x != null), useA = a0 != null && al.some(x => x != null); if (!useH && !useA) return null;
  const from = Math.ceil(hr.length / 4), on = hr.map((_, i) => i >= from && (!useH || hr[i] != null && hr[i] <= h0 - 1) && (!useA || al[i] != null && al[i] >= a0 + 1));
  let longest = 0, run = 0, first = null; on.forEach((x, i) => { run = x ? run + 1 : 0; if (run > longest) longest = run; if (x && first == null && (on[i + 1] || i === on.length - 1)) first = i * dt; });
  const n = on.filter(Boolean).length; return { on, dt, min: n * dt, pct: Math.round(100 * n / (on.length - from)), first, longest: longest * dt, by: useH && useA ? 'both' : useH ? 'pulse' : 'alpha' };
}
// Slow, plain learning from every named session. The randomised thirty-sit test stays separate and stricter.
function learn(all, eegOK = true) {
  const Y = yardstick(all), good = all.filter(s => !s.bad).map(s => ({ s, k: key(s), v: score(s, Y, eegOK), st: settled(s, eegOK) })).sort((a, b) => String(a.s.at).localeCompare(String(b.s.at)));
  const top = (rows, g) => {
    const G = {}; for (const r of rows) { const v = g(r); if (v != null && r.s.cond && r.s.cond !== 'free' && r.s.cond !== 'rest') (G[r.k] ??= []).push(v); }
    const L = Object.entries(G).filter(x => x[1].length > 1), flat = L.flatMap(x => x[1]), M = mean(flat); if (L.length < 2) return { ready: false, tried: Object.keys(G).length };
    let ss = 0, df = 0; L.forEach(([, v]) => { const m = mean(v); ss += v.reduce((a, x) => a + (x - m) ** 2, 0); df += v.length - 1; }); const sdv = Math.sqrt(ss / df);
    // Few sessions pull an average toward the middle, so one lucky sit cannot win.
    const R = L.map(([k, v]) => ({ k, n: v.length, m: mean(v), w: (v.length * mean(v) + 2 * M) / (v.length + 2) })).sort((a, b) => b.w - a.w), [a, b] = R; return { ready: true, ...a, clear: a.m - b.m > 2 * sdv * Math.sqrt(1 / a.n + 1 / b.n), rows: R };
  };
  const live = good.filter(r => source(r.s) !== 'shot'), st = live.map(r => r.st).filter(Boolean).slice(-10), v = good.filter(r => r.v != null).map(r => r.v); let trend = { ready: false, n: v.length };
  if (v.length >= 8) { const h = v.length >> 1, a = v.slice(0, h), b = v.slice(-h), d = mean(b) - mean(a), se = Math.sqrt((sd(a) ** 2 + sd(b) ** 2) / h); trend = { ready: true, d, up: d > 2 * se, down: d < -2 * se, n: v.length }; }
  return { n: good.length, best: top(good, r => r.v), coh: top(live, r => num(r.s.during?.coh)), enter: st.length >= 3 ? mid(st.map(x => x.first).filter(x => x != null)) : null, stay: st.length >= 3 ? mid(st.map(x => x.longest)) : null, deep: st.length, trend, scores: good.filter(r => r.v != null).map(r => ({ id: r.s.id, at: r.s.at, v: r.v })) };
}
if (typeof module !== 'undefined') module.exports = { series, measure, yardstick, score, settled, learn };
