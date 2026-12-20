// Painted artwork (generated with Gemini from design/REMEMBER-Gemini-Visual-Brief.md).
// Any asset not listed here falls back to the code-drawn visual, so new art can be added one file at a time.
const A = (p) => `${import.meta.env.BASE_URL}art/${p}`;

/** Meditation cover art by meditation id (MED-01 … MED-07 so far). */
export const MED_COVER = {
  remembering: A('meditation/med-01_remembering@cover.webp'),
  ocean: A('meditation/med-02_ocean@cover.webp'),
  'loving-thought': A('meditation/med-03_loving-thought@cover.webp'),
  'releasing-resistance': A('meditation/med-04_releasing-resistance@cover.webp'),
  'surrendering-control': A('meditation/med-05_surrendering-control@cover.webp'),
  'forgiving-myself': A('meditation/med-06_forgiving-myself@cover.webp'),
  oneness: A('meditation/med-07_oneness@cover.webp'),
};

/** Onboarding page backdrops by page index (OB-01 … OB-04). */
export const ONBOARD_ART = [
  A('onboarding/ob-01_welcome.webp'),
  A('onboarding/ob-02_awareness.webp'),
  A('onboarding/ob-03_four-responses.webp'),
  A('onboarding/ob-04_sanctuary.webp'),
];

// Painted thought-forms for the Consciousness Simulator (keyed from green / black backgrounds)
export const SIM_ART = {
  neutral: A('sim/sim-03_thought-neutral.webp'),
  attach: A('sim/sim-04_thought-attach.webp'),
  resist: A('sim/sim-05_thought-resist.webp'),
  observe: A('sim/sim-06_thought-observe.webp'),
  love: A('sim/sim-07_thought-love.webp'),
  corona: A('sphere/sph-02_corona.webp'),
};
export const FA_CLOUD = A('fiveas/fa-01_thought-cloud.webp');
export const BG_SKY = A('bg/bg-01_celestial-base.webp');
export const REMEMBER_BG = A('bg/ld-04_remember-bg.webp');
