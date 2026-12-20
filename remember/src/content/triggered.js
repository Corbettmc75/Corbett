// "I'm Triggered" — question bank, adaptive sequencing and compassionate reflection.
// All logic is local and rule-based so it works instantly and offline.
import { detectPatterns, patternLabel, patternById } from '../lib/patterns.js';
import { assessSafety } from '../lib/safety.js';

export const BODY_AREAS = ['chest', 'throat', 'stomach', 'jaw', 'shoulders', 'head', 'hands', 'everywhere'];

export const THOUGHT_KINDS = [
  { value: 'fact', label: 'A fact', line: 'Something that actually happened and could be verified by anyone present.' },
  { value: 'interpretation', label: 'An interpretation', line: 'A meaning my mind added about why it happened or what it says about me.' },
  { value: 'prediction', label: 'A prediction', line: 'A story about what will happen next. It has not happened yet.' },
];

// ---- Emotion families ---------------------------------------------------
const FAMILIES = {
  jealousy: /jealous|envy|envious|covet/,
  anger: /anger|angry|mad\b|rage|furious|irritat|annoy|frustrat|resent|bitter/,
  fear: /fear|afraid|scared|anx|worr|panic|nervous|overwhelm|dread|terrif|uneasy/,
  judgment: /judg|contempt|disgust|superior/,
  insecurity: /insecur|inadequa|not enough|unworthy|small|inferior|doubt/,
  defensiveness: /defens|attacked|accused|criticiz|criticis/,
  shame: /shame|ashamed|humiliat|embarrass/,
  guilt: /guilt|regret|remorse/,
  sadness: /sad|hurt|grief|griev|lonel|disappoint|heartbroken|down|empty/,
  numb: /numb|nothing|fine|blank|don'?t know|confus/,
};
export function emotionFamilies(emotion) {
  const e = String(emotion || '').toLowerCase();
  return Object.keys(FAMILIES).filter((k) => FAMILIES[k].test(e));
}
const has = (answers, fam) => emotionFamilies(answers.emotion).includes(fam);

// ---- Base question bank (deep inquiry) ----------------------------------
const Q = {
  happened: { id: 'happened', prompt: 'What just happened?', hint: 'Just the events, as a camera would record them.', placeholder: 'They said… / I saw… / I read…' },
  thought: { id: 'thought', prompt: 'What thought arose?', hint: 'The exact words your mind said, even if they seem unfair or childish.', placeholder: 'The thought was…' },
  emotion: { id: 'emotion', type: 'emotion', prompt: 'What emotion am I experiencing?', hint: 'Name it to tame it. More than one is fine.' },
  body: { id: 'body', type: 'body', prompt: 'Where do I feel it in my body?', hint: 'Let your attention rest there for one breath, without trying to change it.' },
  belief: { id: 'belief', prompt: 'What am I believing right now?', hint: 'About me, about them, about how things should be.', placeholder: 'I believe that…' },
  losing: { id: 'losing', prompt: 'What am I afraid of losing?', hint: 'Respect, love, safety, control, an image of myself…', placeholder: 'I am afraid of losing…' },
  control: { id: 'control', prompt: 'What am I trying to control?', placeholder: 'I am trying to make… happen / not happen' },
  defending: { id: 'defending', prompt: 'What am I defending?', hint: 'An image, a position, a feeling of being right or good.', placeholder: 'I am defending…' },
  kind: { id: 'kind', type: 'kind', prompt: 'Is this thought a fact, an interpretation or a prediction?', hint: 'Look at the thought you wrote. Be honest — any answer is useful.' },
  understand: { id: 'understand', prompt: 'What might this feeling be asking me to understand?', hint: 'Imagine the feeling is a messenger, not an enemy.', placeholder: 'Perhaps it is asking me to…' },
  love: { id: 'love', type: 'love', prompt: 'What would love choose now?', hint: 'Love here includes kindness, honesty and healthy boundaries.', placeholder: 'Love would…' },
};

// Adaptive follow-ups
const A = {
  jealousy: { id: 'x_jealousy', prompt: 'What do I believe they have that I lack?', hint: 'Then ask gently: is it truly missing in me, or simply not yet expressed?', placeholder: 'They have… and I believe I don\'t' },
  anger: { id: 'x_anger', prompt: 'What boundary or value feels crossed?', hint: 'Anger often guards something that matters. Name what it is protecting.', placeholder: 'What matters to me here is…' },
  fear: { id: 'x_fear', prompt: 'What is actually happening right now, in this room?', hint: 'Feel your feet. Notice what you can see and hear. Describe only this moment.', placeholder: 'Right now, in this room…' },
  judgment: { id: 'x_judgment', prompt: 'Where have I done some version of this?', hint: 'Not to blame yourself — just to soften the separation.', placeholder: 'I have done this when…' },
  insecurity: { id: 'x_insecurity', prompt: 'Whose voice does this thought sound like?', hint: 'A parent, a teacher, an old relationship, the culture? It may not be your own.', placeholder: 'It sounds like…' },
  defensiveness: { id: 'x_defensiveness', prompt: 'What would I lose if they were partly right?', hint: 'Imagine letting one percent of it be true. What changes?', placeholder: 'If they were partly right, I would lose…' },
  shame: { id: 'x_shame', prompt: 'What would I say to a dear friend who felt this?', placeholder: 'I would tell them…' },
  guilt: { id: 'x_guilt', prompt: 'Is there a repair I can make, or a lesson I can keep?', hint: 'Guilt is useful as guidance and harmful as punishment.', placeholder: 'I could…' },
  sadness: { id: 'x_sadness', prompt: 'What does this sadness love or long for?', hint: 'Sadness often reveals what matters most.', placeholder: 'It longs for…' },
  prediction: { id: 'x_prediction', prompt: 'What else could happen?', hint: 'List at least two other possible outcomes, including a kind one.', placeholder: 'It could also…' },
  fact: { id: 'x_fact', prompt: 'Given that this is real, what is the wise action?', hint: 'Your concern is legitimate. Awareness does not mean pretending it is not real — it means responding from clarity rather than panic.', placeholder: 'The wise action is…' },
  interpretation: { id: 'x_interpretation', prompt: 'What is another way to read this?', hint: 'What might be true for them that has nothing to do with you?', placeholder: 'Another possibility is…' },
  grounding: { id: 'grounding', type: 'grounding', prompt: 'First, let\'s ground together', hint: 'The feeling is strong. There is no rush. Come back to your senses before going further.' },
};

const PATTERN_Q = {
  rejection: { id: 'p_rejection', prompt: 'If I already knew I belonged, how would I see this?', placeholder: 'I would see…' },
  control: { id: 'p_control', prompt: 'What part of this is genuinely mine to do, and what can I release?', placeholder: 'Mine to do… / I can release…' },
  abandonment: { id: 'p_abandonment', prompt: 'What does the frightened part of me need to hear right now?', placeholder: 'It needs to hear…' },
  scarcity: { id: 'p_scarcity', prompt: 'What is already enough in this moment?', placeholder: 'Right now, enough is…' },
  validation: { id: 'p_validation', prompt: 'If no one ever knew, what would I choose?', placeholder: 'I would choose…' },
  surrender: { id: 'p_surrender', prompt: 'What am I refusing to accept about what has already happened?', placeholder: 'I am refusing to accept…' },
  guilt: { id: 'p_guilt', prompt: 'Can I separate what I did from who I am?', placeholder: 'What I did… Who I am…' },
  shame: { id: 'p_shame', prompt: 'Can I let the one who is aware of this shame be kind to it?', placeholder: 'To the part that feels ashamed, I say…' },
};

/** All text the person has written, for pattern + safety checks. */
export function answersText(a = {}) {
  return Object.entries(a).filter(([k, v]) => typeof v === 'string' && !['kind', 'mode'].includes(k)).map(([, v]) => v).join('. ');
}

/**
 * Adaptive ordered question list for the deep inquiry, given answers so far.
 * Follow-ups are inserted right after the question that triggered them, so
 * earlier positions stay stable as the person moves forward.
 */
export function nextQuestions(answers = {}) {
  const list = [Q.happened, Q.thought, Q.emotion];
  const fams = emotionFamilies(answers.emotion);
  if ((answers.intensityBefore ?? 0) >= 8) list.push(A.grounding);
  const order = ['fear', 'anger', 'jealousy', 'judgment', 'insecurity', 'defensiveness', 'shame', 'guilt', 'sadness'];
  const emoQs = order.filter((f) => fams.includes(f)).slice(0, 2).map((f) => A[f]);
  list.push(...emoQs, Q.body, Q.belief);
  // Pattern-driven question (one, and only if not already covered by an emotion follow-up)
  const pats = detectPatterns([answers.happened, answers.thought, answers.belief].filter(Boolean).join('. '));
  const pq = pats.map((p) => PATTERN_Q[p]).find((q) => q && !(q.id === 'p_shame' && fams.includes('shame')) && !(q.id === 'p_guilt' && fams.includes('guilt')));
  if (pq && answers.belief) list.push(pq);
  list.push(Q.losing, Q.control, Q.defending, Q.kind);
  if (answers.kind && A[answers.kind]) list.push(A[answers.kind]);
  list.push(Q.understand, Q.love);
  return list;
}

// ---- Love-choice suggestions -------------------------------------------
const LOVE = {
  anger: ['Take three slow breaths before saying anything.', 'Name what matters to me calmly: "This is important to me because…"', 'Step away for ten minutes and return when my body has settled.'],
  fear: ['Feel my feet on the floor and breathe out slowly, twice as long as in.', 'Do the next small thing in front of me, and only that.', 'Tell one trusted person what I am afraid of.'],
  jealousy: ['Wish them well silently, even if I do not feel it yet.', 'Name one quality I admire in them that I could grow in myself.', 'Turn toward something in my own life I can nourish today.'],
  judgment: ['Soften my gaze and remember they are carrying things I cannot see.', 'Look for one thing I genuinely appreciate about them.', 'Hold my standard for myself, and let go of enforcing it on them.'],
  insecurity: ['Put a hand on my heart: "I am enough as I am, right now."', 'Remember one moment I handled something well.', 'Let this thought pass without arguing with it.'],
  defensiveness: ['Listen fully before responding.', 'Say: "Let me think about that," instead of defending right away.', 'Acknowledge the part that might be true, without collapsing.'],
  shame: ['Speak to myself the way I would to someone I love.', 'Let the feeling be here without hiding it from myself.', 'Share it with one safe person, or write it down.'],
  guilt: ['Make one honest, small repair if one is possible.', 'Forgive myself for not knowing then what I know now.', 'Keep the lesson and release the punishment.'],
  sadness: ['Let the sadness be here; it does not need fixing.', 'Do one gentle thing for my body: water, a walk, warmth.', 'Reach out to someone who cares about me.'],
  numb: ['Take three breaths and notice anything at all in my body.', 'Do something simple and kind for myself.', 'Allow "I don\'t know what I feel" to be enough for now.'],
  default: ['Pause and breathe before acting.', 'Respond to what is actually happening, not the story about it.', 'Offer myself the kindness I need right now.'],
};
export function loveOptions(emotion, intensity) {
  const fam = emotionFamilies(emotion)[0];
  const opts = [...(LOVE[fam] || LOVE.default)];
  if ((intensity ?? 0) >= 8) opts[2] = 'Wait to respond until the wave has passed — nothing needs deciding at this intensity.';
  return opts;
}

// ---- Reflection builder -------------------------------------------------
const FEAR_BY_FAM = {
  jealousy: 'that there is not enough love, success or recognition to go around — and that you might be left with less',
  anger: 'that something you care about is not being respected or protected',
  fear: 'that you will not be safe or able to cope with what comes',
  judgment: 'that if you do not stand apart and above, you might be hurt or diminished',
  insecurity: 'that you are not enough as you are',
  defensiveness: 'that if you are wrong about this, your worth will be called into question',
  shame: 'that something about who you are is unacceptable',
  guilt: 'that you have caused harm and might not be forgiven',
  sadness: 'that something precious is lost or out of reach',
  numb: 'that feeling this fully might be too much',
};

const STYLES = {
  attachment: {
    label: 'Attachment',
    describe: 'You may be in attachment right now — believing the thought and identifying with it, as though the story were simply the truth about you or the situation.',
    healing: 'The healing alternative is to notice the thought as a thought: "I am having the thought that…" You can hold it with care without letting it define you.',
  },
  resistance: {
    label: 'Resistance',
    describe: 'You may be in resistance — fighting the feeling or the situation, judging it, wanting it gone. That effort is understandable, and it often keeps the charge alive.',
    healing: 'The healing alternative is to let the feeling be here for a few breaths, exactly as it is, while you choose your response from steadier ground.',
  },
  suppression: {
    label: 'Suppression',
    describe: 'You may be leaning toward suppression — moving away from the feeling, minimizing it, hoping it will quietly disappear. Unfelt emotions tend to wait for us.',
    healing: 'The healing alternative is to turn toward the feeling gently, for just a moment, and let it be witnessed. You do not have to solve it to let it move.',
  },
};

function detectStyle(a) {
  const text = answersText(a).toLowerCase();
  const fams = emotionFamilies(a.emotion);
  if (fams.includes('numb') || /\b(i'?m fine|doesn'?t matter|whatever|push(ed)? it down|ignore it|don'?t want to feel|get over it|move on|stop feeling|it'?s nothing)\b/.test(text)) return 'suppression';
  if (fams.some((f) => ['anger', 'judgment', 'defensiveness'].includes(f)) || /\b(shouldn'?t|unfair|not fair|how dare|wrong|fight|can'?t stand|hate)\b/.test(text)) return 'resistance';
  return 'attachment';
}

const clip = (s, n = 140) => { const t = String(s || '').trim().replace(/\s+/g, ' '); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
const toYou = (s) => String(s || '').replace(/\b(my|mine|me|myself|i'm|i am|i)\b/gi, (m) => ({ my: 'your', mine: 'yours', me: 'you', myself: 'yourself', "i'm": "you're", 'i am': 'you are', i: 'you' })[m.toLowerCase()]);
const andList = (s) => { const xs = String(s || '').split(/\s*,\s*/).filter(Boolean); return xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : xs[0] || ''; };
const lc = (s) => String(s || '').trim().replace(/[.!?]+$/, '');

function nextAction(a, fams, style, safety, pats) {
  if (safety.level === 'crisis') return 'Reach out to the 988 Lifeline (call or text 988 in the US) or someone you trust, right now. That is the most loving next step.';
  if (safety.level === 'danger') return 'Move toward safety: go somewhere safe, and contact someone you trust or a hotline listed above.';
  if (safety.level === 'boundary') return 'Write one sentence describing the boundary you need, using the words "I need" — you can decide later whether and how to say it.';
  if (a.kind === 'fact') return 'Write down one concrete, wise step you can take about this within the next 10 minutes — then take it, or schedule it.';
  if (a.kind === 'prediction') return 'Set a 10-minute timer and do one small useful thing in front of you. When the "what if" returns, say "That is a prediction," and come back.';
  if ((a.intensityBefore ?? 0) >= 8) return 'Before any conversation or decision, take a 10-minute walk or splash cool water on your face. Respond once your body has settled.';
  const byFam = {
    anger: 'Draft (do not send) the message you would like to say, starting with "What matters to me is…". Re-read it in 10 minutes.',
    jealousy: 'Spend 10 minutes on one small step toward the thing you wish you had — make it yours rather than theirs.',
    fear: 'Name five things you can see, then do the single next task in front of you for 10 minutes.',
    judgment: 'Write down one thing you genuinely appreciate about the person you judged.',
    insecurity: 'Write three sentences beginning "I am someone who…" based on things you have actually done.',
    defensiveness: 'Write down the one percent of the criticism that might be useful, and one thing you will do with it.',
    shame: 'Write yourself a short note in the voice of someone who loves you unconditionally.',
    guilt: 'If repair is possible, write the first line of an honest apology or amends. If not, write what you will do differently.',
    sadness: 'Do one nurturing thing for your body in the next 10 minutes: water, warmth, a walk, or rest.',
    numb: 'Take a slow 5-minute walk and notice any sensation at all, without needing it to mean anything.',
  };
  for (const f of fams) if (byFam[f]) return byFam[f];
  const p = pats[0] && patternById(pats[0]);
  if (p) return p.practice;
  return style === 'suppression'
    ? 'Set a timer for 3 minutes and simply feel what is here, breathing slowly. Then do one kind thing for yourself.'
    : 'Choose one small action that reflects what love would do here, and do it within the next 10 minutes.';
}

/**
 * Build a compassionate interpretation from the person's actual answers.
 * Returns { paragraphs:[string], style, styleLabel, healing, nextAction, patterns:[id], legitimate, safety }
 */
export function buildReflection(a = {}) {
  const text = answersText(a);
  const safety = assessSafety(text);
  const fams = emotionFamilies(a.emotion);
  const pats = Array.isArray(a.patterns) && a.patterns.length ? a.patterns : detectPatterns(text);
  const style = detectStyle(a);
  const S = STYLES[style];
  const paragraphs = [];

  // 1. Reflect the thought
  if (a.thought) {
    const emo = a.emotion ? `, and ${andList(lc(a.emotion).toLowerCase())} rose up with it` : '';
    paragraphs.push(`A thought arose — "${clip(a.thought)}"${emo}. Noticing it at all means part of you was already awake, watching. That part is not the thought.`);
  } else if (a.emotion) {
    paragraphs.push(`${cap(andList(lc(a.emotion)))} ${/,/.test(a.emotion) ? 'were' : 'was'} here, and you paused to notice it. That pause is the practice — awareness meeting what arises.`);
  } else {
    paragraphs.push('Something stirred in you, and you chose to pause rather than react. That choice is the heart of this practice.');
  }

  // 2. Name the fear beneath, tenderly
  if (a.losing) {
    paragraphs.push(`Beneath it there seems to be a fear of losing ${toYou(lc(a.losing).replace(/^(i am afraid of |i'm afraid of )?(losing|the fear of losing)\s+/i, ''))}. Of course that matters to you. A fear like this deserves tenderness, not scolding.`);
  } else if (fams[0] && FEAR_BY_FAM[fams[0]]) {
    paragraphs.push(`Beneath feelings like this there is often a quiet fear ${FEAR_BY_FAM[fams[0]]}. If that rings true, let it be met with tenderness rather than argument.`);
  }
  if (a.belief) paragraphs.push(`The belief you named — "${clip(a.belief, 120)}" — is worth holding up to the light. You can ask: is it completely true, every time?`);

  // 3. Legitimate concern / boundaries
  const legitimate = a.kind === 'fact' || safety.level !== 'none';
  if (safety.level === 'crisis' || safety.level === 'danger') {
    paragraphs.push('What you described may involve real risk. Please put your safety first — reaching out for help is an act of self-love, not a failure of practice. Nothing here asks you to endure harm.');
  } else if (safety.level === 'boundary') {
    paragraphs.push('Your concern is legitimate. Being treated this way is not something you deserve. Love includes discernment: you can understand someone and still say no, set a limit, or step away.');
  } else if (a.kind === 'fact') {
    paragraphs.push('You recognized that at least part of this is a fact. That deserves respect: the concern is real. Unconditional love includes discernment and wise action — you can respond clearly without being ruled by fear.');
  } else if (a.kind === 'prediction') {
    paragraphs.push('You noticed this is a prediction — a story about a future that has not happened. You can prepare for what is wise without living inside the worst version of it.');
  } else if (a.kind === 'interpretation') {
    paragraphs.push('You noticed this is an interpretation. That alone loosens its grip: other meanings are possible, and some of them may be kinder and truer.');
  }

  // 4. Response style + healing alternative
  paragraphs.push(S.describe);
  paragraphs.push(S.healing);
  if (a.love) paragraphs.push(`And you already sensed what love would choose: "${clip(a.love)}". Trust that.`);
  else if (a.understand) paragraphs.push(`You sensed this feeling may be asking you to understand: "${clip(a.understand)}". Let that be your guide.`);

  return {
    paragraphs,
    style,
    styleLabel: S.label,
    healing: S.healing,
    nextAction: nextAction(a, fams, style, safety, pats),
    patterns: pats,
    patternLabels: pats.map(patternLabel),
    legitimate,
    safety,
  };
}

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

export const GROUNDING_STEPS = [
  { n: 5, sense: 'things you can see' },
  { n: 4, sense: 'things you can feel or touch' },
  { n: 3, sense: 'things you can hear' },
  { n: 2, sense: 'things you can smell' },
  { n: 1, sense: 'thing you can taste, or one slow breath' },
];
