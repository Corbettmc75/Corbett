// Astronomy is calculated with Astronomy Engine (MIT). The meanings are traditions, offered as mirrors.
const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const SIGN_WAY = ['directly, with courage', 'slowly, through the senses', 'through curiosity and words', 'through care and belonging', 'warmly, from the heart', 'through attention and service', 'through relationship and balance', 'deeply, by facing what is hidden', 'through meaning and wide horizons', 'patiently, with responsibility', 'freely, for the whole', 'softly, without edges'];
const BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
const BODY_MEANS = { Sun: 'Vitality', Moon: 'Feeling', Mercury: 'Thinking', Venus: 'Love and value', Mars: 'Drive', Jupiter: 'Growth', Saturn: 'Structure', Uranus: 'Awakening', Neptune: 'Surrender', Pluto: 'Transformation', Rising: 'First meeting with life', Midheaven: 'Visible work' };
const ASPECTS = [[0, 'joins', 'Two themes are speaking as one. Give them one quiet place to be heard.'], [60, 'supports', 'A small opening. It becomes useful when you take one step.'], [90, 'presses', 'Friction can show where you are holding on. Soften one grip.'], [120, 'flows with', 'Something moves easily today. Let it be easy.'], [180, 'faces', 'Two sides want to be seen together. Hold both for a moment before choosing.']];
const MOONS = [['New moon', 'Begin in the dark. Set down one thing instead of adding one.'], ['Waxing crescent', 'Give one small intention your attention.'], ['First quarter', 'Meet the first resistance kindly.'], ['Waxing gibbous', 'Adjust without judging the attempt.'], ['Full moon', 'Let what is visible be seen, and be thankful for it.'], ['Waning gibbous', 'Share what you have received.'], ['Last quarter', 'Release what has finished its work.'], ['Waning crescent', 'Rest. Leave a little empty space.']];
const NUMBERS = { 1: ['Beginning', 'act from wholeness rather than from proving'], 2: ['Union', 'listen until two sides feel like one conversation'], 3: ['Expression', 'let something true be said lightly'], 4: ['Foundation', 'tend one simple structure with care'], 5: ['Freedom', 'let change move without running from stillness'], 6: ['Care', 'love without carrying what belongs to another'], 7: ['Inwardness', 'trust silence as much as answers'], 8: ['Power', 'let strength serve'], 9: ['Completion', 'release with gratitude'], 11: ['Illumination', 'stay grounded while seeing widely'], 22: ['Building', 'give a large vision one small brick'], 33: ['Compassion', 'include yourself in the kindness you offer'] };
const D2R = Math.PI / 180, norm = x => ((x % 360) + 360) % 360, gap = (a, b) => Math.abs(norm(a - b + 180) - 180);
const signOf = l => Math.floor(norm(l) / 30), degIn = l => Math.floor(norm(l) % 30);

// Local birth time to UTC, using the browser's own time zone history.
function zoned(y, mo, d, h, mi, tz, lng) {
  const want = Date.UTC(y, mo - 1, d, h, mi), f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', era: 'short' });
  let t = want; for (let i = 0; i < 3; i++) { const p = Object.fromEntries(f.formatToParts(new Date(t)).map(x => [x.type, x.value])); t += want - Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second); }
  // Before standard time, clocks followed the local sun, not the zone's main city.
  if (lng != null && y < 1930 && Math.round((want - t) / 6e4) % 15) t = want - lng * 24e4;
  return new Date(t);
}
const toEcl = (v, t) => Astronomy.RotateVector(Astronomy.Rotation_EQJ_ECT(t), v);
function lon(body, date) { const t = Astronomy.MakeTime(date), v = body === 'Moon' ? Astronomy.GeoMoon(t) : Astronomy.GeoVector(body, t, true), e = toEcl(v, t); return norm(Math.atan2(e.y, e.x) / D2R); }
function node(date) { // true (osculating) ascending node of the Moon
  const t = Astronomy.MakeTime(date), s = Astronomy.GeoMoonState(t), r = toEcl(new Astronomy.Vector(s.x, s.y, s.z, t), t), v = toEcl(new Astronomy.Vector(s.vx, s.vy, s.vz, t), t);
  return norm(Math.atan2(r.y * v.z - r.z * v.y, -(r.z * v.x - r.x * v.z)) / D2R);
}
const planets = date => BODIES.map(b => { const l = lon(b, date), n = lon(b, new Date(+date + 36e5)); return { b, l, retro: norm(n - l + 180) < 180 }; });
function angles(date, lat, lng) {
  const t = Astronomy.MakeTime(date), T = t.tt / 36525, e = (23.4392911 - .0130042 * T) * D2R, r = norm(Astronomy.SiderealTime(t) * 15 + lng) * D2R;
  return { asc: norm(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(lat * D2R) * Math.sin(e))) / D2R), mc: norm(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) / D2R) };
}
// Without a birth time, a placement is shown only when it holds for the whole day.
function natal(p) {
  const [y, m, d] = p.date.split('-').map(Number); if (!p.time) {
    const a = zoned(y, m, d, 0, 0, p.tz), b = zoned(y, m, d, 23, 59, p.tz), A = planets(a), B = planets(b), M = planets(new Date((+a + +b) / 2));
    return { timed: false, rows: M.map((x, i) => ({ ...x, fixed: signOf(A[i].l) === signOf(B[i].l) })) };
  }
  const [h, mi] = p.time.split(':').map(Number), at = zoned(y, m, d, h, mi, p.tz, p.lng), ang = Math.abs(p.lat) < 66 ? angles(at, p.lat, p.lng) : null;
  return { timed: true, at, ...ang, rows: planets(at).map(x => ({ ...x, fixed: true, house: ang ? norm(signOf(x.l) * 30 - signOf(ang.asc) * 30) / 30 + 1 : null })) };
}
function transits(chart, date) {
  const now = planets(date), out = []; for (const t of now) for (const n of chart.rows) { if (!n.fixed || (!chart.timed && n.b === 'Moon')) continue; const orb = t.b === 'Moon' ? 3 : 1.5; for (const [a, w, say] of ASPECTS) { const o = Math.abs(gap(t.l, n.l) - a); if (o <= orb) out.push({ t: t.b, n: n.b, w, say, o, slow: BODIES.indexOf(t.b) }); } }
  return out.sort((a, b) => (b.slow > 4) - (a.slow > 4) || a.o - b.o);
}
function moon(date) {
  const a = Astronomy.MoonPhase(date), i = Math.floor(norm(a + 22.5) / 45), f = x => Astronomy.SearchMoonPhase(x, date, 40).date;
  return { angle: a, name: MOONS[i][0], say: MOONS[i][1], lit: Astronomy.Illumination('Moon', date).phase_fraction, sign: SIGNS[signOf(lon('Moon', date))], full: f(180), dark: f(0) };
}
// ---------- numerology ----------
const reduce = (n, keep = true) => { while (n > 9 && !(keep && [11, 22, 33].includes(n))) n = [...String(n)].reduce((a, c) => a + +c, 0); return n; };
function numbers(date, name, today) {
  const [y, m, d] = date.split('-').map(Number), year = reduce(reduce(m, false) + reduce(d, false) + reduce(today.getFullYear(), false), false), letters = String(name || '').normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '');
  return { path: reduce(reduce(m) + reduce(d) + reduce(y)), year, day: reduce(year + today.getMonth() + 1 + today.getDate(), false), name: letters ? reduce([...letters].reduce((a, c) => a + (c.charCodeAt(0) - 65) % 9 + 1, 0)) : null };
}
// ---------- Human Design ----------
const WHEEL = [41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56, 31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60];
const CENTERS = { Head: [64, 61, 63], Ajna: [47, 24, 4, 17, 43, 11], Throat: [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16], Self: [1, 13, 25, 46, 2, 15, 10, 7], Heart: [21, 40, 26, 51], Emotions: [36, 22, 37, 6, 49, 55, 30], Sacral: [5, 14, 29, 59, 9, 3, 42, 27, 34], Spleen: [48, 57, 44, 50, 32, 28, 18], Root: [53, 60, 52, 19, 39, 41, 58, 38, 54] };
const CHANNELS = '1-8,2-14,3-60,4-63,5-15,6-59,7-31,9-52,10-20,10-34,10-57,11-56,12-22,13-33,16-48,17-62,18-58,19-49,20-34,20-57,21-45,23-43,24-61,25-51,26-44,27-50,28-38,29-46,30-41,32-54,34-57,35-36,37-40,39-55,42-53,47-64'.split(',').map(c => c.split('-').map(Number));
const TYPES = { Generator: ['Respond', 'Let life come to you, and follow what gives you energy.'], 'Manifesting Generator': ['Respond, then inform', 'Move quickly when the energy is there, and tell those it touches.'], Projector: ['Wait for recognition', 'Offer your sight where it is welcome. Rest is part of the work.'], Manifestor: ['Inform', 'Begin what is yours to begin, and let people know.'], Reflector: ['Wait a lunar cycle', 'Give large choices a month, and choose your surroundings with care.'] };
const AUTH = { Emotions: ['Emotional', 'Let the wave pass before deciding.'], Sacral: ['Sacral', 'Trust the body’s immediate yes or no.'], Spleen: ['Splenic', 'Trust the first quiet instinct.'], Heart: ['Ego', 'Notice what your heart truly has the will for.'], Self: ['Self-projected', 'Hear your truth by speaking it aloud.'], none: ['Outer', 'Talk it through in the right place with the right people.'], lunar: ['Lunar', 'Give the choice a full moon cycle.'] };
const centerOf = g => Object.keys(CENTERS).find(k => CENTERS[k].includes(g));
const gateAt = l => { const x = norm(l - 302) / 5.625; return { g: WHEEL[Math.floor(x)], line: Math.floor((x % 1) * 6) + 1 }; };
const acts = date => { const s = lon('Sun', date), n = node(date); return [['Sun', s], ['Earth', s + 180], ['North node', n], ['South node', n + 180], ...BODIES.slice(1).map(b => [b, lon(b, date)])].map(([b, l]) => ({ b, ...gateAt(l) })); };
function human(at) {
  const want = norm(lon('Sun', at) - 88), des = Astronomy.SearchSunLongitude(want, new Date(+at - 95 * 864e5), 14).date, P = acts(at), D = acts(des), gates = new Set([...P, ...D].map(x => x.g));
  const chans = CHANNELS.filter(([a, b]) => gates.has(a) && gates.has(b)), on = new Set(chans.flat().map(centerOf)), link = {}; for (const [a, b] of chans) { const x = centerOf(a), y = centerOf(b); (link[x] ??= []).push(y); (link[y] ??= []).push(x); }
  const reach = new Set(['Throat']), q = ['Throat']; while (q.length) for (const n of link[q.pop()] || []) if (!reach.has(n)) { reach.add(n); q.push(n); }
  const motor = on.has('Throat') && ['Heart', 'Emotions', 'Sacral', 'Root'].some(m => reach.has(m)), type = !on.size ? 'Reflector' : on.has('Sacral') ? (motor ? 'Manifesting Generator' : 'Generator') : motor ? 'Manifestor' : 'Projector';
  const auth = type === 'Reflector' ? 'lunar' : ['Emotions', 'Sacral', 'Spleen', 'Heart'].find(c => on.has(c)) || (on.has('Self') && reach.has('Self') ? 'Self' : 'none');
  return { type, auth, profile: P[0].line + '/' + D[0].line, gates, chans, on, P, D, des };
}
// ---------- pictures ----------
function wheelSVG(chart, now) {
  const base = chart?.asc ?? 0, C = 180, at = (l, r) => { const a = (180 + l - base) * D2R; return [C + r * Math.cos(a), C - r * Math.sin(a)]; }, P = (l, r) => at(l, r).map(x => x.toFixed(1)).join(' ');
  const seg = SIGNS.map((s, i) => `<path d="M${P(i * 30, 172)}A172 172 0 0 0 ${P(i * 30 + 30, 172)}L${P(i * 30 + 30, 136)}A136 136 0 0 1 ${P(i * 30, 136)}Z" fill="var(${i % 2 ? '--w1' : '--w2'})"/><text x="${at(i * 30 + 15, 154)[0]}" y="${at(i * 30 + 15, 154)[1] + 5}">${s.slice(0, 3)}</text>`).join('');
  const put = (rows, r, col, cls) => { const s = rows.filter(x => x.fixed !== false).map(x => ({ ...x, d: x.l })).sort((a, b) => a.l - b.l); for (let k = 0; k < 40; k++) s.forEach((x, i) => { const y = s[(i + 1) % s.length]; if (s.length > 1 && norm(y.d - x.d) < 13) { x.d -= .8; y.d += .8; } }); return s.map(x => `<line x1="${at(x.l, 136)[0]}" y1="${at(x.l, 136)[1]}" x2="${at(x.d, r + 11)[0]}" y2="${at(x.d, r + 11)[1]}" stroke="${col}"/><g><title>${x.b} ${degIn(x.l)}° ${SIGNS[signOf(x.l)]}</title><circle cx="${at(x.d, r)[0]}" cy="${at(x.d, r)[1]}" r="13" fill="${col}"/><text class="${cls}" x="${at(x.d, r)[0]}" y="${at(x.d, r)[1] + 4}">${x.b.slice(0, 2)}</text></g>`).join(''); };
  const axis = chart?.asc != null ? `<line x1="${at(chart.asc, 172)[0]}" y1="${at(chart.asc, 172)[1]}" x2="${at(chart.asc + 180, 172)[0]}" y2="${at(chart.asc + 180, 172)[1]}" stroke="var(--act)" stroke-width="2"/>` : '';
  return `<svg class="wheel" viewBox="0 0 360 360" role="img" aria-label="${chart ? 'Birth chart' : 'The sky now'}">${seg}${axis}${put(chart ? chart.rows : now, 108, 'var(--blue)', 'in')}<circle cx="180" cy="180" r="56" fill="none" stroke="var(--sunline)" stroke-width="12"/></svg>`;
}
function bodySVG(h) {
  const pos = { Head: [150, 34], Ajna: [150, 98], Throat: [150, 166], Self: [150, 244], Heart: [214, 280], Spleen: [48, 340], Emotions: [252, 340], Sacral: [150, 340], Root: [150, 424] }, seen = {};
  const lines = CHANNELS.map(([a, b]) => { const x = centerOf(a), y = centerOf(b), k = x + y, i = seen[k] = (seen[k] ?? -1) + 1, tot = CHANNELS.filter(([c, d]) => centerOf(c) + centerOf(d) === k).length, [x1, y1] = pos[x], [x2, y2] = pos[y], L = Math.hypot(x2 - x1, y2 - y1), o = (i - (tot - 1) / 2) * 10, ox = -(y2 - y1) / L * o, oy = (x2 - x1) / L * o, on = h.chans.some(c => c[0] === a && c[1] === b); return [on, `<line x1="${x1 + ox}" y1="${y1 + oy}" x2="${x2 + ox}" y2="${y2 + oy}" stroke="var(${on ? '--act' : '--mid'})" stroke-width="${on ? 6 : 4}"><title>Channel ${a}-${b}</title></line>`]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  const shape = { Head: '0,-28 31,24 -31,24', Ajna: '0,28 31,-24 -31,-24', Self: '0,-32 32,0 0,32 -32,0', Heart: '0,-20 24,18 -24,18', Spleen: '-30,-30 30,0 -30,30', Emotions: '30,-30 -30,0 30,30' };
  const cs = Object.entries(pos).map(([k, [x, y]]) => `<polygon transform="translate(${x} ${y})" points="${shape[k] || '-28,-24 28,-24 28,24 -28,24'}" fill="var(${h.on.has(k) ? '--sunfill' : '--bg'})" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round"><title>${k}: ${h.on.has(k) ? 'defined' : 'open'}</title></polygon>`).join('');
  const lab = [['Head', 205, 40], ['Ajna', 205, 98], ['Throat', 206, 170], ['Self', 95, 226], ['Heart', 262, 276], ['Spleen', 48, 392], ['Emotions', 252, 392], ['Sacral', 150, 345], ['Root', 150, 429]].map(([t, x, y]) => `<text x="${x}" y="${y}">${t}</text>`).join('');
  return `<svg class="body" viewBox="0 0 300 460" role="img" aria-label="Bodygraph. Defined centers: ${[...h.on].join(', ') || 'none'}">${lines}${cs}${lab}</svg>`;
}
function moonSVG(m, r = 46) { const k = Math.cos(m.angle * D2R), wax = m.angle < 180; return `<svg class="moon" viewBox="0 0 100 100" role="img" aria-label="${m.name}, ${Math.round(m.lit * 100)} percent lit"><circle cx="50" cy="50" r="${r}" fill="var(--moon0)"/><path d="M50 ${50 - r}A${r} ${r} 0 0 ${wax ? 1 : 0} 50 ${50 + r}A${Math.abs(k) * r} ${r} 0 0 ${(k > 0) === wax ? 0 : 1} 50 ${50 - r}Z" fill="var(--moon1)"/></svg>`; }
if (typeof module !== 'undefined' && module.exports) module.exports = { zoned, lon, node, planets, angles, natal, transits, moon, numbers, human, SIGNS, signOf, degIn, WHEEL, CENTERS, CHANNELS, moonSVG, wheelSVG, bodySVG, reduce };
