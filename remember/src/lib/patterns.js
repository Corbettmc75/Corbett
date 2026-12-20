// Emotional / belief pattern detection and weekly summaries.
// Detection is a simple, transparent keyword match — a gentle mirror, not a diagnosis.

export const EMOTIONS = [
  'anger', 'fear', 'anxiety', 'sadness', 'jealousy', 'insecurity', 'judgment', 'defensiveness',
  'shame', 'guilt', 'hurt', 'overwhelm', 'loneliness', 'resentment', 'frustration',
  'grief', 'irritation', 'envy', 'disappointment', 'confusion', 'numbness',
];

export const PATTERNS = [
  {
    id: 'rejection', label: 'Fear of rejection',
    keywords: ["don't like me", 'dont like me', "doesn't like me", 'doesnt like me', 'ignored', 'ignore me', 'ignoring me', 'left out', 'excluded',
      'rejected', 'rejection', 'not invited', "didn't invite", "didn't reply", "didn't respond", 'no reply', 'left on read', 'unwanted',
      "don't belong", 'dont belong', 'not welcome', 'laughed at', 'they hate me', 'hates me', 'dislike me', 'turned me down', 'snubbed', 'cold shoulder'],
    insight: 'Part of you is scanning for signs that you are unwanted. Underneath is a tender wish to belong — a wish that is natural, and that no single reaction from another person can grant or take away.',
    practice: 'When you notice it, place a hand on your chest and say silently: "I belong here, even now." Then look for one piece of evidence that the story might be incomplete.',
  },
  {
    id: 'control', label: 'Need for control',
    keywords: ['have to', 'has to', 'need to make', 'make them', 'make sure', 'should', 'shouldn\'t', 'must', 'supposed to', 'my way', 'fix it', 'fix them',
      'manage', 'plan', 'won\'t listen', 'wont listen', 'out of control', 'can\'t stand', 'uncertain', 'what if', 'right way', 'force', 'control'],
    insight: 'The mind grips harder when something feels uncertain. Control is often fear wearing a practical outfit — an attempt to feel safe by managing what was never fully yours to manage.',
    practice: 'Make two short lists: "Mine to do" and "Not mine to do." Take one small action from the first list and consciously open your hands to the second.',
  },
  {
    id: 'defensiveness', label: 'Defensiveness',
    keywords: ['defend', 'defending', 'defensive', 'attacked', 'attacking me', 'criticized', 'criticised', 'blamed', 'blame me', 'not my fault', "wasn't my fault",
      'how dare', 'prove', 'proved', 'i was right', 'they were wrong', 'accused', 'unfair', 'justify', 'explain myself', 'misunderstood', 'called me out'],
    insight: 'Defensiveness protects an image of yourself that feels threatened. What you are really defending is usually your worth — and your worth was never actually on trial.',
    practice: 'Next time you feel the urge to defend, pause for one breath and ask: "Is there one percent of this that could be true?" Let that small part in, without collapsing.',
  },
  {
    id: 'abandonment', label: 'Fear of abandonment',
    keywords: ['leave me', 'leaving me', 'left me', 'abandon', 'abandoned', 'alone', 'lose them', 'losing them', 'pulling away', 'distant', 'going to leave',
      'replace me', 'replaced', 'won\'t come back', 'without me', 'need them', 'can\'t lose', 'drifting', 'moving on', 'forgotten', 'on my own'],
    insight: 'A younger part of you may be afraid of being left. That fear is asking for reassurance — and some of that reassurance can come from you, from the awareness that stays with you always.',
    practice: 'Speak to the frightened part directly: "I am not leaving you." Then reach out to one safe person, from connection rather than panic.',
  },
  {
    id: 'judgment', label: 'Judgment',
    keywords: ['stupid', 'idiot', 'lazy', 'selfish', 'rude', 'ridiculous', 'pathetic', 'annoying', 'disgusting', 'incompetent', 'should know better', 'who does',
      'always does', 'never does', 'typical', 'so wrong', 'can\'t believe they', 'judge', 'judging', 'judged', 'better than', 'worse than', 'terrible person'],
    insight: 'Judgment creates distance and a brief feeling of safety or superiority. Often it points at something we have disowned in ourselves, or a value of ours that feels unprotected.',
    practice: 'Ask: "Where have I done some version of this?" Then name the value underneath the judgment, and act on that value yourself today.',
  },
  {
    id: 'guilt', label: 'Guilt',
    keywords: ['my fault', 'i should have', "i shouldn't have", 'guilty', 'guilt', 'i\'m sorry', 'i let them down', 'let down', 'i messed up', 'i hurt',
      'blame myself', 'i caused', 'i ruined', 'regret', 'owe them', 'bad person', 'i failed them'],
    insight: 'Guilt can be a useful signal that you want to repair something. It becomes heavy when it turns into self-punishment instead of guidance toward a kind, concrete action.',
    practice: 'Separate the action from your identity: "I did something I regret; I am not a bad person." If repair is possible, choose one small, honest step.',
  },
  {
    id: 'shame', label: 'Shame',
    keywords: ['i\'m worthless', 'worthless', 'not good enough', 'i\'m a failure', 'failure', 'embarrassed', 'humiliated', 'ashamed', 'shame', 'disgusted with myself',
      'hate myself', 'something wrong with me', 'broken', 'unlovable', 'i\'m stupid', 'i\'m so stupid', 'pathetic', 'exposed', 'loser'],
    insight: 'Shame says "I am bad" rather than "I did something." It thrives in hiding. Witnessed gently, it loosens — because the one who is aware of the shame is not made of it.',
    practice: 'Say to yourself what you would say to a dear friend in the same moment. If you can, share it with one trusted person — shame softens when it is seen with kindness.',
  },
  {
    id: 'scarcity', label: 'Scarcity',
    keywords: ['not enough', 'never enough', 'run out', 'running out', 'too late', 'missed out', 'missing out', 'fomo', 'they have', 'i don\'t have', 'lack',
      'can\'t afford', 'no time', 'falling behind', 'behind', 'only one', 'last chance', 'take it from me', 'took my', 'compete', 'competition'],
    insight: 'Scarcity is the belief that there is not enough — love, time, money, opportunity — and that someone else\'s gain must be your loss. It narrows attention and makes the heart contract.',
    practice: 'Name three things that are already enough right now. Then do one small generous act — generosity quietly teaches the nervous system that there is room.',
  },
  {
    id: 'validation', label: 'Seeking external validation',
    keywords: ['what will people think', 'what will they think', 'what they think', 'approval', 'approve', 'likes', 'impress', 'noticed me', 'notice me', 'recognition',
      'appreciated', 'unappreciated', 'no one noticed', 'nobody noticed', 'praise', 'look bad', 'look stupid', 'prove myself', 'prove', 'respect me', 'credit'],
    insight: 'When worth feels like it lives in other people\'s eyes, every interaction becomes a test. Appreciation is lovely; it simply cannot be the foundation you stand on.',
    practice: 'Before acting today, ask: "Would I still do this if no one ever knew?" Then offer yourself the acknowledgment you were hoping to receive.',
  },
  {
    id: 'surrender', label: 'Difficulty surrendering',
    keywords: ['can\'t let go', 'cant let go', 'won\'t let go', 'hold on', 'holding on', 'it should be', 'it shouldn\'t be', 'why me', 'not fair', 'unfair', 'resist',
      'fighting it', 'won\'t accept', 'can\'t accept', 'refuse to', 'keep thinking', 'can\'t stop thinking', 'replaying', 'over and over', 'stuck'],
    insight: 'Arguing with what has already happened keeps the pain circulating. Surrender is not giving up or approving — it is ceasing to fight reality so you can respond to it wisely.',
    practice: 'Say softly: "This is what is happening right now." Breathe out slowly, and ask: "Given that this is so, what is the next loving step?"',
  },
];

const BY_ID = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));

const norm = (s) => ' ' + String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RE_CACHE = new Map();
function kwRe(kw) {
  let re = RE_CACHE.get(kw);
  if (!re) {
    const k = norm(kw).trim();
    // word-ish boundary at start; allow simple suffixes (e.g. "judge" → "judged", "judging")
    re = new RegExp(`(^|[^a-z0-9'])${escapeRe(k)}(s|es|ed|d|ing)?(?=[^a-z0-9']|$)`);
    RE_CACHE.set(kw, re);
  }
  return re;
}

/** Detect pattern ids in free text. Case-insensitive, word-ish matching. */
export function detectPatterns(text) {
  const t = norm(text);
  if (t.trim().length < 2) return [];
  const scored = [];
  for (const p of PATTERNS) {
    let n = 0;
    for (const kw of p.keywords) if (kwRe(kw).test(t)) n++;
    if (n) scored.push([p.id, n]);
  }
  return scored.sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

export function patternLabel(id) { return BY_ID[id]?.label || id; }
export function patternById(id) { return BY_ID[id] || null; }

const TEXT_KEYS = ['title', 'trigger', 'thought', 'emotion', 'belief', 'fear', 'attachment', 'response', 'lesson', 'loving', 'notes'];
export function entryText(e) { return TEXT_KEYS.map((k) => e?.[k]).filter(Boolean).join('. '); }
export function entryPatterns(e) {
  if (Array.isArray(e?.patterns) && e.patterns.length) return e.patterns;
  return detectPatterns(entryText(e));
}

export function startOfThisWeekMonday(now = new Date()) {
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  const dow = (d.getDay() + 6) % 7; // Mon = 0
  d.setDate(d.getDate() - dow);
  return d;
}

const avg = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);
const isNum = (v) => typeof v === 'number' && !Number.isNaN(v);

function splitEmotions(s) {
  return String(s || '').toLowerCase().split(/[,;/&]|\band\b|\n/).map((x) => x.trim()).filter((x) => x && x.length < 30);
}

/** Summarise one week (Mon–Sun) of journal entries and completions. */
export function weeklySummary({ journal = [], completions = [] } = {}, weekStart = startOfThisWeekMonday()) {
  const start = new Date(weekStart); start.setHours(0, 0, 0, 0);
  const end = new Date(start); end.setDate(end.getDate() + 7); end.setMilliseconds(-1);
  const inRange = (iso) => { const t = new Date(iso).getTime(); return t >= start.getTime() && t <= end.getTime(); };

  const entries = journal.filter((e) => e?.at && inRange(e.at));
  const comps = completions.filter((c) => c?.at && inRange(c.at));
  const minutes = comps.reduce((a, c) => a + (Number(c.minutes) || 0), 0);

  const emo = new Map(); const pat = new Map();
  for (const e of entries) {
    for (const x of splitEmotions(e.emotion)) emo.set(x, (emo.get(x) || 0) + 1);
    for (const p of entryPatterns(e)) pat.set(p, (pat.get(p) || 0) + 1);
  }
  const topEmotions = [...emo.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topPatterns = [...pat.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const befores = []; const afters = []; const shifts = [];
  const pairs = [
    ...entries.map((e) => [e.intensityBefore, e.intensityAfter]),
    ...comps.map((c) => [c.before, c.after]),
  ];
  for (const [b, a] of pairs) {
    if (isNum(b)) befores.push(b);
    if (isNum(a)) afters.push(a);
    if (isNum(b) && isNum(a)) shifts.push(b - a);
  }
  const avgBefore = avg(befores); const avgAfter = avg(afters); const avgShift = avg(shifts);

  // Reflection — built only from real data.
  const parts = [];
  if (!entries.length && !comps.length) {
    parts.push('There is nothing recorded for this week yet, and that is completely fine.');
    parts.push('Whenever you are ready, even a single 60-second pause is a meaningful beginning.');
  } else {
    const bits = [];
    if (comps.length) bits.push(`${comps.length} practice${comps.length === 1 ? '' : 's'}${minutes ? ` (about ${minutes} minute${minutes === 1 ? '' : 's'})` : ''}`);
    if (entries.length) bits.push(`${entries.length} journal entr${entries.length === 1 ? 'y' : 'ies'}`);
    parts.push(`This week you showed up for yourself with ${bits.join(' and ')}. Each one was a moment of choosing awareness.`);
    if (topEmotions.length) {
      const names = topEmotions.slice(0, 2).map(([n]) => n);
      parts.push(`${names.length > 1 ? `${cap(names[0])} and ${names[1]} came up most often` : `${cap(names[0])} came up most often`} — feelings worth meeting with curiosity rather than judgment.`);
    }
    if (topPatterns.length) parts.push(`The theme that appeared most was "${patternLabel(topPatterns[0][0]).toLowerCase()}".`);
    if (avgShift !== null && shifts.length) {
      parts.push(avgShift > 0
        ? `On average, intensity eased by ${avgShift} point${avgShift === 1 ? '' : 's'} after you paused.`
        : 'Intensity did not always ease after pausing — that is honest data, not failure. Simply noticing is the practice.');
    }
  }
  const little = (entries.length || comps.length) && entries.length + comps.length < 3;
  const reflection = parts.slice(0, little ? 3 : 4).join(' ') + (little ? ' There is only a little data so far, so hold these observations lightly.' : '');

  const top = topPatterns[0] ? BY_ID[topPatterns[0][0]] : null;
  const suggestion = top
    ? `For ${top.label.toLowerCase()}: ${top.practice}`
    : 'Try one 60-second reset the next time something stirs inside you: pause, breathe out slowly, and name what you feel.';

  return { range: { start, end }, entries: entries.length, practices: comps.length, minutes, topEmotions, topPatterns, avgBefore, avgAfter, avgShift, reflection, suggestion };
}

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }
