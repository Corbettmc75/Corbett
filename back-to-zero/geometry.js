// The living geometry behind the header. A spiral lattice (the way seeds pack in a sunflower) drifts outward from
// the dial. As a sit goes on, --settle rises from 0 to 1: the drift slows, colour sinks, and the centre goes still.
// It never pulses at breathing speed, so it cannot pace the breath and skew the readings.
for (const head of document.querySelectorAll('header')) {
const cv = head.querySelector('.geo'), gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
const FS = `precision highp float;
uniform vec2 res, c; uniform float t, settle, R, veil;
const float TAU = 6.2831853;
vec3 pal(float x){ x = fract(x) * 4.;
  vec3 a = vec3(.02,.30,.24), b = vec3(.10,.72,.56), d = vec3(.93,.36,.22), e = vec3(.55,.13,.50);
  float s = smoothstep(0.,1.,fract(x));
  return x < 1. ? mix(a,b,s) : x < 2. ? mix(b,d,s) : x < 3. ? mix(d,e,s) : mix(e,a,s); }
void main(){
  vec2 p = (gl_FragCoord.xy - c) / R;
  float r = length(p), a = atan(p.y, p.x), L = log(r + .06);
  // slow, wide bends keep the lattice liquid
  float w = (.22 * sin(3. * a + 1.7 * L - t * .11) + .16 * sin(2. * a - 2.6 * L + t * .083)) * (1. - .75 * settle);
  float z = L * 1.55 + w - t * .045, tw = .55 * L + .10 * sin(t * .05);
  float u = (8. * (a + tw)) / TAU + z * 1.35, v = (-8. * (a + tw)) / TAU + z * 1.35;
  vec2 q = fract(vec2(u, v)) - .5, id = vec2(u, v) - q;
  float px = 14. / (R * max(r, .12)) ;
  float d = length(q), dm = max(abs(q.x), abs(q.y));
  float hue = .11 * (id.x + id.y) + .10 * sin(a * 2. + t * .06) + t * .008;
  vec3 col = pal(hue) * .20 * smoothstep(.75, .1, d);
  // feathered eye in every cell
  float ring = .5 + .5 * cos(d * 38. - t * .22);
  ring = smoothstep(.55 - px, .98, ring) * smoothstep(.47, .30, d);
  col += pal(hue + .22 + d * .9) * ring * .85;
  col += pal(hue + .5) * smoothstep(.10 + px, .02, d) * .9;
  // vines along the cell walls
  float wall = smoothstep(.055 + px, 0., .5 - dm);
  col += pal(hue + .75) * wall * .55;
  // fine petals over the top, turning the other way
  float pet = abs(sin(6. * a - 2.2 * L + w * 2. + t * .035)) * abs(cos(6. * a + 2.2 * L - w - t * .028));
  col += pal(.35 + L * .16 - t * .01) * smoothstep(.09, .0, abs(pet - .42)) * .22;
  col *= .75 + .25 * sin(L * 3. - t * .07);
  float still = mix(.95, 1.7, settle);
  col *= smoothstep(still * .8, still * 1.45, r) * exp(-max(r - 2.2, 0.) * .18);
  col += vec3(.10,.42,.34) * exp(-abs(r - still * 1.02) * 9.) * .35;
  col *= mix(1.25, .45, settle);
  vec2 s = gl_FragCoord.xy / res;
  float shade = veil > 1.5 ? smoothstep(.34, .66, s.y) : veil > .5 ? smoothstep(.20, .74, s.x) : smoothstep(.72, .38, s.y);
  col *= mix(.10, 1., shade) ;
  gl_FragColor = vec4(vec3(.022,.040,.040) + col, 1.);
}`;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
let prog, U = {}, seen = true, last = 0, clockT = 40, settle = 0, raf = 0;
const build = () => { const mk = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(prog, x); };
  prog = gl.createProgram(); mk(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'); mk(gl.FRAGMENT_SHADER, FS); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  for (const n of ['res', 'c', 't', 'settle', 'R', 'veil']) U[n] = gl.getUniformLocation(prog, n); };
const draw = () => { const b = (head.id === 'ah' ? cv : head).getBoundingClientRect(); if (!b.width) return; const k = Math.min(1.5, devicePixelRatio || 1, 1300 / b.width), W = Math.round(b.width * k), H = Math.round(b.height * k);
  if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  const e = head.querySelector('.dial, .ring, .clouds12, .wheel')?.getBoundingClientRect(), wide = b.width > 760, on = e && e.width;
  gl.uniform2f(U.res, W, H); gl.uniform2f(U.c, (on ? e.left + e.width / 2 - b.left : b.width * .8) * k, H - (on ? e.top + e.height / 2 - b.top : b.height / 2) * k);
  gl.uniform1f(U.R, (on ? e.width / 2 : 90) * k); gl.uniform1f(U.t, clockT); gl.uniform1f(U.settle, settle); gl.uniform1f(U.veil, head.id === 'ah' ? 2 : wide ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const loop = now => { raf = requestAnimationFrame(loop); if (now - last < 32) return; const dt = Math.min(.1, (now - last) / 1000); last = now;
  const goal = +(head.style.getPropertyValue('--settle') || 0); settle += (goal - settle) * Math.min(1, dt * .6); clockT += dt * (1 - .8 * settle); draw(); };
const wakeUp = () => { cancelAnimationFrame(raf); if (!prog || document.hidden || !seen) return; if (calm.matches) draw(); else raf = requestAnimationFrame(loop); };
if (gl) try { build(); new IntersectionObserver(([e]) => { seen = e.isIntersecting; wakeUp(); }).observe(head); new ResizeObserver(() => { draw(); }).observe(head);
  document.addEventListener('visibilitychange', wakeUp); calm.addEventListener('change', wakeUp);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); prog = null; }); cv.addEventListener('webglcontextrestored', () => { build(); wakeUp(); });
} catch (e) { console.error(e); cv.remove(); } else cv.remove();
}
