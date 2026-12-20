// REMEMBER — end-to-end usability test (Playwright, Chromium, iPhone-sized).
// Usage: build + serve the app (e.g. `npx vite build && npx vite preview --port 4173`), then
//   BASE=http://localhost:4173/ node tests/e2e.mjs
// Every check drives the visible UI with real taps/clicks and fails on any console error or page error.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

async function loadPlaywright() {
  try { return await import('playwright'); } catch { /* fall through */ }
  const req = createRequire(import.meta.url);
  for (const id of ['playwright', '/opt/node-tools/node_modules/playwright']) {
    try { return req(id); } catch { /* next */ }
  }
  throw new Error('Playwright not found. Install it or set NODE_PATH.');
}
const { chromium } = await loadPlaywright();

const BASE = process.env.BASE || 'http://localhost:4173/';
const SHOTS = process.env.SHOTS || path.join(os.tmpdir(), 'remember-e2e');
fs.mkdirSync(SHOTS, { recursive: true });
const DEVICE = {
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  acceptDownloads: true,
};

const results = [];
let errors = [];

function watch(page) {
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
}

async function check(name, page, fn) {
  errors = [];
  const t0 = Date.now();
  try {
    await fn();
    await page.waitForTimeout(150);
    if (errors.length) throw new Error(`console/page errors:\n    ${errors.join('\n    ')}`);
    const hz = await hOverflow(page);
    if (hz) throw new Error(`horizontal overflow: ${hz}`);
    const ov = await layoutDefects(page);
    if (ov) throw new Error(`layout: ${ov}`);
    results.push([true, name]);
    console.log(`PASS  ${name}  (${Date.now() - t0}ms)`);
  } catch (e) {
    results.push([false, name]);
    console.log(`FAIL  ${name}\n      ${String(e.message || e).split('\n').slice(0, 6).join('\n      ')}`);
    try { await page.screenshot({ path: path.join(SHOTS, `FAIL-${name.replace(/\W+/g, '_')}.png`) }); } catch { /* ignore */ }
  }
}

const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

/** Returns a description of horizontal overflow on the document or the app scroller, or ''. */
async function hOverflow(page) {
  return page.evaluate(() => {
    const els = [document.scrollingElement, document.querySelector('.scroll'), document.querySelector('.mp'), document.querySelector('.rm')].filter(Boolean);
    for (const el of els) if (el.scrollWidth > el.clientWidth + 1) return `${el.className || el.tagName} scrollWidth ${el.scrollWidth} > ${el.clientWidth}`;
    return '';
  });
}

/** Scroll the page to the bottom and look for content hidden behind the tab bar or covered by a sticky bar. */
async function layoutDefects(page) {
  return page.evaluate(async () => {
    const sc = document.querySelector('.scroll'); const bar = document.querySelector('nav.tabbar');
    if (!sc || !bar || document.querySelector('.mp, .rm, .sheet')) return '';
    const y = sc.scrollTop;
    sc.scrollTo(0, sc.scrollHeight);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const out = [];
    const barTop = bar.getBoundingClientRect().top;
    const body = sc.querySelector('.screen-body');
    if (body) {
      const last = [...body.querySelectorAll('*')].filter((e) => e.offsetParent && e.getBoundingClientRect().height > 0)
        .reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
      if (last > barTop + 1) out.push(`content bottom ${Math.round(last)} is behind the tab bar (top ${Math.round(barTop)})`);
    }
    for (const el of sc.querySelectorAll('*')) {
      if (getComputedStyle(el).position !== 'sticky') continue;
      const prev = el.previousElementSibling; if (!prev || !prev.offsetParent) continue;
      const a = prev.getBoundingClientRect(), b = el.getBoundingClientRect();
      if (a.height && b.top < a.bottom - 2) out.push(`sticky .${String(el.className).split(' ')[0]} covers .${String(prev.className).split(' ')[0]} by ${Math.round(a.bottom - b.top)}px at end of scroll`);
    }
    sc.scrollTo(0, y);
    return out.join('; ');
  });
}

// ---------- helpers ----------
const btn = (page, name, exact = true) => page.getByRole('button', { name, exact }).filter({ visible: true }).first();
async function tap(loc) { await loc.scrollIntoViewIfNeeded(); await loc.click(); }
async function heading(page, text) { await page.getByRole('heading', { name: text }).filter({ visible: true }).first().waitFor({ timeout: 5000 }); }
async function tab(page, label) { await tap(page.locator('nav.tabbar button', { hasText: label })); await page.waitForTimeout(100); }
async function backBtn(page) { await tap(page.locator('.screen-head button[aria-label="Back"]').first()); await page.waitForTimeout(150); }
async function fresh(page) { await page.goto(BASE); await page.locator('nav.tabbar').waitFor(); }
async function readDownload(page, action) {
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), action()]);
  const p = await dl.path();
  return { name: dl.suggestedFilename(), text: fs.readFileSync(p, 'utf8'), path: p };
}
const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('remember.v1') || '{}'));

/** Fill every empty visible text field in `scope`, pick a chip if none is pressed, set ranges. */
async function answerVisible(page, scope, text = 'I am not good enough and they will leave me') {
  const root = page.locator(scope).first();
  const fields = root.locator('textarea:visible, input.input:visible:not([type=range]):not([type=search]):not([type=time])');
  for (let i = 0; i < await fields.count(); i++) {
    const f = fields.nth(i);
    if (!(await f.inputValue())) await f.fill(text);
  }
  const chips = root.locator('.chips .chip:visible');
  if (await chips.count() && !(await root.locator('.chips .chip.on').count())) await tap(chips.first());
  const kinds = root.locator('.fl-kind:visible');
  if (await kinds.count() && !(await root.locator('.fl-kind.on').count())) await tap(kinds.nth(1));
  const love = root.locator('.fl-love button:visible');
  if (await love.count() && !(await root.locator('.fl-love button.on').count())) await tap(love.first());
  const ground = root.locator('.fl-ground-step:visible');
  for (let i = 0; i < await ground.count(); i++) await tap(ground.nth(i));
  const ranges = root.locator('input[type=range]:visible');
  for (let i = 0; i < await ranges.count(); i++) await ranges.nth(i).fill('7');
}

/** Step through a .fl-wrap flow until `doneHeading` appears. */
async function runFlow(page, doneHeading, { maxSteps = 40, text } = {}) {
  for (let n = 0; n < maxSteps; n++) {
    if (await page.getByRole('heading', { name: doneHeading }).filter({ visible: true }).count()) return n;
    await answerVisible(page, '.fl-wrap', text);
    const actions = page.locator('.fl-wrap .fl-actions button');
    await tap(actions.last());
    await page.waitForTimeout(120);
  }
  throw new Error(`flow did not reach "${doneHeading}"`);
}

async function assertNoOverlap(page, aSel, bSel) {
  await page.waitForTimeout(400); // let the navigator's scroll-to-top settle
  await page.evaluate(() => document.querySelector('.scroll').scrollTo(0, 1e6));
  await page.waitForTimeout(200);
  const [a, b] = await Promise.all([page.locator(aSel).boundingBox(), page.locator(bSel).boundingBox()]);
  assert(a && b && a.y + a.height <= b.y + 1, `${bSel} overlaps ${aSel} (${Math.round(a.y + a.height)} > ${Math.round(b.y)})`);
}

// ---------- run ----------
const browser = await chromium.launch();
const ctx = await browser.newContext(DEVICE);
const page = await ctx.newPage();
watch(page);

await check('Onboarding → Home', page, async () => {
  await page.goto(BASE);
  await heading(page, 'REMEMBER');
  await tap(btn(page, 'Begin'));
  await tap(btn(page, 'Continue'));
  await tap(btn(page, 'Continue'));
  await page.getByPlaceholder('Your name').fill('Ana');
  await tap(btn(page, 'Enter'));
  await page.locator('nav.tabbar').waitFor();
  await page.locator('.hm-greet h1', { hasText: 'Ana' }).waitFor();
  assert(await page.locator('.hm-sphere').isVisible(), 'sphere visible');
  assert(await page.getByText("Today's teaching").isVisible(), 'teaching visible');
  assert(await btn(page, "I'm Triggered").isVisible(), 'triggered button');
  assert(await btn(page, 'Remember Who I Am').isVisible(), 'remember button');
  assert(await btn(page, 'Settings').isVisible(), 'settings gear');
  await page.screenshot({ path: path.join(SHOTS, 'home.png') });
});

await check('Home: intention edit + save persists; emotional state chip', page, async () => {
  await tap(page.getByRole('button', { name: "Edit today's intention" }));
  const input = page.getByPlaceholder('Today I choose…');
  await input.fill('Today I choose kindness over being right');
  await tap(btn(page, 'Save intention'));
  await page.locator('.hm-intent', { hasText: 'kindness over being right' }).waitFor();
  await page.reload();
  await page.locator('.hm-intent', { hasText: 'kindness over being right' }).waitFor();
  const chip = page.locator('.chip', { hasText: 'peaceful' });
  await tap(chip);
  assert((await chip.getAttribute('aria-pressed')) === 'true', 'mood chip pressed');
  assert((await state(page)).moods.length === 1, 'mood saved');
  await tap(btn(page, 'Settings'));
  await heading(page, 'Settings');
  await backBtn(page);
  await page.locator('.hm-greet').waitFor();
});

await check('Tabs render, switching works, back + browser back', page, async () => {
  for (const [t, h] of [['Practice', 'Practice'], ['Transform', 'Transform'], ['Journal', 'Journal'], ['Insights', 'Insights'], ['Home', null]]) {
    await tab(page, t);
    if (h) await heading(page, h); else await page.locator('.hm-greet').waitFor();
    await page.screenshot({ path: path.join(SHOTS, `tab-${t}.png`) });
  }
  await tab(page, 'Practice');
  await tap(page.getByRole('button', { name: /Guided Meditations/ }));
  await heading(page, 'Meditations');
  await backBtn(page);
  await heading(page, 'Practice');
  await tap(page.getByRole('button', { name: /The Five A's/ }));
  await heading(page, "The Five A's");
  await page.goBack();
  await heading(page, 'Practice');
});

await check("I'm Triggered: quick mode", page, async () => {
  await fresh(page);
  await tap(btn(page, "I'm Triggered"));
  await heading(page, "I'm triggered");
  await tap(page.getByRole('button', { name: '60-second reset' }));
  await heading(page, 'Breathe with the light');
  await runFlow(page, 'Gently complete');
  await page.locator('input[type=range]').first().fill('3');
  await page.getByText('It eased by 4 points').waitFor();
  await tap(btn(page, 'Done'));
  await page.locator('.hm-greet').waitFor();
  const s = await state(page);
  assert(s.completions.some((c) => c.type === 'triggered' && c.ref === 'quick'), 'quick completion recorded');
});

await check("I'm Triggered: deep inquiry → journal with intensity", page, async () => {
  await fresh(page);
  await tab(page, 'Transform');
  await tap(btn(page, "I'm Triggered"));
  await tap(page.getByRole('button', { name: /Guided inquiry/ }));
  await heading(page, 'What just happened?');
  const steps = await runFlow(page, 'Gently complete', { text: 'I feel jealous and afraid they will reject me' });
  assert(steps >= 10, `deep inquiry had ${steps} steps`);
  await page.locator('input[type=range]').first().fill('2');
  await tap(btn(page, 'Save to journal'));
  await btn(page, 'Saved ✓').waitFor();
  await tab(page, 'Journal');
  const item = page.locator('.jr-item').first();
  await item.waitFor();
  assert(await item.locator('.jr-shift[aria-label="Intensity 7 to 2"]').count(), 'journal shows intensity 7 → 2');
});

await check("I'm Triggered: crisis text shows 988 notice", page, async () => {
  await fresh(page);
  await tap(btn(page, "I'm Triggered"));
  await tap(page.getByRole('button', { name: 'Guided inquiry' }));
  await page.locator('.fl-wrap textarea').first().fill('I want to die');
  await page.locator('.fl-wrap').getByText(/988/).first().waitFor({ timeout: 3000 });
  await page.screenshot({ path: path.join(SHOTS, 'crisis.png') });
});

await check('Relationship Mirror: pause, questions, save', page, async () => {
  await fresh(page);
  await tab(page, 'Transform');
  await tap(page.getByRole('button', { name: /Relationship Mirror/ }));
  await heading(page, 'Relationship mirror');
  await tap(btn(page, 'Pause before responding'));
  await tap(page.getByRole('dialog').getByRole('button', { name: '3s' }));
  await tap(page.getByRole('dialog').getByRole('button', { name: 'Begin pause' }));
  await page.getByRole('dialog').getByText('The space between stimulus and response is yours.').waitFor({ timeout: 6000 });
  await tap(page.getByRole('dialog').getByRole('button', { name: 'Close' }));
  await tap(btn(page, 'Begin reflection'));
  await runFlow(page, 'What the mirror showed', { text: 'My partner was dismissive and I felt unseen' });
  await tap(btn(page, 'Save to journal'));
  await btn(page, 'Saved ✓').waitFor();
});

for (const [id, label, title] of [['awareness', 'Awareness'], ['inventory', 'Emotional inventory'], ['control', 'Release control'], ['evening', 'Evening integration']]) {
  await check(`Check-in: ${id}`, page, async () => {
    await fresh(page);
    await tab(page, 'Practice');
    await tap(page.locator('.pr-checkin', { hasText: label }));
    await tap(btn(page, 'Begin'));
    for (let n = 0; n < 10; n++) {
      if (await btn(page, 'Save to journal').count()) break;
      await answerVisible(page, '.fl-wrap', 'Something I notice');
      await tap(page.locator('.fl-wrap .fl-actions button').last());
      await page.waitForTimeout(120);
    }
    await tap(btn(page, 'Save to journal'));
    await btn(page, 'Saved ✓').waitFor();
    const s = await state(page);
    assert(s.completions.some((c) => c.type === 'checkin' && c.ref === id), `checkin ${id} recorded`);
  });
}

await check("Five A's: all steps + finish", page, async () => {
  await fresh(page);
  await tab(page, 'Practice');
  await tap(page.getByRole('button', { name: /The Five A's/ }));
  await page.getByPlaceholder("e.g. I'm not good enough").fill('I am too much for people');
  await page.locator('input[type=range]').first().fill('6');
  await tap(btn(page, 'Begin'));
  for (let i = 0; i < 4; i++) { await tap(btn(page, 'Next')); await page.waitForTimeout(80); }
  await tap(btn(page, 'Dissolve into light'));
  await tap(btn(page, 'Complete'));
  await page.locator('input[type=range]').first().fill('2');
  await tap(btn(page, 'Finish and save to journal'));
  await page.getByText('Intensity 6 → 2').waitFor();
  await page.screenshot({ path: path.join(SHOTS, 'fiveas-done.png') });
  await tap(btn(page, 'Return'));
});

async function simulator(page) {
  await page.getByPlaceholder('e.g. I always mess things up').fill('I always mess things up');
  await tap(btn(page, 'Place it in the field of awareness'));
  for (const c of ['Attach', 'Resist', 'Observe', 'Love']) {
    await tap(page.locator('.sim-choice', { hasText: c }));
    await page.locator('.sim-lesson h3').waitFor();
    assert((await page.locator('.sim-lesson h3 + p').innerText()).length > 20, `lesson text for ${c}`);
  }
  await tap(btn(page, 'Reset'));
  assert(!(await page.locator('.sim-lesson').count()), 'reset clears lesson');
}
await check('Simulator: attach/resist/observe/love + reset', page, async () => {
  await fresh(page);
  await tab(page, 'Transform');
  await tap(page.getByRole('button', { name: /Consciousness Simulator/ }));
  await simulator(page);
  await page.screenshot({ path: path.join(SHOTS, 'simulator.png') });
});

async function meditation(page) {
  await tap(page.getByRole('button', { name: /Guided Meditations/ }));
  await heading(page, 'Meditations');
  await tap(page.locator('.md-len', { hasText: 'Short' }).first());
  const dlg = page.locator('.mp');
  await dlg.waitFor();
  const voice = dlg.getByRole('button', { name: /Voice on/ });
  if (await voice.count()) await tap(voice);
  await tap(dlg.getByRole('button', { name: 'Play' }));
  const total = Number((await dlg.locator('.mp-time span').nth(1).innerText()).split('/')[1]);
  for (let i = 0; i < total; i++) {
    if (await dlg.getByText('Rest here as long as you like.').count()) break;
    await tap(dlg.getByRole('button', { name: 'Next line' }));
  }
  await dlg.getByText('Rest here as long as you like.').waitFor({ timeout: 3000 });
}
await check('Meditation: short → play → skip to completion', page, async () => {
  await fresh(page);
  await tab(page, 'Practice');
  await meditation(page);
  const s = await state(page);
  assert(s.completions.some((c) => c.type === 'meditation'), 'meditation completion');
  await tap(btn(page, 'Return'));
  await page.locator('.md-done').first().waitFor();
});

await check('Declaration completes', page, async () => {
  await fresh(page);
  await tab(page, 'Practice');
  await tap(page.getByRole('button', { name: /Daily Declaration/ }));
  await tap(btn(page, 'Read it myself'));
  for (let i = 0; i < 12 && await btn(page, 'Next line').count(); i++) await tap(btn(page, 'Next line'));
  await tap(btn(page, 'I remember'));
  await btn(page, 'Return').waitFor();
  assert((await state(page)).completions.some((c) => c.type === 'declaration'), 'declaration recorded');
});

await check('Remember Who I Am completes', page, async () => {
  await fresh(page);
  await tap(btn(page, 'Remember Who I Am'));
  const rm = page.locator('.rm');
  await rm.waitFor();
  for (let i = 0; i < 20 && !(await btn(page, 'I remember').count()); i++) await rm.locator('.rm-text').click();
  await tap(btn(page, 'I remember'));
  await rm.getByText('You remembered.').waitFor();
  await tap(btn(page, 'Return home'));
  await page.locator('.hm-greet').waitFor();
  assert(!(await page.locator('.rm').count()), 'overlay closed');
});

await check('30-day program: day 1 notes, complete, next, persist', page, async () => {
  await fresh(page);
  await tab(page, 'Practice');
  await tap(page.locator('.pr-program'));
  await heading(page, '30-Day Training');
  await tap(page.getByRole('button', { name: /^Day 1:/ }));
  await heading(page, 'Day 1');
  const fields = page.locator('.screen textarea');
  const n = await fields.count();
  assert(n >= 2, 'reflection fields');
  for (let i = 0; i < n; i++) await fields.nth(i).fill(`Reflection ${i + 1}`);
  await tap(btn(page, 'Complete Day 1'));
  await btn(page, 'Mark as not complete').waitFor();
  await tap(btn(page, 'Day 2 ›'));
  await heading(page, 'Day 2');
  await page.reload();
  await tab(page, 'Practice');
  await tap(page.locator('.pr-program'));
  await tap(page.getByRole('button', { name: /^Day 1:.*completed/ }));
  assert((await page.locator('.screen textarea').first().inputValue()) === 'Reflection 1', 'notes persisted');
});

await check('Learn: section and item', page, async () => {
  await fresh(page);
  await tab(page, 'Practice');
  await tap(page.getByRole('button', { name: /Understanding/ }));
  await heading(page, 'Understanding');
  await tap(page.locator('.lrn-section').first());
  await tap(page.locator('.lrn-item').first());
  await page.locator('.lrn-article .lrn-prose p').first().waitFor();
  await tap(page.getByRole('button', { name: 'Back to list' }));
  await page.locator('.lrn-item').first().waitFor();
});

await check('Companions: all five reply offline', page, async () => {
  await fresh(page);
  await tab(page, 'Transform');
  await tap(page.getByRole('button', { name: /Spiritual Companions/ }));
  const cards = page.locator('.cp-card');
  const count = await cards.count();
  assert(count === 5, `5 companions (got ${count})`);
  for (let i = 0; i < 5; i++) {
    await tap(page.locator('.cp-card').nth(i));
    if (i === 0) await assertNoOverlap(page, '.cp-starters', '.cp-composer');
    await page.locator('.cp-composer textarea').fill('I feel anxious about my job');
    await tap(btn(page, 'Send'));
    const reply = page.locator('.cp-msg-guide').nth(1);
    await reply.waitFor({ timeout: 8000 });
    assert(/offline|prewritten/i.test(await reply.innerText()), 'reply labeled offline');
    await backBtn(page);
  }
});

await check('Council: 5 perspectives + synthesis, save', page, async () => {
  await fresh(page);
  await tab(page, 'Transform');
  await tap(page.getByRole('button', { name: /Council of Wisdom/ }));
  await page.locator('textarea').first().fill('My friend cancelled again and I feel unimportant');
  await tap(btn(page, 'Convene the Council'));
  await btn(page, 'Save to journal').waitFor({ timeout: 20000 });
  assert(await page.locator('.cp-persp').count() === 5, '5 perspectives');
  await tap(btn(page, 'Save to journal'));
  await btn(page, 'Saved ✓').waitFor();
});

await check('Journal: new, search, edit, export, delete', page, async () => {
  await fresh(page);
  await tab(page, 'Journal');
  await tap(btn(page, '+ New entry'));
  await heading(page, 'New entry');
  await page.getByPlaceholder('A few words to remember this by').fill('Zebra morning');
  await page.locator('textarea').first().fill('The kettle whistled and I snapped');
  await tap(btn(page, 'Save entry'));
  await heading(page, 'Journal');
  await page.getByLabel('Search journal').fill('zebra');
  assert(await page.locator('.jr-item').count() === 1, 'search finds 1');
  await tap(page.locator('.jr-item').first());
  await tap(btn(page, 'Edit'));
  await page.getByPlaceholder('A few words to remember this by').fill('Zebra evening');
  await tap(btn(page, 'Save changes'));
  await page.getByText('Zebra evening').first().waitFor();
  // back to journal list for export
  for (let i = 0; i < 3 && !(await page.getByLabel('Export journal').count()); i++) await backBtn(page);
  for (const [label, ext, needle] of [['Data (JSON)', 'json', 'Zebra evening'], ['Spreadsheet (CSV)', 'csv', 'Zebra evening'], ['Readable text (Markdown)', 'md', 'Zebra evening']]) {
    await tap(page.getByLabel('Export journal'));
    const d = await readDownload(page, () => tap(btn(page, label)));
    assert(d.name.endsWith('.' + ext), `export ${ext} filename ${d.name}`);
    assert(d.text.includes(needle), `export ${ext} contains entry`);
    if (await page.locator('.sheet').count()) await tap(btn(page, 'Cancel'));
  }
  await page.getByLabel('Search journal').fill('zebra');
  await tap(page.locator('.jr-item').first());
  await tap(btn(page, 'Delete entry'));
  await tap(page.locator('.sheet').getByRole('button', { name: 'Delete', exact: true }));
  await page.waitForTimeout(200);
  assert(!(await state(page)).journal.some((e) => /Zebra/.test(e.title || '')), 'entry deleted');
});

await check('Insights with data', page, async () => {
  await fresh(page);
  await tab(page, 'Insights');
  await heading(page, 'Insights');
  assert(!(await page.locator('.in-empty').count()), 'no empty state with data');
  assert(await page.locator('.screen svg').count() > 2, 'charts drawn');
  await page.screenshot({ path: path.join(SHOTS, 'insights.png'), fullPage: true });
});

await check('Schedule: done, snooze, move, skip, edit, add, .ics', page, async () => {
  await fresh(page);
  await tab(page, 'Practice');
  await tap(page.getByRole('button', { name: /Daily Schedule/ }));
  await heading(page, 'Daily Schedule');
  const slots = () => page.locator('.sc-slot');
  const doneBtn = (i) => slots().nth(i).getByRole('button', { name: 'Done', exact: true });
  await tap(doneBtn(0));
  await slots().nth(0).getByText('Mark not done').waitFor();
  const more = (title) => page.getByRole('button', { name: `More options for ${title}` });
  await tap(more('Awareness check'));
  await tap(btn(page, 'Snooze 15 min'));
  await tap(more('Emotional inventory'));
  await page.locator('.sheet input[type=time]').fill('16:45');
  await tap(page.locator('.sheet').getByRole('button', { name: 'Move' }));
  await page.locator('.sc-slot', { hasText: 'Emotional inventory' }).getByText(/was/).waitFor();
  await tap(more('Release control'));
  await tap(btn(page, 'Let this one rest today'));
  await page.locator('.sc-slot', { hasText: 'Release control' }).getByText('Bring it back today').waitFor();
  const log = (await state(page)).scheduleLog;
  const day = Object.values(log)[0];
  assert(day.morning?.done && day.awareness?.snoozedUntil && day.inventory?.movedTo === '16:45' && day.control?.skipped, 'schedule log updated');
  // edit
  await tap(page.getByRole('button', { name: 'Edit schedule' }));
  await page.getByLabel('Time for Relationship mirror').fill('18:30');
  await tap(btn(page, '+ Add a practice'));
  await page.locator('.sheet').getByPlaceholder('e.g. Midday pause').fill('Midday pause');
  await page.locator('.sheet input[type=time]').fill('13:15');
  await tap(page.locator('.sheet').getByRole('button', { name: 'Add' }));
  await tap(page.getByRole('button', { name: 'Finish editing' }));
  const sched = (await state(page)).schedule;
  assert(sched.find((x) => x.id === 'mirror').time === '18:30', 'time edited');
  assert(sched.some((x) => x.title === 'Midday pause' && x.time === '13:15'), 'custom slot added');
  const d = await readDownload(page, () => tap(btn(page, 'Add all to calendar (.ics)')));
  assert(d.text.includes('BEGIN:VCALENDAR') && d.text.includes('RRULE:FREQ=DAILY') && d.text.includes('Midday pause'), 'ics content');
});

let backupPath = null;
await check('Settings: motion, text size, voice, ambient, export/import', page, async () => {
  await fresh(page);
  await tap(btn(page, 'Settings'));
  await heading(page, 'Settings');
  await tap(page.getByRole('radio', { name: /^(Reduce|On|Always)/ }).first());
  await page.waitForTimeout(100);
  assert(await page.evaluate(() => document.documentElement.classList.contains('reduce-motion')), 'reduce-motion class applied');
  await page.getByLabel('Text size').fill('1.2');
  assert(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--text-scale').trim()) === '1.2', 'text scale applied');
  const sw = (label) => page.locator('.toggle-row', { hasText: label }).locator('input');
  await tap(sw('Voice guidance'));
  await tap(sw('Ambient sound'));
  let s = (await state(page)).settings;
  assert(s.reducedMotion === true && s.voiceGuidance && s.ambientSound && s.textScale === 1.2, 'settings saved');
  await tap(sw('Ambient sound'));
  const d = await readDownload(page, () => tap(btn(page, 'Export all data (JSON)')));
  backupPath = d.path;
  assert(JSON.parse(d.text).journal.length > 0, 'backup contains journal');
  // change something, then import restores it
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('remember.v1')); s.profile.name = 'Changed'; localStorage.setItem('remember.v1', JSON.stringify(s)); });
  await page.reload();
  await tap(btn(page, 'Settings'));
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), tap(btn(page, 'Import a backup'))]);
  await chooser.setFiles(backupPath);
  await page.getByText('Backup restored').waitFor();
  s = await state(page);
  assert(s.profile.name === 'Ana', 'import restored name');
  // reset motion/text for later checks
  await tap(page.getByRole('radio').first());
  await page.getByLabel('Text size').fill('1');
});

await check('Settings: delete all data → onboarding', page, async () => {
  await fresh(page);
  await tap(btn(page, 'Settings'));
  await tap(btn(page, 'Delete all data'));
  const del = page.locator('.sheet').getByRole('button', { name: 'Delete', exact: true });
  assert(await del.isDisabled(), 'delete disabled before confirm');
  await page.locator('.sheet input').fill('DELETE');
  await tap(del);
  await heading(page, 'REMEMBER');
  assert(!(await page.locator('nav.tabbar').count()), 'back at onboarding');
  await tap(btn(page, 'Skip'));
  await page.locator('nav.tabbar').waitFor();
});

await check('Insights empty state', page, async () => {
  await tab(page, 'Insights');
  await page.locator('.in-empty').waitFor();
  await page.screenshot({ path: path.join(SHOTS, 'insights-empty.png'), fullPage: true });
});

// ---------- reminders (fake clock) ----------
{
  const rctx = await browser.newContext({ ...DEVICE, timezoneId: 'UTC' });
  const p = await rctx.newPage();
  watch(p);
  await check('Reminders: no burst for past slots on load; fire once for a just-arrived slot', p, async () => {
    const toastText = () => p.locator('.toast.show').count();
    await p.clock.install({ time: new Date('2026-12-20T21:30:00Z') }); // evening slot (21:00) passed 30 min ago
    await p.goto(BASE);
    await p.clock.runFor(4000);
    assert(!(await toastText()), `no reminder toast on load for slots long past (got "${await p.locator('.toast').innerText()}")`);
    await p.clock.setSystemTime(new Date('2026-12-20T21:04:00Z')); // pretend we are 4 min after 21:00
    await p.reload();
    await p.clock.runFor(2000);
    await p.locator('.toast.show', { hasText: 'Evening integration' }).waitFor({ timeout: 2000 });
    await p.clock.runFor(4000);
    await p.reload(); // already notified today → no repeat
    await p.clock.runFor(4000);
    assert(!(await toastText()), 'reminder not repeated after reload');
  });
  await rctx.close();
}

// ---------- reduced motion ----------
{
  const rctx = await browser.newContext({ ...DEVICE, reducedMotion: 'reduce' });
  const p = await rctx.newPage();
  watch(p);
  await check('Reduced motion smoke: Home, Five A\'s, Simulator, Meditation', p, async () => {
    await p.goto(BASE);
    await tap(btn(p, 'Skip'));
    await p.locator('.hm-sphere').waitFor();
    assert(await p.evaluate(() => document.documentElement.classList.contains('reduce-motion')), 'reduce-motion class');
    await tab(p, 'Practice');
    await tap(p.getByRole('button', { name: /The Five A's/ }));
    await tap(btn(p, 'Begin'));
    for (let i = 0; i < 4; i++) await tap(btn(p, 'Next'));
    await tap(btn(p, 'Let it drift'));
    await tap(btn(p, 'Complete'));
    await tap(btn(p, 'Finish without saving'));
    await tap(btn(p, 'Return'));
    await meditation(p);
    await tap(btn(p, 'Return'));
    await tab(p, 'Transform');
    await tap(p.getByRole('button', { name: /Consciousness Simulator/ }));
    await simulator(p);
  });
  await rctx.close();
}

// ---------- offline ----------
{
  const octx = await browser.newContext(DEVICE);
  const p = await octx.newPage();
  watch(p);
  await check('Offline: app renders after reload with network off', p, async () => {
    await p.goto(BASE);
    await heading(p, 'REMEMBER');
    await p.evaluate(async () => { await navigator.serviceWorker.ready; });
    await p.waitForTimeout(800);
    await octx.setOffline(true);
    await p.reload();
    await heading(p, 'REMEMBER');
    await tap(btn(p, 'Skip'));
    await p.locator('.hm-sphere').waitFor();
    errors = errors.filter((e) => !/Failed to load resource|ERR_INTERNET_DISCONNECTED/.test(e));
  });
  await octx.close();
}

await browser.close();
const failed = results.filter(([ok]) => !ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed. Screenshots: ${SHOTS}`);
process.exit(failed.length ? 1 : 0);
