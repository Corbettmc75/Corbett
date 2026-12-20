// Procedural SVG artwork that complements the painted (Gemini) art where no image exists yet.
// Same universe: midnight blue, luminous gold, soft glows, hair-thin sacred geometry.
import './emblems.css';

const TAU = Math.PI * 2;

/** Companion emblems — abstract light symbols, never faces. Drawn in the guide's color on a glowing orb. */
export function CompanionEmblem({ id, color = '#e8c77a' }) {
  const ink = '#fffaf0';
  return (
    <svg className="em" viewBox="-50 -50 100 100" aria-hidden="true">
      <defs>
        <radialGradient id={`em-core-${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor={color} stopOpacity="0.95" />
          <stop offset="1" stopColor={color} stopOpacity="0.35" />
        </radialGradient>
        <filter id={`em-glow-${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" /></filter>
      </defs>
      <circle r="44" fill={`url(#em-core-${id})`} />
      <circle r="44" fill="none" stroke="#e8c77a" strokeOpacity="0.7" strokeWidth="1.2" />
      <g stroke={ink} fill="none" strokeLinecap="round">{EMBLEM[id]?.(ink, color, id)}</g>
    </svg>
  );
}

const EMBLEM = {
  // The witness: still centre, quiet concentric rings, one slowly turning ring.
  observer: (ink) => (
    <>
      <circle r="30" strokeOpacity="0.35" strokeWidth="0.8" />
      <g className="em-spin-slow"><circle r="22" strokeOpacity="0.6" strokeWidth="1" strokeDasharray="2 5" /></g>
      <circle r="13" strokeOpacity="0.85" strokeWidth="1.4" />
      <circle r="5" fill={ink} stroke="none" className="em-pulse" />
    </>
  ),
  // Tenderness: six petals of light opening around a small heart.
  healer: (ink) => (
    <>
      <g className="em-bloom">
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse key={i} rx="8" ry="20" cy="-14" transform={`rotate(${i * 60})`} strokeOpacity="0.55" strokeWidth="1" />
        ))}
      </g>
      <path d="M0 9 C-9 2 -9 -6 -4 -7 C-1.5 -7.5 0 -5 0 -4 C0 -5 1.5 -7.5 4 -7 C9 -6 9 2 0 9Z" fill={ink} stroke="none" className="em-pulse" />
    </>
  ),
  // Inquiry: a prism turning a single beam into gentle rays.
  questioner: (ink) => (
    <>
      <path d="M-34 4 L-8 0" strokeOpacity="0.9" strokeWidth="1.6" />
      <path d="M-11 16 L0 -17 L11 16 Z" strokeOpacity="0.95" strokeWidth="1.4" fill={ink} fillOpacity="0.18" />
      <g className="em-rays">
        {[-14, -5, 4, 13].map((dy, i) => <path key={i} d={`M8 1 L34 ${dy}`} strokeOpacity={0.4 + i * 0.12} strokeWidth="1" />)}
      </g>
    </>
  ),
  // Unity holding polarity: countless points spiralling into one bright centre (golden angle).
  one: (ink) => (
    <>
      <g className="em-spin-slow">
        {Array.from({ length: 64 }, (_, i) => {
          const r = 3.6 * Math.sqrt(i + 1); const a = i * 2.39996;
          return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={0.6 + (i % 5) * 0.12} fill={ink} fillOpacity={0.35 + (1 - i / 64) * 0.6} stroke="none" />;
        })}
      </g>
      <path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill={ink} stroke="none" className="em-pulse" />
    </>
  ),
  // Grounding: a stable triangle where four coloured threads of the other guides weave together.
  integrator: (ink) => (
    <>
      {[['#8fd3d0', -36, -10], ['#e9a3a0', 36, -10], ['#b6a6f2', -30, 26], ['#e8c77a', 30, 26]].map(([c, x, y], i) => (
        <path key={i} d={`M${x} ${y} Q${x / 3} ${y / 3 + 6} 0 2`} stroke={c} strokeOpacity="0.95" strokeWidth="1.6" className="em-thread" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
      <path d="M0 -18 L17 12 L-17 12 Z" strokeOpacity="0.95" strokeWidth="1.5" fill={ink} fillOpacity="0.16" />
      <circle cy="2" r="3.2" fill={ink} stroke="none" className="em-pulse" />
    </>
  ),
};

/** Procedural cover art for meditations that have no painted cover yet. Fills its box (object-fit: cover feel). */
export function ProceduralCover({ visual }) {
  const motif = COVER[visual] || COVER.sphere;
  return (
    <svg className="em-cover" viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="pcSky" cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor="#1e2a6b" /><stop offset="0.55" stopColor="#0b1435" /><stop offset="1" stopColor="#03061a" />
        </radialGradient>
        <radialGradient id="pcGlowGold"><stop offset="0" stopColor="#fff8e1" /><stop offset="0.3" stopColor="#f6dfa4" stopOpacity="0.8" /><stop offset="1" stopColor="#e8c77a" stopOpacity="0" /></radialGradient>
        <radialGradient id="pcGlowRose"><stop offset="0" stopColor="#fff2ee" /><stop offset="0.35" stopColor="#e9a3a0" stopOpacity="0.75" /><stop offset="1" stopColor="#e9a3a0" stopOpacity="0" /></radialGradient>
        <radialGradient id="pcGlowTeal"><stop offset="0" stopColor="#f0fffc" /><stop offset="0.35" stopColor="#8fd3d0" stopOpacity="0.7" /><stop offset="1" stopColor="#8fd3d0" stopOpacity="0" /></radialGradient>
        <filter id="pcBlur"><feGaussianBlur stdDeviation="2" /></filter>
      </defs>
      <rect width="300" height="170" fill="url(#pcSky)" />
      {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#f7f3ea" opacity={0.25 + (i % 4) * 0.15} />)}
      <g fill="none" stroke="#b8913f" strokeOpacity="0.22" strokeWidth="0.5">
        <circle cx="150" cy="78" r="58" />
        {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={150 + Math.cos((i * TAU) / 6) * 29} cy={78 + Math.sin((i * TAU) / 6) * 29} r="29" />)}
      </g>
      {motif}
    </svg>
  );
}

const STARS = Array.from({ length: 26 }, (_, i) => [(i * 97) % 300, (i * 53) % 120, 0.4 + (i % 3) * 0.35]);

const COVER = {
  sphere: <circle cx="150" cy="78" r="40" fill="url(#pcGlowGold)" />,
  // Falling in Love with Love: a blooming rose-gold heart of light radiating gentle waves.
  heart: (
    <g>
      {[54, 70, 88].map((r, i) => <circle key={r} cx="150" cy="80" r={r} fill="none" stroke="#e9a3a0" strokeOpacity={0.28 - i * 0.07} strokeWidth="0.8" />)}
      <circle cx="150" cy="80" r="46" fill="url(#pcGlowRose)" />
      <path d="M150 104 C128 90 124 74 134 67 C141 62 148 66 150 72 C152 66 159 62 166 67 C176 74 172 90 150 104Z" fill="#fff2ee" fillOpacity="0.9" filter="url(#pcBlur)" />
      <path d="M150 104 C128 90 124 74 134 67 C141 62 148 66 150 72 C152 66 159 62 166 67 C176 74 172 90 150 104Z" fill="#ffe4dc" />
    </g>
  ),
  // Releasing the Need to Be Right: two whole circles overlapping; the vesica between them glows gold.
  right: (
    <g>
      <circle cx="132" cy="80" r="34" fill="url(#pcGlowTeal)" opacity="0.8" />
      <circle cx="168" cy="80" r="34" fill="url(#pcGlowRose)" opacity="0.8" />
      <circle cx="132" cy="80" r="34" fill="none" stroke="#8fd3d0" strokeOpacity="0.8" strokeWidth="1" />
      <circle cx="168" cy="80" r="34" fill="none" stroke="#e9a3a0" strokeOpacity="0.8" strokeWidth="1" />
      <path d="M150 51.5 A34 34 0 0 1 150 108.5 A34 34 0 0 1 150 51.5Z" fill="#f6dfa4" fillOpacity="0.85" filter="url(#pcBlur)" />
    </g>
  ),
  // Resting in Awareness: still water reflecting a soft moon, one slow ripple.
  rest: (
    <g>
      <circle cx="150" cy="52" r="30" fill="url(#pcGlowGold)" />
      <rect x="0" y="100" width="300" height="70" fill="#060b22" opacity="0.75" />
      <line x1="0" y1="100" x2="300" y2="100" stroke="#f6dfa4" strokeOpacity="0.35" strokeWidth="0.6" />
      <ellipse cx="150" cy="122" rx="9" ry="26" fill="url(#pcGlowGold)" opacity="0.55" />
      {[22, 48, 80].map((rx, i) => <ellipse key={rx} cx="150" cy="124" rx={rx} ry={rx * 0.16} fill="none" stroke="#8fd3d0" strokeOpacity={0.5 - i * 0.13} strokeWidth="0.7" />)}
    </g>
  ),
};
