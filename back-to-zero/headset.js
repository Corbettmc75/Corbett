// Direct Bluetooth to the Flowtime headband, through the browser's Web Bluetooth.
// Identifiers, commands and packet layout follow Entertech's public iOS SDK and developer documentation.
// Nothing here is ever simulated: with no headset there are no numbers.
(root => {
const U = n => `0000ff${n}-1212-abcd-1523-785feabcd123`, FS = 250, N = 512; // FF10 is what the headband advertises
const BANDS5 = [['alpha', 8, 13], ['beta', 13, 30], ['theta', 4, 8], ['delta', 1, 4], ['gamma', 30, 45]];

// ---------- signal processing (pure, tested without a device) ----------
// 20 bytes: a 2-byte counter, then three left/right pairs of 3-byte big-endian samples, 0..2^24-1 for -2.4..2.4 V, amplified 12 times.
function packet(b) {
  if (b.length !== 20) return null; const uv = i => (((b[i] << 16) | (b[i + 1] << 8) | b[i + 2]) / 16777216 * 4.8 - 2.4) / 12 * 1e6;
  return { n: (b[0] << 8) | b[1], l: [uv(2), uv(8), uv(14)], r: [uv(5), uv(11), uv(17)] };
}
function fft(re, im) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let k = n >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let L = 2; L <= n; L <<= 1) { const a = -2 * Math.PI / L; for (let i = 0; i < n; i += L) for (let k = 0; k < L / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + L / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
}
// Share of power in each band over about two seconds. Returns null for a flat line, a loose sensor or a big movement.
function bands(x) {
  const n = x.length, mx = (n - 1) / 2, my = x.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (i - mx) * (x[i] - my); sxx += (i - mx) ** 2; }
  const y = Array.from(x, (v, i) => v - my - sxy / sxx * (i - mx)), span = Math.max(...y) - Math.min(...y); if (!(span > 1 && span < 200)) return null;
  const re = y.map((v, i) => v * (.5 - .5 * Math.cos(2 * Math.PI * i / (n - 1)))), im = new Array(n).fill(0); fft(re, im);
  const out = {}; let tot = 0; for (const [k, lo, hi] of BANDS5) { let p = 0; for (let i = Math.ceil(lo * n / FS); i * FS / n < hi; i++) p += re[i] ** 2 + im[i] ** 2; out[k] = p; tot += p; }
  if (!(tot > 0)) return null; for (const k in out) out[k] = 100 * out[k] / tot; return out;
}

// ---------- connection ----------
const H = { state: 'off', hr: 0, good: false, recording: false, error: '' };
let dev = null, cmd = null, bufL = [], bufR = [], last = -1, log = null, clock = null, hrAt = 0, eegAt = 0, wanted = false;
const tell = () => root.dispatchEvent?.(new Event('headset'));
const set = (s, e = '') => { H.state = s; H.error = e; tell(); };
function onEEG(e) {
  const v = e.target.value, p = packet(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)); if (!p) return;
  // A lost packet would bend the waveform, so the buffer starts again after a gap.
  if (last >= 0 && ((p.n - last) & 0xffff) !== 1) { bufL = []; bufR = []; } last = p.n;
  bufL.push(...p.l); bufR.push(...p.r); if (bufL.length > N) { bufL = bufL.slice(-N); bufR = bufR.slice(-N); } eegAt = Date.now();
}
const onHR = e => { const v = e.target.value; if (v.byteLength) { H.hr = v.getUint8(0); hrAt = Date.now(); } };
// Once a second: one pulse value and one set of band shares, or an honest gap.
function second() {
  const now = Date.now(), hr = now - hrAt < 2500 && H.hr > 30 && H.hr < 220 ? H.hr : 0; let b = null;
  if (now - eegAt < 1500 && bufL.length >= N) { const s = [bands(bufL), bands(bufR)].filter(Boolean); if (s.length) { b = {}; for (const [k] of BANDS5) b[k] = s.reduce((t, q) => t + q[k], 0) / s.length; } }
  H.good = !!hr && !!b;
  if (log) { const want = Math.floor((now - log.t0 - log.off) / 1000); if (!log.paused) while (log.hr.length < want) { const live = log.hr.length === want - 1; log.hr.push(live ? hr : 0); for (const [k] of BANDS5) log[k].push(live && b ? +b[k].toFixed(2) : 0); } }
  tell();
}
async function open() {
  const g = await dev.gatt.connect(), svc = n => g.getPrimaryService(U(n)), ch = async (s, n) => (await svc(s)).getCharacteristic(U(n));
  const listen = async (s, n, f) => { const c = await ch(s, n); await c.startNotifications(); c.addEventListener('characteristicvaluechanged', f); };
  cmd = await ch('20', '21'); await listen('30', '32', () => {}); // contact detection has to be on, or no brain data is sent
  await listen('30', '31', onEEG); await listen('50', '51', onHR); last = -1; bufL = []; bufR = [];
  await cmd.writeValue(new Uint8Array([5])); clearInterval(clock); clock = setInterval(second, 1000); set('on');
}
async function dropped() {
  cmd = null; H.good = false; if (!wanted) return set('off'); set('lost');
  for (let i = 0; i < 6 && wanted; i++) { await new Promise(r => setTimeout(r, 1500 * (i + 1))); try { if (wanted) await open(); return; } catch {} }
  if (wanted && H.state !== 'on') set('off', 'The headset disconnected.');
}
H.can = () => !!root.navigator?.bluetooth?.requestDevice;
H.connect = async () => {
  if (!H.can()) return false; set('looking');
  try { dev = await root.navigator.bluetooth.requestDevice({ filters: [{ services: [U('10')] }, { namePrefix: 'Flowtime' }], optionalServices: ['10', '20', '30', '50'].map(U) }); wanted = true; dev.addEventListener('gattserverdisconnected', dropped); set('joining'); await open(); return true; }
  catch (e) { wanted = false; try { dev?.gatt?.disconnect(); } catch {} set('off', e?.name === 'NotFoundError' ? 'No headset was chosen. Turn it on, close the Flowtime app and try again.' : e?.name === 'SecurityError' ? 'This page is not allowed to use Bluetooth.' : 'The headset did not answer. Close the Flowtime app, then try again.'); return false; }
};
H.disconnect = async () => { wanted = false; clearInterval(clock); try { await cmd?.writeValue(new Uint8Array([6])); } catch {} try { dev?.gatt?.disconnect(); } catch {} H.good = false; H.hr = 0; set('off'); };
H.begin = () => { if (H.state !== 'on') return false; log = { t0: Date.now(), off: 0, hr: [], alpha: [], beta: [], theta: [], delta: [], gamma: [] }; return H.recording = true; };
H.pause = on => { if (!log) return; if (on && !log.paused) log.paused = Date.now(); else if (!on && log.paused) { log.off += Date.now() - log.paused; log.paused = 0; } };
// Hands the recording over in the same shape as a Flowtime export row, so both go through one analysis.
H.end = () => { const L = log; log = null; H.recording = false; if (!L) return null; const keys = ['hr', ...BANDS5.map(b => b[0])]; return { row: keys.map(k => JSON.stringify(L[k])), map: Object.fromEntries(keys.map((k, i) => [k, i])), min: L.hr.length / 60 }; };
root.HEADSET = H; if (typeof module !== 'undefined') module.exports = { packet, bands, fft };
})(typeof window !== 'undefined' ? window : globalThis);
