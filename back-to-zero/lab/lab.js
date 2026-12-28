{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const TABS = [['today', 'Today'], ['practices', 'Practices'], ['results', 'Report'], ['protocol', 'Protocol'], ['evidence', 'Evidence']];
const REST = 180, SIT = 540, TOTAL = REST + SIT;
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const ui = { tab: 'today', ex: false, metric: 'score', play: null, draft: null, msg: '', csv: null, arm: '', busy: false };
const db = { mode: 'loading', col: null, note: 'Loading your record…' };
let real = { set: null, sits: [] }, extra = {}; // extra: Back to Zero's own documents (journal, roadmap, profile)
const own = id => id === 'settings' || id.startsWith('sit-'), changed = () => window.dispatchEvent(new Event('btz-data'));
const example = exampleData();
const cur = () => ui.ex ? example : real;
const f1 = x => x == null ? '–' : (Math.round(x * 10) / 10).toFixed(1), sg = x => x == null ? '–' : (x > 0.04 ? '+' : x < -0.04 ? '−' : '') + Math.abs(x).toFixed(1);
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const cname = (c, t) => c === 'free' ? 'Free meditation' : c ? PRACTICES[c].name + (t ? ': ' + RELEASE[t].name.toLowerCase() : '') : 'Your leading practice';
const cuesFor = (c, t, base) => c === 'free' ? [] : base ? BASE_CUES : t ? RELEASE[t].cues : PRACTICES[c].cues;
const src = ks => ks.length ? '<small class="mut">Sources: ' + ks.map(k => `<a href="${SOURCES[k][1]}">${esc(SOURCES[k][0].startsWith('Flowtime Help') ? 'Flowtime: ' + SOURCES[k][0].split(': ')[1] : SOURCES[k][0].split(':')[0])}</a>`).join('; ') + '</small>' : '';

// ---------- storage ----------
function localSave() { LS.set('fml-data', real); LS.set('btz-data', extra); }
async function boot() {
  const useCap = n => window.claude?.use ? Promise.race([window.claude.use(n).catch(() => null), new Promise(r => setTimeout(() => r(null), 65000))]) : Promise.resolve(null);
  const [d, u] = await Promise.all([useCap('db'), useCap('user')]);
  let id = null; try { id = d && u ? await u.id() : null; } catch {}
  if (!d || !id) { real = LS.get('fml-data') || real; extra = LS.get('btz-data') || {}; db.mode = 'local'; db.note = 'Saved in this browser only. Download a copy now and then from the My data page.'; render(); return changed(); }
  db.col = d.collection('data/users/' + id);
  const slow = setTimeout(() => { db.note = 'Your saved record cannot be reached yet. Still trying.'; foot(); }, 10000);
  db.col.onSnapshot(s => {
    if (s.metadata.fromCache && !s.docs.length) return;
    if (!s.metadata.fromCache) { clearTimeout(slow); db.mode = 'cloud'; db.note = 'Saved privately to your account. It follows you to your other devices.'; }
    const set = s.docs.find(x => x.id === 'settings');
    real = { set: set ? structuredClone(set.data()) : null, sits: s.docs.filter(x => x.id.startsWith('sit-')).map(x => ({ ...structuredClone(x.data()), id: x.id })) };
    extra = Object.fromEntries(s.docs.filter(x => !own(x.id)).map(x => [x.id, structuredClone(x.data())])); changed();
    // Do not redraw under someone typing or meditating.
    if (!ui.play && !(ui.tab === 'today' && /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))) render(); else foot();
  }, e => { clearTimeout(slow); db.mode = 'error'; db.note = 'Saving is unavailable (' + e.code + '). Reload to try again. What you typed is kept in this browser.'; foot(); changed(); });
}
async function put(id, data) {
  if (!own(id)) { if (db.mode === 'cloud') await db.col.doc(id).set(data); else if (db.mode !== 'local') throw { message: 'Your record is not connected yet. Try again in a moment.' }; extra[id] = data; if (db.mode === 'local') localSave(); return; }
  if (db.mode === 'local') { if (id === 'settings') real.set = data; else real.sits = real.sits.filter(s => s.id !== id).concat({ ...data, id }); localSave(); return; }
  if (db.mode !== 'cloud') throw { message: 'Your record is not connected yet. Try again in a moment.' };
  await db.col.doc(id).set(data);
  if (id === 'settings') real.set = data; else real.sits = real.sits.filter(s => s.id !== id).concat({ ...data, id });
}
async function del(id) { if (!own(id)) { if (db.mode === 'cloud') await db.col.doc(id).delete(); delete extra[id]; if (db.mode === 'local') localSave(); return; } if (db.mode === 'local') { if (id === 'settings') real.set = null; else real.sits = real.sits.filter(s => s.id !== id); localSave(); return; } await db.col.doc(id).delete(); if (id === 'settings') real.set = null; else real.sits = real.sits.filter(s => s.id !== id); }
const foot = () => $$('.store').forEach(e => e.textContent = db.note);

// ---------- progress ----------
const doneAt = (D, n) => D.sits.find(s => s.n === n && !s.bad);
const nextN = D => { if (!D.set) return 0; const i = D.set.sched.findIndex((_, n) => !doneAt(D, n)); return i < 0 ? D.set.sched.length : i; };
const screened = D => D.set && D.set.sched.every((x, n) => x.st === 'final' || doneAt(D, n));
const stageName = { base: 'Baseline', screen: 'Screening', final: 'Head-to-head' };
function slotInfo() { const D = real, n = ui.draft?.n ?? nextN(D), sl = D.set?.sched[n]; return { n, sl, c: sl ? condOf(sl, D.set) : 'rest', t: sl?.t || null }; }
function getDraft() { return ui.draft ??= { before: {}, during: {} }; } // only for typed averages
// The leader goes to the final by itself: nobody has to choose.
async function advance() {
  const D = real; if (!D.set) await put('settings', { sched: makeSchedule(), finalists: [], started: new Date().toISOString() });
  if (screened(real) && !real.set.finalists?.length) await put('settings', { ...real.set, finalists: [screening(real.sits, eegOK(real).ok).rows[0]?.c || 'breath'] });
  if (nextN(real) >= real.set.sched.length) {
    const S = real.set, f = S.finalists, last = f[f.length - 1], T = pooled(real, analyse(real.sits, eegOK(real).ok), last), rank = screening(real.sits, eegOK(real).ok).rows.map(r => r.c);
    const next = T.p != null && T.p >= .05 && T.avg > 0 && T.pairs.length < 14 ? last : rank.find(c => !f.includes(c)) || last;
    await put('settings', { ...S, sched: [...S.sched, ...makePairs(f.length, 5 * f.length, Math.random)], finalists: [...f, next] });
  }
}
const pooled = (D, A, c) => { const F = D.set.finalists; return headToHead(A.scored, D.set.sched.map(x => x.st === 'final' ? { ...x, f: F.indexOf(F[x.f]) } : x), F.indexOf(c)); };

// ---------- hero ----------
const openDial = p => { const C = 2 * Math.PI * 130; return `<svg class="dial" viewBox="0 0 320 320" role="img" aria-label="Session timer"><circle cx="160" cy="160" r="150" fill="#060a0a" opacity=".86"/><circle cx="160" cy="160" r="130" fill="none" stroke="#2b7f6b" stroke-width="7"/><circle cx="160" cy="160" r="130" fill="none" stroke="#ff8a66" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(p.el % 600) / 600 * C} ${C}" transform="rotate(-90 160 160)"/><text x="160" y="179" font-size="58">${clock(p.el)}</text></svg>`; };
function dial() {
  const p = ui.play; if (p?.open) return openDial(p); const el = p ? p.el : 0, R = 130, C = 2 * Math.PI * R, solo = p?.solo, tot = solo ? SIT : TOTAL;
  const ang = s => (s / tot) * 360 - 90, tick = s => { const a = ang(s) * Math.PI / 180; return `<circle cx="${160 + R * Math.cos(a)}" cy="${160 + R * Math.sin(a)}" r="2.4" fill="#eef3ec" opacity=".8"/>`; };
  const rest = !solo && el < REST, left = !p ? 'ready' : p.done ? 'done' : clock((rest ? REST : tot) - el);
  const arc = (from, len, col, w) => `<circle cx="160" cy="160" r="${R}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${len / tot * C} ${C}" transform="rotate(${ang(from)} 160 160)"/>`;
  const seed = [0, 60, 120, 180, 240, 300].map(d => { const a = d * Math.PI / 180; return `<circle cx="${160 + 55 * Math.cos(a)}" cy="${160 + 55 * Math.sin(a)}" r="55"/>`; }).join('');
  return `<svg class="dial" viewBox="0 0 320 320" role="img" aria-label="Session dial"><circle cx="160" cy="160" r="150" fill="#060a0a" opacity=".86"/><g fill="none" stroke="#4fdcb4" stroke-opacity=".2"><circle cx="160" cy="160" r="55"/><circle cx="160" cy="160" r="110"/>${seed}</g>
  ${solo ? '' : arc(0, REST - 4, '#a86fb3', 7)}${arc(solo ? 0 : REST, SIT - 4, '#2b7f6b', 7)}${el ? arc(0, el, '#ff8a66', 7) : ''}${CUE_TIMES.map(t => tick((solo ? 0 : REST) + t)).join('')}
  <text x="160" y="${p ? 165 : 158}" font-size="${p ? 58 : 46}">${p ? left : solo ? '9 min' : '12 min'}</text><text x="160" y="${p ? 197 : 188}" font-size="18">${p ? (p.done ? 'back at zero' : rest ? 'resting baseline' : 'practice') : '3 rest + 9 practice'}</text></svg>`;
}
const ribbon = D => { const n = nextN(D), len = D.set?.sched.length || 30; return `<div class="ribbon" style="grid-template-columns:repeat(${len},1fr)" role="img" aria-label="${D.set ? n : 0} of ${len} sits done">${Array.from({ length: len }, (_, i) => `<i class="${D.set && doneAt(D, i) ? 'done' : D.set && i === n ? 'now' : ''}"></i>`).join('')}</div><div class="rl" style="grid-template-columns:4fr 16fr ${len - 20}fr"><span>Rest</span><span>Screening</span><span>Head-to-head</span></div>`; };

function heroToday() {
  const D = real, p = ui.play, ready = ['cloud', 'local'].includes(db.mode), voice = `<button data-a="voice" ${tts ? '' : 'hidden'}>Voice: ${ui.mute ? 'off' : 'on'}</button>`;
  if (p) { const list = cuesFor(p.c, p.t, p.base), i = p.cue; return `<div class="stage"><div><h1>${esc(cname(p.c, p.t))}</h1><p class="cue" id="cue" aria-live="polite">${esc(i < 0 ? 'Eyes closed. Jaw loose, tongue resting. No technique yet. Stay still for three minutes.' : i > 10 ? 'The session is complete. Stop the Flowtime recording.' : list[i])}</p><div class="row">${p.done ? `<button class="go" data-a="stop">${p.solo ? 'Close' : 'Get my report'}</button>` : `<button class="go" data-a="pause">${p.paused ? 'Resume' : 'Pause'}</button><button data-a="stop">End session</button>`}${voice}</div></div><div id="dial">${dial()}</div></div>`; }
  const { n, sl, c, t } = slotInfo(), fresh = !D.set, more = !fresh && n >= D.set.sched.length;
  return `<div class="stage"><div><h1>${fresh ? 'Come back to zero' : more ? 'Your full report is ready' : `Sit ${n + 1}: ${esc(cname(c, t))}`}</h1><p>${fresh ? 'Zero is you before the story starts: nothing added, nothing to fix. Put on the headband, press start and follow the prompts for twelve minutes. Your own quiet rest is the zero point that every practice is measured from.' : more ? 'Press start to keep going. The next practice is already chosen.' : esc(PRACTICES[c || 'rest'].about)}</p><div class="row"><button class="go" data-a="play" ${ready && !ui.busy ? '' : 'disabled'}>${ready ? 'Start' : db.mode === 'loading' ? 'Loading…' : 'Start'}</button>${voice}${fresh ? '<button data-a="example">See an example report</button>' : ''}</div></div><div>${dial()}</div></div>${fresh ? '' : ribbon(D)}`;
}

// ---------- today ----------
const FIELDS = [['alpha', 'Alpha %'], ['beta', 'Beta %'], ['theta', 'Theta %'], ['delta', 'Delta %'], ['gamma', 'Gamma %'], ['hr', 'Heart rate'], ['hrv', 'HRV, ms'], ['resp', 'Breaths / min'], ['att', 'Attention'], ['rel', 'Relaxation']];
function csvBox() {
  const c = ui.csv; if (!c || c.app && inLab()) return '';
  const opt = k => `<select id="map-${k}" data-map="${k}"><option value="">Not in file</option>${c.x.cols.map(o => `<option value="${o.i}" ${String(c.map[k]) === String(o.i) ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>`;
  return `<div class="box"><h3>This file needs a hand</h3><p>${esc(c.why)}</p><div class="two" style="gap:12px 20px"><label class="l">Session<select id="csvrow">${c.x.sessions.map((s, i) => `<option value="${i}" ${i === c.row ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select></label><label class="l">Recording length, minutes<input type="number" id="csvmin" step="0.1" value="${c.min.toFixed(1)}"></label>${FIELDS.map(([k, l]) => `<label class="l">${l}${opt(k)}</label>`).join('')}</div><div class="row" style="margin-top:12px"><button class="go" data-a="csvfill">Make my report</button><button data-a="csvx">Cancel</button></div></div>`;
}
function viewToday() {
  if (ui.play) return '<section><p class="mut">Close your eyes. Everything is spoken.</p></section>';
  const D = real, last = D.sits.slice().sort((a, b) => String(a.at).localeCompare(b.at)).pop(), n = D.set ? nextN(D) : 0, d = getDraft();
  const bring = D.set && n < D.set.sched.length ? `<section id="bring" class="${ui.await || !last ? '' : 'alt'}"><div class="two"><div><h2>Bring in the recording</h2><p>In the Flowtime app, open Me, then Data Manager, and export. Add the file here. Your report appears by itself.</p><label class="btn big" for="csv">Add the Flowtime file</label><input type="file" id="csv" accept=".csv,text/csv,text/plain" style="position:absolute;opacity:0;width:1px"><p class="bad" role="status" id="msg" style="margin-top:12px">${esc(ui.msg)}</p></div><div>${csvBox() || `<details><summary>Type the averages instead</summary><p class="sm mut" style="margin-top:8px">For two separate recordings: the three minutes of rest, and the nine minutes of practice.</p><div class="mt"><b></b><b>Rest</b><b>Practice</b>${FIELDS.slice(0, 8).map(([k, l]) => `<label for="b-${k}">${l}</label><input type="number" step="any" inputmode="decimal" id="b-${k}" data-m="before.${k}" value="${esc(d.before[k])}"><input type="number" step="any" inputmode="decimal" id="d-${k}" data-m="during.${k}" value="${esc(d.during[k])}" aria-label="${l}, practice">`).join('')}</div><button data-a="typed">Make my report</button></details>`}</div></div></section>` : '';
  const rep = last ? `<div id="rep">${sitReport(D, last)}</div>` : '';
  return (ui.await ? bring + rep : rep + bring) + (last ? '' : howTo());
}
const howTo = () => `<section class="alt"><div class="cards"><div><h3>Wear it</h3><p>Wipe your forehead and set the sensors flat against bare skin. Start a Timer session in the Flowtime app, with its feedback sounds off.</p></div><div><h3>Follow it</h3><p>Play this page on a second device, because Flowtime must stay open while it records. Press start on both together. The voice does the rest.</p></div><div><h3>Read it</h3><p>Your report comes only from the recording. Nothing about you is asked, and nothing about you is assumed.</p></div></div></section>`;

// ---------- one-sit report ----------
const chg = (s, k) => diff(s, k);
function sitReport(D, s) {
  const E = eegOK(D), A = analyse(D.sits, E.ok), me = A.scored.find(x => x.id === s.id) || s, R = readState(s, A, E.ok), name = cname(s.cond, s.theme);
  if (s.bad) return `<section><h1>The signal was too weak to read</h1><p>Too much of the recording was missing, so this sit is set aside and will simply repeat. Wipe the sensors, move hair away and tighten the strap slightly.</p></section>`;
  const b = R.body === 1 ? 'Your body settled' : R.body === -1 ? 'Your body was activated' : R.body === 0 ? 'Your body held steady' : 'No pulse reading';
  const m = R.alpha === 1 ? 'your alpha rose' : R.alpha === -1 ? 'your alpha fell' : R.alpha === 0 ? 'your alpha held steady' : '';
  const dir = DIRECTION[R.dir], next = D.set && nextN(D) < D.set.sched.length ? D.set.sched[nextN(D)] : null;
  const cell = (k, l, u) => { const v = diff(s, k); return v == null ? '' : `<div><b>${sg(v)}<small> ${u}</small></b>${l}<br><span class="mut sm">${f1(num(s.before[k]))} to ${f1(num(s.during[k]))}</span></div>`; };
  const coh = diff(s, 'coh'), rs = diff(s, 'resp');
  return `<section><p class="mut" style="margin-bottom:6px">Sit ${s.n + 1}, ${esc(name)}</p><h1>${b}${m ? (R.body == null ? '. Y' + m.slice(1) : ', and ' + m) : ''}</h1>
  <div class="stats">${cell('hr', 'heart rate', 'bpm')}${cell('hrv', 'HRV', 'ms')}${cell('alpha', 'alpha share', 'pts')}${cell('coh', 'coherence', 'pts')}</div>
  ${coh > 8 ? `<p class="sm mut">Coherence comes from the pulse. ${rs == null ? 'Slower breathing raises it by itself.' : rs < -1 ? 'Your breathing also slowed, which raises it by itself.' : 'Your breathing rate barely changed, which makes this rise more interesting.'}</p>` : ''}
  ${s.line ? `<div class="two" style="margin-top:22px"><div><h3>Heart rate, minute by minute</h3><div data-line="hr" data-id="${esc(s.id)}"></div></div><div><h3>Alpha share, minute by minute</h3><div data-line="alpha" data-id="${esc(s.id)}"></div></div></div>` : ''}</section>
  <section class="become"><div class="two" style="align-items:center"><div><p style="margin-bottom:4px">Direction to grow</p><h2>${dir[0]}</h2><p>${dir[1]}</p></div><div><p class="cue" style="min-height:0!important">${dir[2]}</p><p class="sm">This direction is an interpretation of twelve minutes, not a measurement of who you are. The awareness that watched this sit has nothing to become. What practice changes is how the body and mind respond.</p></div></div></section>
  <section class="two"><div><h2>Against your quiet rest</h2>${me.score == null ? `<p>This comparison begins after three quiet-rest sits. For now, the report compares the start of your sit with the rest of it.</p>` : `<div class="stats" style="grid-template-columns:1fr"><div><b>${f1(me.score)}</b>${me.score > 60 ? 'clearly more settled than your usual quiet rest' : me.score < 40 ? 'less settled than your usual quiet rest' : 'within the range of your usual quiet rest'}. Fifty equals quiet rest.</div></div>`}</div><div><h2>Next</h2><p>${next ? `<b>${esc(cname(condOf(next, D.set), next.t))}.</b> Same place, same time tomorrow.` : 'Your thirty sits are complete. The full report has the result.'}</p>${s.cond === 'rel' ? '<p class="sm mut">After a release sit, a faster pulse is common. If distress lasts beyond a day, stop and get support.</p>' : ''}</div></section>`;
}
function lineChart(s, k, w) {
  const v = s.line[k], p = v.map((y, i) => [i, y]).filter(q => q[1] != null); if (p.length < 3) return '<p class="mut">No usable signal.</p>';
  const H = 170, L = 42, lo = Math.min(...p.map(q => q[1])), hi = Math.max(...p.map(q => q[1]), lo + 1), x = i => L + (i + .5) / 12 * (w - L), y = q => 24 + (hi - q) / (hi - lo) * (H - 66);
  return `<svg class="plot" height="${H}" viewBox="0 0 ${w} ${H}" role="group" aria-label="${METRICS[k].n} by minute"><rect x="${L}" y="0" width="${(w - L) / 4}" height="${H - 26}" fill="var(--mid)" opacity=".6"/><text x="${L + 6}" y="15">Rest</text><text x="${L + (w - L) / 4 + 6}" y="15">Practice</text><text x="0" y="${y(hi) + 5}">${f1(hi)}</text><text x="0" y="${y(lo) + 5}">${f1(lo)}</text><text x="${x(0)}" y="${H - 6}" text-anchor="middle">1</text><text x="${x(11)}" y="${H - 6}" text-anchor="middle">12</text><text x="${x(5.5)}" y="${H - 6}" text-anchor="middle">minute</text><polyline fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" points="${p.map(q => x(q[0]) + ',' + y(q[1])).join(' ')}"/>${p.map(q => `<g ${tipA(`Minute ${q[0] + 1}: ${f1(q[1])}`)}><circle cx="${x(q[0])}" cy="${y(q[1])}" r="13" fill="transparent"/><circle cx="${x(q[0])}" cy="${y(q[1])}" r="4" fill="var(--blue)" stroke="var(--bg)" stroke-width="2"/></g>`).join('')}</svg>`;
}
function eegOK(D) { const v = D.sits.filter(s => num(s.eo) != null && num(s.ec) != null).map(s => s.ec > s.eo), y = v.filter(Boolean).length; return { n: v.length, y, ok: v.length < 4 || y / v.length >= .75 }; }

// ---------- practices ----------
const viewPractices = () => `<section><h2>Eight practices, same length, same rhythm</h2><p>Each has eleven spoken cues at identical times. That way, differences come from the practice and not from how much someone was talking.</p><p class="mut">“Practice only” plays the nine minutes outside the experiment. Avoid the six ranked practices for six hours before a recorded sit.</p>
${Object.entries(PRACTICES).map(([k, p]) => `<details id="p-${k}"><summary>${p.name} <span class="mut">${p.short}</span></summary><div class="two" style="margin-top:12px"><div><p>${esc(p.about)}</p><p><b>What to watch for.</b> ${esc(p.expect)}</p>${k === 'rel' ? '' : `<div class="row"><button data-a="solo" data-c="${k}">Practice only, 9 min</button><button data-a="copy" data-c="${k}">Copy script</button></div>`}</div><div>${k === 'rel' ? Object.entries(RELEASE).map(([t, r]) => `<details><summary>${r.name}</summary>${cueList(r.cues)}<div class="row"><button data-a="solo" data-c="rel" data-t="${t}">Practice only, 9 min</button><button data-a="copy" data-c="rel" data-t="${t}">Copy script</button></div></details>`).join('') : cueList(p.cues)}</div></div></details>`).join('')}</section>
<section class="alt"><div class="two"><div><h2>Without a second device</h2><p>Copy a script and read it into your phone’s voice recorder at the times shown, with three quiet minutes first. Flowtime says other apps’ audio can play while its timer records, as long as Flowtime stays in the foreground.</p></div><div><h2>Stay safe with release sits</h2><p>Work with something mild, never your hardest memory. Open your eyes and stop if you feel panicky, unreal or flooded. In a review of 83 studies, about 8% of meditators had an unwanted effect, most often anxiety.</p><p>If you have a history of trauma, psychosis, mania or seizures, talk to a clinician before doing these. If distress lasts beyond a day, stop the experiment and get support.</p>${src(['adv'])}</div></div></section>`;
const cueList = c => `<ol class="cues">${c.map((x, i) => `<li><span class="mut">${clock(CUE_TIMES[i])}</span><span>${esc(x)}</span></li>`).join('')}</ol>`;

// ---------- results ----------
const tipA = t => `data-tip="${esc(t)}" tabindex="0" aria-label="${esc(t)}"`;
function strip(A, k, w) {
  const S = A.summary(k), M = METRICS[k], rows = [S.rows[0], ...S.rows.slice(1).filter(r => r.v.length).sort((a, b) => (M.d || 1) * (b.m - a.m))].filter(r => r.v.length);
  if (!rows.length) return '<p class="mut">No readings for this measure yet.</p>';
  const L = w < 520 ? 118 : 190, R = w < 520 ? 44 : 60, rh = 40, H = rows.length * rh + 34, all = rows.flatMap(r => r.v).concat(S.noise && S.rest != null ? [S.rest - S.noise, S.rest + S.noise] : []);
  let lo = Math.min(...all), hi = Math.max(...all); const pad = (hi - lo || 2) * .06; lo -= pad; hi += pad; const x = v => L + (v - lo) / (hi - lo) * (w - L - R);
  const nm = c => w < 520 ? PRACTICES[c].name.replace('Heart-centered awareness', 'Heart-centered').replace('Unconditional love', 'Love').replace('Breath awareness', 'Breath') : PRACTICES[c].name;
  return `<svg class="plot" height="${H}" viewBox="0 0 ${w} ${H}" role="group" aria-label="${M.n} for every sit, by practice">
  ${S.noise && S.rest != null ? `<rect x="${x(S.rest - S.noise)}" y="0" width="${x(S.rest + S.noise) - x(S.rest - S.noise)}" height="${H - 30}" fill="var(--mid)" opacity=".6"/>` : ''}${S.rest != null ? `<line x1="${x(S.rest)}" x2="${x(S.rest)}" y1="0" y2="${H - 30}" stroke="var(--mut)" stroke-dasharray="3 3"/><text x="${Math.min(w - 90, Math.max(L + 60, x(S.rest)))}" y="${H - 8}" text-anchor="middle">Your quiet rest, ${f1(S.rest)}</text>` : ''}
  ${rows.map((r, i) => { const y = i * rh + 20, col = r.c === 'rest' ? 'var(--mut)' : 'var(--blue)'; return `<text class="k" x="0" y="${y + 5}">${nm(r.c)}</text>${r.p.map(s => { const v = A.val(s, k); return `<g ${tipA(`${PRACTICES[r.c].name}, sit ${s.n + 1}\n${M.n}: ${f1(v)}${M.u}`)}><circle cx="${x(v)}" cy="${y}" r="14" fill="transparent"/><circle cx="${x(v)}" cy="${y}" r="5" fill="${col}" fill-opacity=".55" stroke="var(--chart)" stroke-width="1.5"/></g>`; }).join('')}<rect x="${x(r.m) - 2}" y="${y - 12}" width="4" height="24" rx="2" fill="${col}"/><text class="k" x="${w}" y="${y + 5}" text-anchor="end">${f1(r.m)}</text>`; }).join('')}</svg>`;
}
function trend(A, D, w) {
  const k = ui.metric, pts = A.scored.map(s => ({ s, v: A.val(s, k) })).filter(p => p.v != null).sort((a, b) => a.s.n - b.s.n), N = D.set.sched.length, H = 190, L = 40;
  if (pts.length < 2) return '<p class="mut">The line appears after two readings.</p>';
  let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v)); if (lo === hi) hi = lo + 1; const x = n => L + n / (N - 1) * (w - L - 10), y = v => 12 + (hi - v) / (hi - lo) * (H - 46);
  return `<svg class="plot" height="${H}" viewBox="0 0 ${w} ${H}" role="group" aria-label="${METRICS[k].n} sit by sit"><line x1="${L}" x2="${w}" y1="${y(lo)}" y2="${y(lo)}" stroke="var(--line)"/><line x1="${L}" x2="${w}" y1="${y(hi)}" y2="${y(hi)}" stroke="var(--line)"/><text x="0" y="${y(hi) + 5}">${f1(hi)}</text><text x="0" y="${y(lo) + 5}">${f1(lo)}</text>${[0, 4, 20, N - 1].filter(n => n < N).map(n => `<text x="${x(n)}" y="${H - 6}" text-anchor="${n === 0 ? 'start' : n === N - 1 ? 'end' : 'middle'}">${n === 0 ? 'Sit 1' : n + 1}</text>`).join('')}<polyline fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" points="${pts.map(p => x(p.s.n) + ',' + y(p.v)).join(' ')}"/>${pts.map(p => `<g ${tipA(`Sit ${p.s.n + 1}, ${cname(p.s.cond, p.s.theme)}\n${f1(p.v)}${METRICS[k].u}`)}><circle cx="${x(p.s.n)}" cy="${y(p.v)}" r="13" fill="transparent"/><circle cx="${x(p.s.n)}" cy="${y(p.v)}" r="4.5" fill="var(--blue)" stroke="var(--chart)" stroke-width="2"/></g>`).join('')}</svg>`;
}
function heat(A) {
  const cols = [['alpha', 'Alpha'], ['theta', 'Theta'], ['delta', 'Delta'], ['beta', 'Beta'], ['gamma', 'Gamma']];
  return `<table class="heat"><thead><tr><th>Practice</th>${cols.map(c => `<th style="text-align:center">${c[1]}</th>`).join('')}</tr></thead><tbody>${['rest', ...SIX].map(c => `<tr><td><b>${PRACTICES[c].name.replace(' awareness', '').replace('Unconditional love', 'Love').replace('Pure observation', 'Observing')}</b></td>${cols.map(([k]) => { const v = mean(A.scored.filter(s => s.cond === c).map(s => diff(s, k)).filter(x => x != null)), t = A.stat[k], z = v == null || !t.sd ? 0 : Math.max(-2, Math.min(2, (v - t.rest) / t.sd)); return `<td><span style="background:color-mix(in oklab,${z >= 0 ? 'var(--blue)' : 'var(--act)'} ${Math.round(Math.abs(z) * 22)}%,var(--mid))">${sg(v)}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
}
function h2h(A, D) {
  const F = D.set.finalists || []; if (!F.length) return '<p class="mut">This fills in from sit 21, when your leading practice meets quiet rest again.</p>';
  // The same practice may run in several rounds: pool all of its pairs.
  return [...new Set(F)].map(c => { const T = pooled(D, A, c), n = T.pairs.length;
    if (!n) return `<h3>${PRACTICES[c].name}</h3><p class="mut">No complete pair yet.</p>`;
    const line = n < 5 ? 'Too early to call. Wait for all five pairs.' : T.p < .05 ? 'A result this one-sided would be rare if the practice did nothing extra. Good reason to keep it.' : T.avg > 0 ? 'It leans your way, but luck could produce this. Ten more sits would help.' : 'It did not beat sitting quietly on this score. That is a real finding too.';
    return `<h3>${PRACTICES[c].name} against quiet rest</h3><div class="stats" style="grid-template-columns:repeat(3,1fr)"><div><b>${T.wins} of ${n}</b>pairs won</div><div><b>${sg(T.avg)}</b>points, average</div><div><b>${n < 5 ? '–' : Math.round(T.p * 100) + '%'}</b>of the time, luck alone would do this well</div></div><table><thead><tr><th>Pair</th><th>Practice</th><th>Quiet rest</th><th>Difference</th></tr></thead><tbody>${T.pairs.map((x, i) => `<tr><td>${i + 1}</td><td class="n">${f1(x.p.score)}</td><td class="n">${f1(x.r.score)}</td><td class="n"><b>${sg(x.d)}</b></td></tr>`).join('')}</tbody></table><p style="margin-top:12px">${line}</p>`; }).join('');
}
function targets(A) {
  const rows = ['alpha', 'theta', 'hr', 'hrv', 'resp', 'coh'].map(k => { const t = A.stat[k], M = METRICS[k] || { n: 'Theta share', u: ' pts' }; if (t.n < 3 || !t.sd) return `<tr><td data-l="Measure"><b>${M.n}</b></td><td data-l="Usual" class="mut" colspan="2">Needs a few more sits</td></tr>`; const a = t.rest - t.sd, b = t.rest + t.sd; return `<tr><td data-l="Measure"><b>${M.n}</b></td><td data-l="Usual" class="n">${sg(a)} to ${sg(b)}${M.u}</td><td data-l="Notable" class="n">${M.d === -1 ? 'below ' + sg(a) : M.d === 1 ? 'above ' + sg(b) : 'outside that range'}</td></tr>`; });
  return `<table class="stack"><thead><tr><th>Change from rest to practice</th><th>Ordinary for you</th><th>Worth noticing</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}
function release(D) { const v = D.sits.filter(s => s.cond === 'rel' && !s.bad); if (!v.length) return '<p class="mut">Your four release sits will appear here.</p>';
  return `<table class="stack"><thead><tr><th>Theme</th><th>Heart rate</th><th>HRV</th><th>Body</th></tr></thead><tbody>${v.map(s => { const r = diff(s, 'hr'); return `<tr><td data-l="Theme"><b>${RELEASE[s.theme]?.name || 'Release'}</b></td><td data-l="Heart rate" class="n">${sg(r)}</td><td data-l="HRV" class="n">${sg(diff(s, 'hrv'))}</td><td data-l="Body">${r == null ? '' : r > 1 ? 'Activated' : r < -1 ? 'Settled' : 'Steady'}</td></tr>`; }).join('')}</tbody></table>`; }
function viewResults() {
  const D = cur(), bar = `<div class="row" style="margin:18px 0"><button data-a="example">${ui.ex ? 'Back to my report' : 'Show an example'}</button>${ui.ex || !D.sits.length ? '' : '<button data-a="export">Copy my data as CSV</button><button data-a="download" id="dl" ' + (dl ? '' : 'hidden') + '>Download CSV</button>'}</div><p role="status">${esc(ui.msg)}</p>`;
  if (!D.set || !D.sits.length) return `<section><h1>Your report starts with the first sit</h1><p>The example shows what thirty finished sits look like.</p>${bar}</section>`;
  const E = eegOK(D), A = analyse(D.sits, E.ok), done = D.set.sched.slice(0, 20).every((_, n) => doneAt(D, n)), S = screening(D.sits, E.ok), good = D.sits.filter(s => !s.bad), lead = S.rows[0], fin = D.set.finalists?.[0], T = fin ? pooled(D, A, fin) : null;
  const hr = mean(good.map(s => diff(s, 'hr')).filter(x => x != null)), settled = good.filter(s => readState(s, A, E.ok).body === 1).length;
  const title = !done || !lead ? `${good.length} of ${D.set.sched.length} sits. Your pattern is forming` : T?.pairs.length >= 5 ? (T.p < .05 ? `${PRACTICES[fin].name} settles you most reliably` : T.avg > 0 ? `${PRACTICES[fin].name} is your best lead so far` : `${PRACTICES[fin].name} led early, then did not beat quiet rest`) : `${PRACTICES[lead.c].name} is ahead after twenty sits`;
  const line = !done || !lead ? 'Practices are ranked once each has had its two turns.' : T?.pairs.length >= 5 ? `In the final test it beat quiet rest in ${T.wins} of ${T.pairs.length} pairs, by ${sg(T.avg)} points on average.` : `The lead over second place is ${f1(S.gap)} points. ${S.clear ? 'That stands clear of your day-to-day variation.' : 'That is within your day-to-day variation, so the last ten sits retest it.'}`;
  return `<section>${ui.ex ? '<p class="sim">Example: simulated numbers, not real recordings.</p>' : ''}<h1>${title}</h1><p>${line}</p>
  <div class="stats"><div><b>${good.length}</b>readable sits</div><div><b>${settled}</b>sits where your body settled</div><div><b>${sg(hr)}</b>bpm, average heart rate change</div><div><b>${E.n < 4 ? '–' : E.ok ? 'Yes' : 'No'}</b>alpha readable at your forehead</div></div>${bar}</section>
  <section class="alt"><h2>Practices compared</h2><div class="chips">${Object.entries(METRICS).map(([k, m]) => `<button data-a="metric" data-c="${k}" aria-pressed="${ui.metric === k}">${m.n}</button>`).join('')}</div>
  <p class="mut">Each dot is one sit, and the upright bar is the average. Dots inside the gray band are no different from your ordinary variation. ${ui.metric === 'coh' ? 'Compare with Breaths per minute before crediting a practice.' : ui.metric === 'score' ? 'A score of 50 equals your quiet rest.' : 'Values show the change from rest to practice.'}</p><div data-plot="strip"></div><h3 style="margin-top:26px">${METRICS[ui.metric].n} over time</h3><div data-plot="trend"></div></section>
  <section class="two"><div><h2>Brainwave shares by practice</h2><p class="mut">Average change from rest to practice, in percentage points. Jade is higher than your quiet rest, ember is lower. Shares add to 100, so one band rising pushes others down.</p>${heat(A)}<p class="sm mut" style="margin-top:10px">Delta, beta and gamma are mostly movement and muscle at the forehead.</p></div><div><h2>The final test</h2>${h2h(A, D)}</div></section>
  <section class="alt"><div class="two"><div><h2>Your personal targets</h2>${targets(A)}<p class="sm mut" style="margin-top:10px">Built from your own quiet rest, plus or minus your typical spread.</p></div><div><h2>Release sits</h2>${release(D)}<p class="sm mut" style="margin-top:10px">One sit per theme is an observation, not a comparison. Activation is common here and is not a failure.</p></div></div></section>
  <section><details><summary>Every sit</summary>${log(D, A)}</details></section>`;
}
const log = (D, A) => `<table class="stack"><thead><tr><th>Sit</th><th>Practice</th><th>Date</th><th>Score</th><th>Heart rate</th><th>HRV</th><th>Alpha</th><th></th></tr></thead><tbody>${D.sits.slice().sort((a, b) => a.n - b.n).map(s => `<tr><td data-l="Sit">${s.n + 1}</td><td data-l="Practice"><b>${esc(cname(s.cond, s.theme))}</b>${s.bad ? ' <span class="bad">set aside</span>' : ''}</td><td data-l="Date">${s.at ? esc(new Date(s.at).toLocaleDateString()) : ''}</td><td data-l="Score" class="n">${f1(A.scored.find(x => x.id === s.id)?.score)}</td><td data-l="Heart rate" class="n">${sg(diff(s, 'hr'))}</td><td data-l="HRV" class="n">${sg(diff(s, 'hrv'))}</td><td data-l="Alpha" class="n">${sg(diff(s, 'alpha'))}</td><td>${ui.ex ? '' : `<button data-a="del" data-c="${esc(s.id)}">${ui.arm === s.id ? 'Confirm delete' : 'Delete'}</button>`}</td></tr>`).join('')}</tbody></table>`;

// ---------- protocol ----------
function viewProtocol() {
  const D = cur(), n = D.set ? nextN(D) : -1;
  const plan = D.set ? D.set.sched : [...Array(4).fill({ st: 'base', c: 'rest' }), ...Array(16).fill(null), ...Array(10).fill(null)];
  const mins = [['0:30', 'Calibrate', '#dc9be6', 5], ['2:30', 'Rest, measured', '#9fd9c8', 21], ['1:00', 'Settle', '#dc9be6', 9], ['8:00', 'Practice, measured', '#4fdcb4', 65]];
  return `<section><h1>What one sit looks like</h1><p>Record a single 12-minute session. The lab compares the measured rest with the measured practice inside the same recording, so the headband’s position and your day are the same on both sides.</p><div class="flow">${mins.map(m => `<span style="flex:${m[3]};background:${m[2]}" title="${m[1]}">${m[3] < 10 ? m[0] : m[1] + '<br>' + m[0]}</span>`).join('')}</div><p class="sm mut" style="margin-top:8px">Orchid is recorded but not used: Flowtime calibrates for the first 30 seconds, and the first practice minute still carries over from rest. The first four sits end with one minute of open eyes, which shows whether your forehead gives a readable alpha signal.</p></section>
  <section class="alt">${ui.ex ? '<p class="sim">Example schedule.</p>' : ''}<h2>Your 30-sit order</h2><p>${D.set ? 'Shuffled once, then fixed. If you miss a day, the order waits for you.' : 'The order is shuffled the first time you press start.'}</p><div class="cal">${plan.map((s, i) => { const c = s && (D.set ? condOf(s, D.set) : s.c); return `<div class="${c === 'rest' ? 'rest' : ''} ${i === n ? 'now' : ''} ${D.set && doneAt(D, i) ? 'done' : ''}"><b>${i + 1}</b>${s ? esc(c ? cname(c, s.t) : 'Leader or rest') : i < 20 ? 'Shuffled practice' : 'Leader or rest'} </div>`; }).join('')}</div></section>
  <section><h2>Keep these the same</h2><div class="cards"><div><h3>Conditions</h3><p>Same chair, posture, room and time of day. Eyes closed. No caffeine, alcohol, meal or exercise shortly before. </p></div><div><h3>Headband</h3><p>Same position and strap tightness. Wipe skin and sensors. Turn off feedback sounds: a bell that rewards alpha would become part of the practice.</p></div><div><h3>Breathing</h3><p>Leave it natural in every practice. Paced breathing would win on HRV and coherence automatically, and you would learn nothing about the practice.</p></div><div><h3>Mind</h3><p>Aim for nothing. Trying to produce a good reading tightens the face, and the headband records the tightening.</p></div></div></section>
  <section class="alt"><div class="two"><div><h2>How the score works</h2><p>Each change is measured in units of your own day-to-day spread, then compared with your quiet rest. A score of <b>50 means no better than quiet rest</b>. On each measure, ten points is one typical spread.</p><table><tbody><tr><td><b>Body, half</b></td><td>Lower heart rate and higher HRV.</td></tr><tr><td><b>Brain, half</b></td><td>Alpha share. If your forehead shows no readable alpha, the body counts for all of it.</td></tr><tr><td><b>Never scored</b></td><td>Coherence, theta, delta, beta, gamma, Attention and Relaxation.</td></tr></tbody></table><p style="margin-top:14px" class="sm mut">This is a personal index made for this experiment, not a validated scale. Counting lower heart rate and higher alpha as “better” is a choice that favors calm. An energizing practice could score low and still be good for you.</p></div>
  <div><h2>What 30 sits can prove</h2><p>How often the first twenty sits find a practice that truly is better than the other five, from 40,000 simulated runs:</p>${[['Slightly better, half a spread', 36], ['Clearly better, one spread', 59], ['Far better, one and a half', 79]].map(([l, v]) => `<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><span>${l}</span><b>${v}%</b></div><div style="background:var(--mid);height:12px;border-radius:4px"><div style="width:${v}%;height:12px;border-radius:4px;background:var(--blue)"></div></div></div>`).join('')}<p class="sm mut">Pure guessing would be right 17% of the time.</p><p>The final has the same limit. Winning all five pairs happens by luck about 3% of the time, but a practice that is truly one spread better wins all five only 25% of the time. So a clean win is strong evidence, and a near miss means “keep testing”, not “it failed”.</p>${src(['cent', 'rt'])}</div></div></section>
  ${!ui.ex && D.set ? `<section><h2>Start over</h2><p>Deletes the schedule and every saved sit. This cannot be undone, so copy your data from the Report page first.</p><button data-a="reset">${ui.arm === 'reset' ? 'Confirm: delete everything' : 'Delete and start over'}</button><p class="bad" role="status">${esc(ui.msg)}</p></section>` : ''}`;
}

// ---------- evidence ----------
const viewEvidence = () => `<section><div class="two" style="align-items:center"><div><h1>Two sensors, two different stories</h1><p>Flowtime reads your forehead in two ways. Electrodes pick up electrical activity: brain, eye and muscle together. A light sensor sees your pulse. Coherence belongs to the pulse.</p><p>I found no independent study that tested Flowtime against laboratory equipment. A review published in October 2026 also found none. Other consumer headbands range from usable to poor, so yours has to earn your trust during the first four sits.</p>${src(['hw', 'rev', 'cons'])}</div>
<svg viewBox="0 0 520 330" role="img" aria-label="The headband has three forehead electrodes feeding EEG and one optical sensor feeding pulse measures" style="width:100%"><path d="M95 312v-62q-38-34-38-104Q57 34 160 34t103 112q0 70-38 104v62z" fill="#8a5a48"/><path d="M57 128q103-34 206 0v34q-103-34-206 0z" fill="#1a1023"/><circle cx="112" cy="134" r="10" fill="var(--blue)" stroke="#fff" stroke-width="2"/><circle cx="160" cy="130" r="8" fill="#dfe8e2" stroke="#fff" stroke-width="2"/><circle cx="208" cy="134" r="10" fill="var(--blue)" stroke="#fff" stroke-width="2"/><rect x="176" y="125" width="15" height="13" rx="3" fill="var(--act)" stroke="#fff" stroke-width="2"/><path d="M112 124V16h190v36h20" fill="none" stroke="var(--blue)" stroke-width="2.5"/><path d="M184 138v72h118v24h20" fill="none" stroke="var(--act)" stroke-width="2.5"/><g fill="var(--ink)" font-family="Figtree,sans-serif" font-size="16"><text x="332" y="42" font-weight="700" font-size="20">EEG</text><text x="332" y="66">Alpha, beta, theta,</text><text x="332" y="86">delta, gamma,</text><text x="332" y="106">Attention, Relaxation</text><text x="332" y="222" font-weight="700" font-size="20">Pulse</text><text x="332" y="246">Heart rate, HRV,</text><text x="332" y="266">coherence</text></g></svg></div></section>
<section class="alt"><h2>What each number is worth</h2><table class="stack"><thead><tr><th>Measure</th><th>Comes from</th><th>What it really is</th><th>Trust</th><th>In this experiment</th></tr></thead><tbody>${DEVICE.map(r => `<tr>${r.map((x, i) => `<td data-l="${['Measure', 'From', 'What it is', 'Trust', 'Used as'][i]}">${i === 0 ? '<b>' + x + '</b>' : x}</td>`).join('')}</tr>`).join('')}</tbody></table><p style="margin-top:14px">${src(['bands', 'att', 'rel', 'hrv', 'ftcoh', 'whitham', 'gonch', 'eye'])}</p></section>
<section><h2>Eight assumptions, challenged</h2><div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,430px),1fr))">${CHALLENGES.map(c => `<div><h3>“${c[0].replace(/\.$/, '')}”</h3><p style="margin-bottom:6px">${c[1]}</p>${src(c[2])}</div>`).join('')}</div></section>
<section class="alt"><h2>Targets: what science sets, and what only you can set</h2><table class="stack"><thead><tr><th>Measure</th><th>Range</th><th>Standing</th><th>How to use it</th></tr></thead><tbody>${TARGETS.map(r => `<tr>${r.map((x, i) => `<td data-l="${['Measure', 'Range', 'Standing', 'Use'][i]}">${i === 0 ? '<b>' + x + '</b>' : i === 2 ? `<span class="${x === 'Established' ? 'ok' : ''}">${x}</span>` : x}</td>`).join('')}</tr>`).join('')}</tbody></table><p style="margin-top:14px">Your own ranges are calculated on the <a href="#lab-results">Report</a> page.</p>${src(['rf', 'lab', 'zacc', 'bands'])}</section>
<section><h2>Your philosophy beside the findings</h2><p>“I am the awareness observing my thoughts” can guide how you practice. It is an interpretation, and these data can neither confirm nor refute it.</p><div class="pair" style="border:0;padding-bottom:4px"><b>Spiritual interpretation</b><b>What research can say</b></div>${LENS.map(l => `<div class="pair"><p style="font:400 22px/1.3 Marcellus,Georgia,serif">${l[0]}</p><p>${l[1]}</p></div>`).join('')}${src(['label', 'label26', 'lk'])}</section>
<section class="alt"><details><summary>All ${Object.keys(SOURCES).length} sources</summary><ul>${Object.values(SOURCES).map(s => `<li><a href="${s[1]}">${esc(s[0])}</a></li>`).join('')}</ul></details><p class="sm mut">Most were read as abstracts or official help pages in December 2026, not as full papers.</p></section>`;

// ---------- player ----------
let tts = null, dl = null, timer = null, wake = null, ac = null;
function chime() { try { ac ??= new AudioContext(); ac.resume(); for (const [f, d] of [[396, 0], [594, .02]]) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 3.5); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 3.6); } } catch {} }
const spoken = () => !tts && !window.claude?.use && 'speechSynthesis' in window ? speechSynthesis : null; // installed copy: the phone's own voice
const say = t => { if (!t || ui.mute) return; const v = spoken(); if (v) { v.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .82; u.lang = 'en'; return v.speak(u); } if (tts) tts.speak(t, { voice: 'airy', rate: .85, language: 'en' }).catch(e => { if (e?.code === 'not_granted') { tts = null; hero(); } }); };
function play(c, t, solo, base, more = {}) { ui.await = false; ui.play = { ...more, c, t, solo, base, el: 0, cue: solo ? -2 : -1, last: Date.now(), paused: false, done: false }; chime(); if (!solo) say(more.open ? 'Close your eyes. Settle in your own way, and stop whenever you are ready.' : 'Close your eyes. Let the jaw be loose. No technique yet. Stay still for three minutes.'); navigator.wakeLock?.request('screen').then(w => wake = w).catch(() => {}); clearInterval(timer); timer = setInterval(tick, 500); render(); scrollTo(0, 0); }
function tick() {
  const p = ui.play; if (!p) return; const now = Date.now(); if (!p.paused && !p.done) p.el += (now - p.last) / 1000; p.last = now; if (p.paused || p.done) return;
  if (p.open) { $('#dial') && ($('#dial').innerHTML = dial()); return tell('lab-tick'); }
  const off = p.solo ? 0 : REST, t = p.el - off, i = CUE_TIMES.filter(x => x <= t).length - 1, idx = t < 0 ? -1 : i;
  if (p.el >= off + SIT) { p.done = true; p.cue = 11; p.el = off + SIT; chime(); setTimeout(() => say(p.live ? 'The session is complete. Open your eyes when you are ready.' : 'The session is complete. When you are ready, open your eyes, and stop the recording.'), 2500); clearInterval(timer); wake?.release?.().catch(() => {}); return hero(); }
  if (idx !== p.cue) { p.cue = idx; if (idx === 0) chime(); if (idx >= 0) { const line = cuesFor(p.c, p.t, p.base)[idx]; setTimeout(() => ui.play === p && say(line), idx === 0 ? 1800 : 0); } hero(); } else { $('#dial').innerHTML = dial(); $('#lab header').style.setProperty('--settle', Math.min(1, p.el / (p.solo ? SIT : TOTAL))); tell('lab-tick'); }
}
const quiet = () => { tts?.stop?.(); spoken()?.cancel(); };
function stop() {
  const p = ui.play; clearInterval(timer); quiet(); wake?.release?.().catch(() => {}); ui.play = null;
  // Which practice this was travels with the account, so the recording can be added from another device.
  ui.await = p && !p.solo && (p.done || p.el >= 240) ? { at: new Date().toISOString(), c: p.c, t: p.t || null, trial: !!p.trial && p.done } : false;
  if (ui.await && !p.live) put('btz-wait', ui.await).then(changed).catch(() => {}); render(); if (ui.await && inLab()) $('#bring')?.scrollIntoView();
}

// ---------- render ----------
const VIEWS = { today: viewToday, practices: viewPractices, results: viewResults, protocol: viewProtocol, evidence: viewEvidence };
const tell = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
function hero() { const P = ui.play; if (inLab()) document.body.classList.toggle('sit', !!P); $('#lab header').style.setProperty('--settle', P ? Math.min(1, P.el / (P.solo ? SIT : TOTAL)) : 0); const show = ui.tab === 'today' || ui.play; $('#hero').innerHTML = show ? heroToday() : ''; $('#hero').style.display = show ? '' : 'none'; tell('lab-view'); }
function plots() { const D = cur(); $$('[data-line]').forEach(e => { const s = (ui.tab === 'today' ? real : D).sits.find(x => x.id === e.dataset.id); if (s?.line) e.innerHTML = lineChart(s, e.dataset.line, Math.max(280, e.clientWidth)); }); if (!$('[data-plot]')) return; const A = analyse(D.sits, eegOK(D).ok); $$('[data-plot]').forEach(e => { const w = Math.max(280, e.clientWidth); e.innerHTML = e.dataset.plot === 'strip' ? strip(A, ui.metric, w) : trend(A, D, w); }); }
function render() {
  const open = $$('#main details[open]').map(d => $('summary', d).textContent);
  $('#nav').innerHTML = TABS.map(([k, n]) => `<a href="#${k === 'today' ? 'lab' : 'lab-' + k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${n}</a>`).join('');
  hero(); $('#main').innerHTML = VIEWS[ui.tab](); $$('#main details').forEach(d => { if (open.includes($('summary', d).textContent)) d.open = true; }); foot(); plots();
  $('#lab header').style.paddingBottom = ui.tab === 'today' || ui.play ? '' : '12px';
}
const csvText = () => { const A = analyse(real.sits, eegOK(real).ok), k = FIELDS.map(f => f[0]).concat('coh'), H = ['sit', 'date', 'stage', 'practice', 'theme', 'set_aside', ...k.flatMap(x => [x + '_rest', x + '_practice']), 'eyes_open_alpha', 'eyes_closed_alpha', 'score'];
  // A leading = + - @ in free text could run as a formula in a spreadsheet.
  const q = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v) && isNaN(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  return [H, ...real.sits.slice().sort((a, b) => a.n - b.n).map(s => [s.n + 1, s.at, s.st, s.cond, s.theme, !!s.bad, ...k.flatMap(x => [s.before?.[x], s.during?.[x]]), s.eo, s.ec, A.scored.find(a => a.id === s.id)?.score?.toFixed(1)])].map(r => r.map(q).join(',')).join('\n'); };
const setPath = (o, k, v) => { const [a, b] = k.split('.'); if (b) o[a][b] = v; else o[a] = v; };

// Saving a sit is automatic: a readable recording goes straight to its report.
async function record(r, sid, more = {}) {
  const { n, sl, c, t } = slotInfo(), id = 'sit-' + n + '-' + Date.now().toString(36); ui.busy = true;
  try { await put(id, JSON.parse(JSON.stringify({ n, st: sl.st, cond: c, theme: t, at: new Date().toISOString(), sid: sid || null, ...more, bad: !!r.bad, before: r.before, during: r.during, line: r.line || null, eo: r.eo ?? null, ec: r.ec ?? null })));
    ui.csv = null; ui.draft = null; ui.msg = ''; ui.await = false; if (extra['btz-wait']) await del('btz-wait').catch(() => {}); if (screened(real)) await advanceFinal(); }
  catch (e) { ui.msg = 'Not saved: ' + String(e.message || e.code).replace(/\.$/, '') + '. Add the file again in a moment.'; }
  ui.busy = false; render(); if (!ui.msg && inLab()) $('#rep')?.scrollIntoView(); return ui.msg ? null : id;
}
const advanceFinal = () => real.set.finalists?.length ? null : advance();
function fromFile(x, row, map, min) {
  const r = x.sessions[row].r, base = slotInfo().sl.st === 'base'; return windows(r, map, min, guessUnit(r, map), base);
}
const sidOf = (x, row) => { const t = x.sessions[row].r.join('|'); let h = 0; for (let i = 0; i < t.length; i++) h = h * 31 + t.charCodeAt(i) | 0; return String(h); };
// ---------- the app: any recording in, one result out ----------
const waiting = () => { const w = ui.await || extra['btz-wait']; return w && Date.now() - Date.parse(w.at || 0) < 864e5 ? w : null; };
const forget = async () => { ui.await = false; if (extra['btz-wait']) await del('btz-wait').catch(() => {}); };
const everything = () => [...real.sits, ...Object.entries(extra).filter(([k]) => k.startsWith('read-')).map(([id, d]) => ({ ...d, id }))];
function results() {
  const E = eegOK(real).ok, A = analyse(real.sits, E), all = everything(), Y = yardstick(all);
  return all.map(x => { const R = x.src === 'shot' ? {} : readState(x, A, E); return { ...x, body: R.body, alpha: R.alpha, score: score(x, Y, E), state: settled(x, E), name: x.cond ? cname(x.cond, x.theme) : 'Meditation' }; }).sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
const slotIs = (c, t) => { const s = slotInfo(); return !!s.sl && s.c === c && (s.t || null) === (t || null); };
// What to do next. While the thirty-sit test runs, its shuffled order decides, so the comparison stays fair.
function next() {
  const { n, sl, c, t } = slotInfo(), L = learn(everything(), eegOK(real).ok), nm = k => { const [a, b] = k.split(':'); return { c: a, t: b || null }; };
  const pick = !real.set ? { c: 'rest', t: null, why: 'Sets your personal baseline. 1 of 4.' } : sl && c ? { c, t, why: sl.st === 'base' ? `Sets your personal baseline. ${n + 1} of 4.` : sl.st === 'final' ? (sl.rest ? 'Checks your leading meditation against plain rest.' : 'Your leading meditation, tested once more.') : 'Next in your fair comparison of every technique.' } : L.best.ready ? { ...nm(L.best.k), why: 'Your highest scores so far.' } : { c: real.set?.finalists?.[0] || 'breath', t: null, why: 'Your leading meditation so far.' };
  return { ...pick, name: cname(pick.c, pick.t) };
}
async function begin(c, t, live) {
  ui.msg = ''; try { ac ??= new AudioContext(); ac.resume(); } catch {} ui.busy = true;
  try { await advance(); } catch (e) { ui.busy = false; ui.msg = 'Not started: ' + (e.message || e.code); render(); return false; } ui.busy = false;
  const trial = slotIs(c, t); play(c, t, false, trial && slotInfo().sl.st === 'base', { trial, live, open: c === 'free' }); return true;
}
const hash = t => { let h = 0; for (let i = 0; i < t.length; i++) h = h * 31 + t.charCodeAt(i) | 0; return String(h); };
const oops = e => { ui.msg = 'Not saved: ' + String(e.message || e.code).replace(/\.$/, '') + '. Try again in a moment.'; return null; };
// A guided sit that followed the shuffled order joins the experiment. Everything else is kept beside it.
async function keep(row, map, min, src, when) {
  const sid = hash(row.join('|')), dup = everything().find(r => r.sid === sid); if (dup) return dup.id;
  if (!(min >= 3)) { ui.msg = 'That recording is under three minutes, which is too short to read.'; return null; }
  const old = when && Date.now() - when > 26 * 36e5, w = old ? null : waiting(), unit = guessUnit(row, map), M = measure(row, map, min, unit), more = { src, ser: M.ser, min: M.min };
  if (w?.trial && min >= 11.5 && min <= 16 && slotIs(w.c, w.t)) return record(windows(row, map, min, unit, slotInfo().sl.st === 'base'), sid, more);
  const id = 'read-' + Date.now().toString(36);
  try { await put(id, JSON.parse(JSON.stringify({ at: new Date(when || Date.now()).toISOString(), cond: w?.c || null, theme: w?.t || null, sid, ...more, bad: !!M.bad, before: M.before, during: M.during }))); if (w) await forget(); changed(); return id; } catch (e) { return oops(e); }
}
// The recording's own start time, when the file prints one, so older sessions land on their real day.
const startOf = r => { for (const c of r) { const m = String(c).length < 40 && /(20\d\d)[-/](\d\d?)[-/](\d\d?)[ T]+(\d\d?):(\d\d)/.exec(c), t = m && +new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]); if (t && t <= Date.now()) return t; } return null; };
async function read(file) {
  ui.msg = ''; ui.csv = null; try {
    const text = await file.text(); if (/^\s*\{/.test(text)) return await restore(text);
    const x = readExport(text); if (!x) { ui.msg = 'This file has no recording in it. In Data Manager, export again with raw data.'; return null; }
    const row = x.row, g = x.guess, r0 = x.sessions[row].r, min = minutesOf(r0, g); if (g.hr != null || BANDS.every(k => g[k] != null)) return await keep(r0, g, min, 'file', startOf(r0));
    ui.csv = { x, row, map: g, min: min || 12, app: true, why: 'The column names were not recognized. Match them once here.' }; render(); return null;
  } catch { ui.msg = 'This file could not be read.'; return null; }
}
// Values Claude read from Flowtime screenshots: session averages only. Anything out of range or unseen is left out.
async function shots(v) {
  ui.msg = ''; const lim = { hr: [30, 200], hrv: [1, 300], att: [0, 100], rel: [0, 100], alpha: [0, 100], beta: [0, 100], theta: [0, 100], delta: [0, 100], gamma: [0, 100], cohTime: [0, 100] }, d = {};
  for (const k in lim) { const x = typeof v?.[k] === 'number' ? v[k] : null; if (x != null && x >= lim[k][0] && x <= lim[k][1]) d[k] = x; }
  const sum = BANDS.reduce((a, k) => a + (d[k] ?? NaN), 0); if (!(sum > 88 && sum < 112)) BANDS.forEach(k => delete d[k]);
  if (!Object.keys(d).length) { ui.msg = 'No Flowtime numbers could be read from that picture. Try the report screen, or the exported file.'; return null; }
  const min = typeof v.minutes === 'number' && v.minutes > 0 && v.minutes < 300 ? v.minutes : null, sid = hash('shot' + JSON.stringify([d, min])), dup = everything().find(r => r.sid === sid); if (dup) return dup.id;
  const w = waiting(), id = 'read-' + Date.now().toString(36); try { await put(id, { at: new Date().toISOString(), cond: w?.c || null, theme: w?.t || null, sid, src: 'shot', min, bad: false, before: {}, during: d }); await forget(); changed(); return id; } catch (e) { return oops(e); }
}
// A Back to Zero download, brought into another copy of the app. Nothing already here is overwritten.
async function restore(text) {
  let o; try { o = JSON.parse(text); } catch { ui.msg = 'This file could not be read.'; return null; } if (!o?.lab || !o?.zero) { ui.msg = 'This is not a Back to Zero file.'; return null; }
  const has = new Set([...real.sits.map(s => s.id), ...Object.keys(extra)]); let n = 0; try {
    if (o.lab.set && !real.set) { await put('settings', o.lab.set); n++; }
    for (const { id, ...s } of Array.isArray(o.lab.sits) ? o.lab.sits : []) if (/^sit-[\w-]+$/.test(id) && !has.has(id)) { await put(id, s); n++; }
    for (const [id, d] of Object.entries(o.zero)) if (/^(btz|jr|read)-[\w-]+$/.test(id) && !has.has(id)) { await put(id, d); n++; }
    ui.msg = n ? 'Your saved record is here now.' : 'Everything in that file was already here.'; changed(); } catch (e) { oops(e); } render(); return null;
}
const ACT = {
  example() { ui.ex = !ui.ex; ui.msg = ''; if (ui.tab !== 'results') location.hash = 'lab-results'; else render(); },
  async play() { ui.msg = ''; try { ac ??= new AudioContext(); ac.resume(); } catch {} ui.busy = true; try { await advance(); } catch (e) { ui.busy = false; ui.msg = 'Not started: ' + (e.message || e.code); return render(); } ui.busy = false; const { sl, c, t } = slotInfo(); play(c, t, false, sl.st === 'base', { trial: true }); },
  solo(b) { play(b.dataset.c, b.dataset.t || null, true); },
  pause() { const p = ui.play; p.paused = !p.paused; p.last = Date.now(); if (p.paused) quiet(); hero(); },
  stop, voice() { ui.mute = !ui.mute; if (ui.mute) quiet(); LS.set('fml-mute', ui.mute); hero(); },
  metric(b) { ui.metric = b.dataset.c; const y = scrollY; render(); scrollTo(0, y); },
  async copy(b) { const t = cuesFor(b.dataset.c, b.dataset.t), txt = cname(b.dataset.c, b.dataset.t) + '\n0:00  Close your eyes. Rest quietly for three minutes.\n' + t.map((x, i) => clock(REST + CUE_TIMES[i]) + '  ' + x).join('\n') + '\n12:00  The session is complete.'; try { await navigator.clipboard.writeText(txt); b.textContent = 'Copied'; } catch { b.textContent = 'Copy was blocked'; } },
  async export() { try { await navigator.clipboard.writeText(csvText()); ui.msg = 'Copied. Paste it into any spreadsheet.'; } catch { ui.msg = 'Copying was blocked by the browser.'; } render(); },
  async download() { try { await dl.save({ filename: 'flowtime-lab.csv', data: csvText() }); } catch { ui.msg = 'The download was not completed.'; render(); } },
  async del(b) { const id = b.dataset.c; if (ui.arm !== id) { ui.arm = id; return render(); } ui.arm = ''; try { await del(id); } catch (e) { ui.msg = 'Not deleted: ' + (e.message || e.code); } render(); },
  async reset() { if (ui.arm !== 'reset') { ui.arm = 'reset'; return render(); } ui.arm = ''; try { for (const s of real.sits.slice()) await del(s.id); await del('settings'); ui.draft = null; location.hash = 'lab'; } catch (e) { ui.msg = 'Not everything was deleted: ' + (e.message || e.code); } render(); },
  csvx() { ui.csv = null; render(); },
  async csvfill() { const c = ui.csv; if (c.app) { ui.msg = ''; const id = await keep(c.x.sessions[c.row].r, c.map, c.min, 'file', startOf(c.x.sessions[c.row].r)); if (id) { ui.csv = null; tell('lab-result', id); } else { c.why = ui.msg || c.why; render(); } return; } const r = fromFile(c.x, c.row, c.map, c.min); await record(r, sidOf(c.x, c.row)); },
  async typed() { const d = getDraft(), has = k => d.before[k] != null && d.during[k] != null; if (!has('hr') && !has('alpha')) { $('#msg').textContent = 'Heart rate or alpha is needed, for both rest and practice.'; return; } await record(d); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a](b);
});
document.addEventListener('input', e => { const t = e.target; if (t.dataset.m) setPath(getDraft(), t.dataset.m, num(t.value)); else if (t.id === 'csvmin') ui.csv.min = +t.value; });
document.addEventListener('change', async e => { const t = e.target;
  if (t.id === 'csv' && t.files[0]) { ui.msg = ''; ui.csv = null; try {
      const x = readExport(await t.files[0].text()); if (!x) { ui.msg = 'This file has no recording data in it. Export again from Data Manager and add the file with raw data.'; return render(); }
      const row = x.row, min = minutesOf(x.sessions[row].r, x.guess), sid = sidOf(x, row), known = x.guess.hr != null || BANDS.every(k => x.guess[k] != null);
      if (real.sits.some(s => s.sid === sid)) { ui.msg = 'The newest session in this file already has a report. Export again after your next sit.'; return render(); }
      if (known && min >= 11.5 && min <= 16) return record(fromFile(x, row, x.guess, min), sid);
      ui.csv = { x, row, map: x.guess, min: min || 12, why: !known ? 'The column names were not recognized. Match them once here.' : `The newest recording looks ${min.toFixed(1)} minutes long, and a sit is 12. Pick another session or correct the length.` };
    } catch { ui.msg = 'This file could not be read.'; } render(); }
  else if (t.id === 'csvrow') { ui.csv.row = +t.value; ui.csv.min = minutesOf(ui.csv.x.sessions[ui.csv.row].r, ui.csv.map) || 12; render(); } else if (t.dataset.map) ui.csv.map[t.dataset.map] = t.value; });
const tip = $('#tip'), showTip = e => { const g = e.target.closest?.('[data-tip]'); if (!g) { tip.style.opacity = 0; return; } tip.textContent = g.dataset.tip; const r = g.getBoundingClientRect(); tip.style.opacity = 1; tip.style.transform = `translate(${Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2))}px,${Math.max(8, r.top - tip.offsetHeight - 4)}px)`; };
document.addEventListener('pointerover', showTip); document.addEventListener('focusin', showTip);
const inLab = () => /^lab(-|$)/.test(location.hash.slice(1));
const route = () => { if (!inLab()) return; const h = location.hash.slice(5) || 'today', old = ui.tab; ui.tab = VIEWS[h] ? h : 'today'; ui.arm = ''; if (old !== ui.tab) ui.msg = ''; render(); };
addEventListener('hashchange', route); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(plots, 120); });
ui.mute = !!LS.get('fml-mute');
function start(s = {}) { if (s.draft) ui.draft = s.draft; if (s.ex) ui.ex = true; render(); route(); boot(); window.claude?.use?.('tts').then(t => { tts = t; hero(); changed(); }).catch(() => {}); if (!window.claude?.use) dl = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } }; window.claude?.use?.('downloads').then(d => { dl = d; if ($('#dl')) $('#dl').hidden = !d; changed(); }).catch(() => {}); }
// What the rest of Back to Zero may use. The lab hands over a finished finding, never raw readings.
function finding() {
  const D = real, sits = D.sits.filter(s => !s.bad).length; if (!D.set || !screened(D)) return { sits };
  const E = eegOK(D).ok, lead = D.set.finalists?.[0] || screening(D.sits, E).rows[0]?.c, T = D.set.finalists?.length ? pooled(D, analyse(D.sits, E), lead) : null, tested = !!T && T.pairs.length >= 5;
  return { sits, c: lead, name: lead && PRACTICES[lead].name, tested, held: tested && T.p != null && T.p < .05, faded: tested && T.avg <= 0 };
}
window.LAB = {
  results, read, shots, waiting, forget, next, begin, keep, learn: () => learn(everything(), eegOK(real).ok), nameOf: k => { const [a, b] = k.split(':'); return cname(a, b); },
  async finish() { const p = ui.play; stop(); return p; }, count: () => everything().filter(s => !s.bad).length, say2: m => { ui.msg = m; },
  view: () => { const p = ui.play; return { ready: ['cloud', 'local'].includes(db.mode) && !ui.busy, msg: ui.msg, fix: ui.csv?.app ? csvBox() : '', dial: dial(), play: p && { el: p.el, name: cname(p.c, p.t), open: p.open, live: p.live, len: p.open ? 900 : p.solo ? SIT : TOTAL, done: p.done, paused: p.paused }, cue: p && (p.open ? 'Rest here as long as you like.' : p.cue < 0 ? 'Close your eyes. Settle for three minutes.' : p.done ? (p.live ? 'You are back at zero.' : 'You are back at zero. Stop the Flowtime recording.') : cuesFor(p.c, p.t, p.base).slice(0, p.cue + 1).filter(Boolean).at(-1)) }; },
  start, put, del, db, finding, say, chime,
  snap: () => ({ draft: ui.draft, ex: ui.ex }), all: () => ({ lab: real, zero: extra }), extra: () => extra,
  redraw: () => render(), busy: () => !!ui.play, end() { if (ui.play) stop(); }, hush: quiet, voice: () => !!tts || !!spoken(),
  muted: () => ui.mute, mute(v) { ui.mute = v; LS.set('fml-mute', v); if (v) quiet(); }, dl: () => dl,
  sound() { try { ac ??= new AudioContext(); ac.resume(); } catch {} },
};
}
