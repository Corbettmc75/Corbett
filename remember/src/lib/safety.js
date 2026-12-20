// Safety screening for free text. Conservative and transparent: keyword based,
// errs on the side of offering help. Never a diagnosis.

const CRISIS = [
  /\bkill(ing)? my ?self\b/, /\bsuicid/, /\bend (it all|my life|things)\b/, /\btake my (own )?life\b/, /\bwant(ed)? to die\b/,
  /\bwish i (was|were) dead\b/, /\bbetter off (dead|without me)\b/, /\bno reason to live\b/, /\bdon'?t want to (be alive|live|exist|wake up)\b/,
  /\bhurt(ing)? my ?self\b/, /\bharm(ing)? my ?self\b/, /\bself[- ]?harm/, /\bcut(ting)? my ?self\b/, /\boverdose\b/, /\bcan'?t go on\b/,
  /\bnot worth living\b/, /\bdisappear forever\b/,
];
const DANGER = [
  /\b(he|she|they|someone|partner|husband|wife|boyfriend|girlfriend|father|mother|dad|mom|parent|brother|sister) (hit|hits|beat|beats|keeps hitting) me\b/, /\b(punched|punches|slapped|slaps|kicked|kicks|choked|chokes|strangled|shoved) me\b/, /\bpushed me (down|over|into|against|to the)\b/,
  /\bthreat(en|ened|ening|ens) (me|to (kill|hurt|hit))\b/, /\b(going to|gonna|will) (kill|hurt) me\b/,
  /\bfollow(ed|ing|s) me (home|around|everywhere|to my|to work|in (a|my|the) car)\b/, /\bkeeps? following me\b/, /\bstalk(ed|ing|er|s)?\b/, /\babus(e|ed|ive|er|ing)\b/, /\bdomestic violence\b/, /\bafraid (for my life|to go home)\b/,
  /\bnot safe\b/, /\bunsafe\b/, /\bweapon\b/, /\bgun\b/, /\bknife\b/, /\brap(e|ed)\b/, /\bsexual(ly)? assault/, /\bforced me\b/,
  /\blocked me (in|out)\b/, /\bwon'?t let me leave\b/, /\bviolen(t|ce)\b/,
];
const BOUNDARY = [
  /\byell(ed|s|ing)? at me\b/, /\bscream(ed|s|ing)? at me\b/, /\bshout(ed|s|ing)? at me\b/, /\bbelittl/, /\bhumiliat(ed|es|ing) me\b/,
  /\bmanipulat/, /\bgaslight/, /\bcontrol(s|led|ling)? me\b/, /\b(is|are|so|very|really) controlling\b/, /\bdisrespect/, /\binsult(ed|s|ing)? me\b/,
  /\bput(s)? me down\b/, /\bcall(s|ed)? me (names|stupid|worthless|an idiot|crazy)\b/, /\bmock(ed|s|ing) me\b/, /\bthreaten(s|ed)? to leave\b/,
  /\bsilent treatment\b/, /\bwon'?t let me\b/, /\bcheck(s|ed)? my phone\b/, /\bkeeps? (doing|saying) (this|it)\b/, /\bagain and again\b/,
  /\bevery time\b.*\b(yell|insult|ignore|criticiz|mock)/, /\bguilt[- ]?trip/, /\bpressur(ed|es|ing) me\b/, /\bdemean/, /\btoxic\b/, /\bbull(y|ied|ying)\b/,
];

const EMERGENCY = { label: 'Your local emergency number', detail: 'If you are in immediate danger, call now (911 in the US, 112 in the EU, 999 in the UK).', href: 'tel:911' };

export function assessSafety(text) {
  const t = String(text || '').toLowerCase().replace(/[’‘]/g, "'");
  if (t.trim().length < 3) return { level: 'none', title: '', message: '', resources: [] };
  const hit = (list) => list.some((re) => re.test(t));

  if (hit(CRISIS)) {
    return {
      level: 'crisis',
      title: 'You matter, and you do not have to carry this alone',
      message: 'It sounds like you may be in a great deal of pain, perhaps thinking about hurting yourself or not wanting to be here. Please reach out to a real person right now — you deserve immediate, human support. This app is not enough for this moment, and that is not a failure on your part.',
      resources: [
        { label: '988 Suicide & Crisis Lifeline (US)', detail: 'Call or text 988 — free, confidential, 24/7.', href: 'tel:988' },
        { label: 'Text 988', detail: 'If speaking is hard, send a text instead.', href: 'sms:988' },
        EMERGENCY,
        { label: 'Outside the US', detail: 'Find a free helpline in your country at findahelpline.com', href: 'https://findahelpline.com' },
      ],
    };
  }
  if (hit(DANGER)) {
    return {
      level: 'danger',
      title: 'Your safety comes first',
      message: 'What you describe may involve threats, violence or abuse. Awareness practice is not a substitute for getting safe. You did not cause this and you do not deserve it. If you are in danger, please move to a safe place and reach out for help.',
      resources: [
        EMERGENCY,
        { label: 'National Domestic Violence Hotline (US)', detail: 'Call 1-800-799-7233 or text START to 88788 — confidential, 24/7.', href: 'tel:18007997233' },
        { label: 'Outside the US', detail: 'Find local support at findahelpline.com', href: 'https://findahelpline.com' },
      ],
    };
  }
  if (hit(BOUNDARY)) {
    return {
      level: 'boundary',
      title: 'Love includes healthy boundaries',
      message: 'Being yelled at, belittled, controlled or manipulated is never something you deserve. Inner work is about your own freedom — it never asks you to tolerate mistreatment. Loving awareness can sit right alongside a clear "no", distance, or asking for support.',
      resources: [
        { label: 'If this is an ongoing pattern', detail: 'Consider talking with a trusted friend, counselor or the National Domestic Violence Hotline (US) at 1-800-799-7233.', href: 'tel:18007997233' },
      ],
    };
  }
  return { level: 'none', title: '', message: '', resources: [] };
}
