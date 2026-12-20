// Offline companion engine — no network, no model. It reads the themes in what the person wrote and composes
// a reply in each guide's voice from original prewritten material: reflection → perspective → challenge → practice.
// The Questioner walks Byron Katie-style inquiry across turns. Safety language is always checked first.

// ---------------------------------------------------------------- safety

const SAFETY = [
  {
    id: 'selfharm',
    re: /\b(kill(ing)? my ?self|suicid\w*|end (it all|my life)|want(ed)? to die|wish i (was|were) dead|better off (dead|without me)|hurt(ing)? my ?self|self[- ]?harm|cutting myself|no reason to live|don'?t want to (be here|live|exist)|take my (own )?life|overdose)\b/i,
    msg: 'Before anything else: what you just wrote matters, and so do you. If you are thinking about ending your life or hurting yourself, please reach out right now — in the US call or text 988 (Suicide & Crisis Lifeline), elsewhere call your local emergency number or a crisis line (findahelpline.com lists them). If you are in immediate danger, call emergency services. You do not have to hold this alone; telling one trusted person today is a brave and loving act.',
  },
  {
    id: 'violence',
    re: /\b(kill (him|her|them|you|someone|somebody|everyone)|hurt (him|her|them|someone|somebody)|want to (hit|hurt|attack|stab|shoot)|going to (hit|hurt|attack|stab|shoot)|get a gun|make (him|her|them) pay)\b/i,
    msg: 'I hear how much intensity is in this, and I want to slow down with you. If you feel close to hurting someone, please put distance between yourself and the situation now, and call a crisis line (988 in the US, or your local emergency number) or someone you trust. Strong anger is human; acting on it in a way that harms anyone would cost you, and them, far too much. You deserve support with this.',
  },
  {
    id: 'abuse',
    re: /\b((he|she|they|my (partner|husband|wife|boyfriend|girlfriend|dad|father|mom|mother|boss)) (hits?|beats?|chokes?|strangles?|kicks?|threaten(s|ed)?) me|hit me|beat me|choked me|abus(e|ed|ive|ing)|rap(e|ed)|assault(ed)?|afraid for my (life|safety)|not safe at home|stalk(ing|ed|s) me|forced me)\b/i,
    msg: 'First, clearly: no one deserves to be hurt, threatened or controlled, and nothing you did makes abuse your fault or a lesson you must endure. If you are in danger, call your local emergency number. In the US you can reach the National Domestic Violence Hotline at 1-800-799-7233 (or text START to 88788), or 988 for emotional crisis support. Your safety comes before any spiritual practice — love includes protecting yourself.',
  },
];

/** Returns a compassionate safety message if crisis/danger language appears, otherwise null. */
export function checkSafety(text = '') {
  const hits = SAFETY.filter((s) => s.re.test(text));
  if (!hits.length) return null;
  return hits.map((h) => h.msg).join('\n\n');
}

// ---------------------------------------------------------------- themes

export const THEMES = [
  ['entities', /\b(entit(y|ies)|spirits?|demons?|dark (forces?|beings?|energ\w*)|negative (beings?|entities|energ\w*)|psychic attack|attacked (energetically|spiritually)|possess(ed|ion)|curse[ds]?|hex(ed)?|archons?|reptilian|negative et|orion|being targeted|attachments? on me|haunt\w*)\b/i],
  ['reason', /\b(everything happens for a reason|i deserve(d)? (this|it)|my (own )?fault|i (must have )?attracted (this|it)|i manifested (this|it)|karma|punish(ed|ment)|i brought (this|it) on|i caused (this|it))\b/i],
  ['grief', /\b(grie(f|ving|ve)|died|passed away|death|lost (my|her|him)|loss|funeral|miss (him|her|them|my)|mourning|gone forever)\b/i],
  ['rejection', /\b(reject\w*|ignored|ghost(ed|ing)|left me|abandon\w*|unwanted|not (good )?enough|excluded|left out|nobody (wants|likes|cares)|doesn'?t (want|love|like) me|broke up|dumped|unloved|unseen|replaced)\b/i],
  ['jealousy', /\b(jealous\w*|envy|envious|compar(e|ing|ison)|better than me|has what i|why (them|him|her) and not me)\b/i],
  ['anger', /\b(angry|anger|furious|rage|mad at|pissed|resent\w*|irritat\w*|annoyed|livid|hate (him|her|them|it|this)|frustrat\w*|betray\w*)\b/i],
  ['guilt', /\b(guilt\w*|ashamed|shame\w*|regret\w*|i messed up|i screwed up|i hurt (him|her|them|someone)|i'?m (a )?(terrible|awful|bad|horrible) (person|friend|mother|father|parent|partner)|i should(n'?t)? have|embarrass\w*)\b/i],
  ['judgment', /\b(judg\w*|criticiz\w*|look(ed)? down on|so (stupid|lazy|selfish|fake|rude)|idiots?|can'?t stand (him|her|them|people)|annoying people|they'?re (wrong|stupid|ignorant))\b/i],
  ['control', /\b(control\w*|make (him|her|them) (change|see|understand|listen)|force|manipulat\w*|micromanag\w*|can'?t let go|needs? to go (my|the right) way|fix (him|her|them|this)|perfect(ion\w*)?|my way)\b/i],
  ['fear', /\b(afraid|fear\w*|scared|anxi\w*|worr\w*|panic\w*|dread\w*|nervous|terrif\w*|what if|what'?s coming|future|uncertain\w*|overwhelm\w*|stress\w*)\b/i],
  ['decision', /\b(decid\w*|decision|choose|choice|should i|torn|not sure (if|whether)|stay or (go|leave)|which (way|path|option)|crossroads|options?)\b/i],
  ['money', /\b(money|debt|bills?|rent|broke|financ\w*|job|work|boss|career|fired|laid off|unemploy\w*|coworker|colleague|salary|paycheck|business|deadline)\b/i],
  ['relationship', /\b(partner|husband|wife|boyfriend|girlfriend|marriage|relationship|friend(s|ship)?|mom|mother|dad|father|parents?|sister|brother|son|daughter|family|ex\b|dating|conversation|argument|fight|they said|he said|she said)\b/i],
  ['replay', /\b(replay\w*|keep thinking|can'?t stop thinking|ruminat\w*|over and over|in my head|overthink\w*|loop\w*)\b/i],
];

const ABSOLUTES = /\b(always|never|everyone|everybody|no ?one|nobody|nothing|everything|should(n'?t)?|must|have to|ruined|forever)\b/i;

export function detectThemes(text = '') {
  const found = THEMES.filter(([, re]) => re.test(text)).map(([id]) => id);
  return found.length ? found : ['general'];
}

function absoluteWord(text) {
  const m = text.match(ABSOLUTES);
  return m ? m[0].toLowerCase() : null;
}

// ---------------------------------------------------------------- helpers

function clean(s) { return s.replace(/\s+/g, ' ').trim(); }

/** A short fragment of the person's own words, preferring the sentence that carries a theme. */
export function fragment(text, maxWords = 13) {
  const sentences = clean(text).split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  if (!sentences.length) return '';
  const scored = sentences.map((s) => ({ s, n: THEMES.reduce((a, [, re]) => a + (re.test(s) ? 1 : 0), 0) + (ABSOLUTES.test(s) ? 0.5 : 0) }));
  scored.sort((a, b) => b.n - a.n);
  let f = scored[0].s.replace(/[.!?,;:]+$/, '');
  const words = f.split(' ');
  if (words.length > maxWords) f = words.slice(0, maxWords).join(' ') + '…';
  return f;
}

function usedText(history = []) {
  return history.filter((m) => m.role !== 'user').map((m) => m.text || '').join('\n');
}

/** Pick an item that has not appeared in the conversation yet (falls back to any). */
function pick(pool, used = '', fill = (s) => s) {
  const list = (pool || []).filter(Boolean);
  if (!list.length) return '';
  const fresh = list.filter((p) => !used.includes(fill(p).slice(0, 48)));
  const from = fresh.length ? fresh : list;
  return fill(from[Math.floor(Math.random() * from.length)]);
}

function poolFor(table, themes) {
  for (const t of themes) if (table[t]) return table[t];
  return table.general;
}

// ---------------------------------------------------------------- voices

const V = {
  observer: {
    reflect: [
      'You said: “{f}.” Let us look at that from a little further back.',
      'I hear this: “{f}.” Notice there is something in you that heard it too.',
      '“{f}.” Thank you for putting it into words — words let us see it instead of being inside it.',
      'So the mind is saying, “{f}.” Let us not argue with it yet. Let us just watch it.',
    ],
    persp: {
      general: [
        'Whatever is happening, there are two things here: the experience, and the one who is aware of it. You have always been the second one.',
        'The voice in your head narrates constantly. It is not wrong to have it — it is just not who you are.',
        'Energy rises when something touches an old place in us. You do not have to close around it; you can relax and let it move through.',
      ],
      rejection: [
        'Rejection stings because it presses on an old bruise. Notice the sting is happening in you, now — and you are the one who can feel it without becoming it.',
        'The mind turns one moment of being unwanted into a whole identity. Watch it try. You are larger than the story it builds.',
      ],
      replay: [
        'Replaying a conversation is the mind trying to win a moment that is already over. The moment is gone; only the replay is here — and you are watching it.',
        'Each replay is a fresh thought, not the past. You can notice the loop start, and gently not follow it.',
      ],
      fear: [
        'Fear lives in the imagined future. Right now there is breath, weight, sound — and you, noticing. That is the only moment you ever actually meet.',
        'Anxiety is energy looking for something to grab. You can feel it as sensation in the body, without handing it a story.',
      ],
      anger: [
        'Anger is a strong wave of energy. You can feel the heat of it fully and still choose not to let it drive.',
        'Notice the part of you that knows you are angry. That part is not angry. Rest there for a breath.',
      ],
      control: [
        'Trying to control things is the mind trying to protect you from feeling something. What is the feeling it is guarding against?',
        'Life unfolds with or without your grip. Relaxing the grip is not giving up — it is letting go of a fight that was only ever inside.',
      ],
      jealousy: [
        'Jealousy is a story about lack, told by a mind that compares. Watch it measure. You are not the measuring.',
      ],
      guilt: [
        'Guilt replays the past to keep you in it. Learn what there is to learn — then notice you are here, now, not back there.',
      ],
      judgment: [
        'Notice the judging voice. It sounds certain. It is just one more thought passing through awareness.',
        'When we judge someone harshly, the energy is usually about something closed in us. Curiosity opens it again.',
      ],
      grief: [
        'Grief is love with nowhere to go. Let it be as big as it is; awareness is big enough to hold it.',
      ],
      entities: [
        'Fear can make the unseen feel crowded. What is undeniably here is you — the awareness that is noticing fear. Nothing can take that seat from you.',
        'Notice where your attention goes. Attention is your power, and you can bring it back to the breath and the body as many times as you need.',
      ],
      reason: [
        'The mind wants a reason so it can feel in control. You do not have to solve why this happened to be present with what it feels like.',
      ],
      decision: [
        'Decisions get muddy when fear is doing the thinking. Get still first; clarity tends to show up in the quiet, not in the spin.',
      ],
      money: [
        'Work and money stress pull us into a future we cannot touch. Your feet are on the floor right now. Begin from there.',
      ],
      relationship: [
        'Other people can trigger what is unfinished in us. That is not their fault or yours — it is simply where the energy is stuck.',
      ],
    },
    challenge: [
      'Can you notice the thought without needing it to stop?',
      'Who is it that is aware of this feeling right now?',
      'Is this happening now, or is the mind re-creating it?',
      'What would happen if you stopped feeding this story for just one minute?',
    ],
    absolute: 'Notice the word “{w}”. The mind loves big words — they make a moment feel like forever.',
    practice: [
      'Try this: three slow breaths. On each exhale, silently say “I see you” to the thought, and let your shoulders drop.',
      'Place a hand where you feel this most in your body. Feel it as pure sensation for sixty seconds, without naming it.',
      'For the next minute, simply listen to every sound around you. When the story returns, smile at it and go back to listening.',
      'Picture the thought as a leaf on a stream. Watch it float by. You are the bank, not the water.',
    ],
  },

  healer: {
    reflect: [
      'Oh, dear one — “{f}.” I can feel how much that hurts.',
      'You wrote, “{f}.” There is no shame in feeling this.',
      '“{f}.” Thank you for trusting me with this tender place.',
      'I hear you: “{f}.” Let us bring this gently into the light.',
    ],
    persp: {
      general: [
        'In the Course\'s perspective, every moment offers two teachers — fear and love — and you are always free to choose again.',
        'What looks like attack is, in this teaching, a call for love. That includes the attack you turn on yourself.',
        'Your worth was never in question. In the view I hold, you are innocent and wholly loved, exactly as you are.',
      ],
      rejection: [
        'Someone\'s inability to receive you is not a verdict on your worth. Love does not leave you just because a person did.',
        'The deepest rejection is often the one we echo inside: “they were right about me.” You can refuse to agree with that.',
      ],
      anger: [
        'Your anger is telling you something mattered. Honor it — and then ask what it would take to let love have the last word, which may include a firm boundary.',
        'Forgiveness is not saying it was okay. It is choosing not to carry the poison any longer.',
      ],
      guilt: [
        'Guilt says you are bad. Love says you made a mistake and can make amends. Only one of those helps anyone heal.',
        'In this teaching, you are not your errors. You can take responsibility and still release the self-punishment.',
      ],
      judgment: [
        'When we judge another harshly, we usually also condemn something in ourselves. Softening toward them often frees us too.',
        'Try seeing the person you judged as frightened rather than wicked. It changes nothing about boundaries — and everything about your heart.',
      ],
      fear: [
        'Fear speaks loudly, but it is not your truest voice. Love is quieter and has been here all along.',
        'You are not as alone with this as fear says. Let yourself be held — by breath, by kindness, by those who care.',
      ],
      jealousy: [
        'Jealousy believes love is scarce. In the Course\'s view, love is not divided — what blesses them does not take from you.',
      ],
      control: [
        'Control is fear trying to keep you safe. You can thank it, and trust a little more that you will be okay.',
      ],
      grief: [
        'Love does not end where a life ends. The ache is the shape of how much you loved — and that love is still yours.',
        'Be very gentle with yourself now. Grief does not need fixing; it needs company.',
      ],
      entities: [
        'In this teaching, only love is ultimately real, and fear has no power except what we lend it. You are safe to reclaim your attention and rest in love.',
      ],
      reason: [
        'Please hear this: pain is not punishment, and you do not deserve to suffer. Whatever meaning you find later, right now you deserve care.',
        'Even if you believe your mind shapes your experience, that never means blame. Love does not blame; it heals.',
      ],
      relationship: [
        'Every relationship can become a classroom for love — but a loving classroom has doors, and you are allowed to use them.',
        'You can withdraw your belief in their story without withdrawing your love. And you can love from a distance if closeness hurts.',
      ],
      replay: [
        'The replay is your heart trying to make peace with what happened. Peace may come not from a better ending, but from forgiving the one we have.',
      ],
      decision: [
        'Ask of each option: which one is chosen from love, and which from fear? Love is not always the soft choice — sometimes it is the brave one.',
      ],
      money: [
        'Fear about money can make us forget we are cared for. Practical steps matter — and you can take them from trust rather than dread.',
      ],
    },
    challenge: [
      'What would love do here — not the doormat version, the wise one?',
      'Is there a way you are withholding from yourself the same compassion you would give a friend?',
      'If this were a call for love, whose call would it be — theirs, yours, or both?',
      'What would it feel like to release this, even by one percent?',
    ],
    absolute: 'You used the word “{w}”. Fear speaks in absolutes; love leaves room for something new.',
    practice: [
      'Place your hand on your heart and say slowly: “I am willing to see this differently.” Willingness is enough.',
      'Picture the person involved surrounded by light — not because they are right, but because you want to be free. Then picture yourself in that same light.',
      'Write one sentence beginning “I forgive myself for…” and one beginning “I am still worthy because…”.',
      'Breathe in “I am loved,” breathe out “I release fear.” Ten rounds, as slowly as you like.',
    ],
  },

  questioner: {
    // used by council and non-inquiry fallbacks; inquiry itself is a step machine below.
    persp: {
      general: ['Stress usually rides on a single sentence we believe without checking. Let us find that sentence and look at it.'],
    },
    challenge: ['Is it true?'],
    practice: [],
  },

  one: {
    reflect: [
      'Friend, you shared: “{f}.” I receive it with respect.',
      '“{f}.” This is real catalyst, and it deserves care.',
      'You wrote, “{f}.” Let us look at it through a wider lens.',
      'I hear: “{f}.” Thank you for bringing it into the open.',
    ],
    persp: {
      general: [
        'In the Law of One\'s perspective, all beings are the one Creator experiencing itself — and every difficulty is catalyst, material for choosing who you are.',
        'In this view, free will is sacred. No situation removes your freedom to choose where you place your attention and your love.',
        'This lens suggests balancing an emotion rather than suppressing it: feel it fully, then gently invite its opposite alongside it.',
      ],
      rejection: [
        'In the view of unity, no one can truly be cast out of the One. A person may choose distance — and you remain whole, and free to choose your response.',
      ],
      anger: [
        'In this perspective, anger is catalyst. Balancing it means feeling it fully and then inviting in its complement — understanding — without forcing it.',
      ],
      fear: [
        'This teaching suggests fear contracts us while love and acceptance expand us. Whatever comes, your choice of orientation remains yours.',
      ],
      control: [
        'In this view, respecting free will — yours and others\' — is a form of love. Trying to control another quietly overrides their freedom, and costs you your peace.',
      ],
      judgment: [
        'Through the lens of unity, the one you judge is another face of the same Creator. Discernment is wise; condemnation separates.',
      ],
      jealousy: [
        'If all is one, another\'s blessing is not your loss. Jealousy can become a signpost pointing to what your own heart is longing to create.',
      ],
      guilt: [
        'In this perspective, mistakes are part of how consciousness learns. Service to others includes the self — forgive the self that is learning.',
      ],
      grief: [
        'This teaching holds that consciousness is not ended by death. Whether or not that resonates, the love you shared is real and remains part of you.',
      ],
      entities: [
        'Here is what this perspective emphasizes above all: your free will is sovereign. Fear of outside forces only grows with attention, and you are free to place your attention on love, light and your own grounded choices.',
        'You are not prey; you are a free being with the power of discernment. Turning toward what you love, and toward people you trust, is a complete answer.',
      ],
      reason: [
        'Even within the idea that experiences carry lessons, this perspective never says you deserve suffering. Catalyst is offered, not inflicted as punishment — and you may choose what to make of it.',
      ],
      relationship: [
        'Others act as mirrors in this view, reflecting parts of ourselves. Seeing the mirror clearly lets you serve with love while keeping your boundaries intact.',
      ],
      decision: [
        'In this lens, choices are made more clearly from the heart than from fear. Ask which path serves others and also honors yourself — true service includes both.',
      ],
      money: [
        'Practical life is part of the path, not separate from it. Meeting work and money with honesty and care is itself a spiritual act.',
      ],
      replay: [
        'The mind circling the past is energy seeking balance. Acknowledge what was felt, and then choose consciously where to place your attention now.',
      ],
    },
    challenge: [
      'Where, in this, do you still have a free choice?',
      'What would serving others look like here — while also serving yourself?',
      'What is this catalyst inviting you to choose?',
      'If you saw the other person as another expression of the One, what would shift?',
    ],
    absolute: 'You said “{w}”. Absolutes can hide the choices that are still yours.',
    practice: [
      'Sit quietly and say inwardly: “I choose love. I choose my own path freely.” Notice what feels steadier.',
      'For two minutes, breathe in the feeling fully, then breathe in its complement — calm for fear, understanding for anger.',
      'Name one small act of service you could offer today, including one to yourself.',
      'Picture a column of light running from above your head down into the earth. Feel your feet. You are here, and you are free.',
    ],
  },

  integrator: {
    reflect: [
      'Okay — “{f}.” That is a lot to carry. Let us make it workable.',
      'Got it: “{f}.” Let us bring this down to earth.',
      'You said, “{f}.” Real, human, and very solvable in small pieces.',
      '“{f}.” Thank you for being straight about it. Let us find a next step.',
    ],
    persp: {
      general: [
        'Here is the core move: withdraw your belief in the story, not your love. Feel what you feel, see clearly, then act from your best self.',
        'Insight helps, but your nervous system needs action. Small, kind, specific steps beat big resolutions.',
      ],
      rejection: [
        'Rejection hurts, and it is also information. You can grieve it, keep your dignity, and put your energy where it is welcomed.',
      ],
      anger: [
        'Anger is usually a boundary trying to be born. The useful question is not “how do I stop being angry” but “what do I need to say or protect?”',
      ],
      fear: [
        'Split it in two: what you can do something about, and what you cannot. Take one action on the first list and let the second list be held, not solved.',
      ],
      control: [
        'Notice what is yours to handle — your words, your effort, your boundaries — and what is not. Put your full energy into the first and loosen your grip on the rest.',
      ],
      judgment: [
        'Judgment is often a clue to a value of yours. Name the value, live it yourself, and you will need to judge less.',
      ],
      jealousy: [
        'Jealousy is a map. It points at what you want. Take one small step toward that, and it softens on its own.',
      ],
      guilt: [
        'Healthy guilt points to repair. Make the amends that are yours to make, learn the lesson, and then put the weight down.',
      ],
      grief: [
        'Grief needs rest, food, water, and people. Spiritual insight is beautiful, but today let your body be cared for, too.',
      ],
      entities: [
        'When fear of unseen things shows up, ground first: sleep, food, daylight, movement, a real conversation. If the fear is constant, disturbs your sleep, or you hear or see things others do not, please talk with a doctor or counselor — that is strength, not failure.',
      ],
      reason: [
        'Whatever meaning you eventually find, you did not earn your pain. Focus first on what helps now — safety, support, rest — and let meaning come later.',
      ],
      relationship: [
        'Relationships go better with one honest, calm sentence than with ten silent resentments. You can be kind and clear at the same time.',
        'A boundary is not punishment; it is information about what you will do. “If X happens, I will Y.”',
      ],
      decision: [
        'Big decisions get easier with a little structure: what matters most to you, what each option costs, and which choice you could live with if it went imperfectly.',
      ],
      money: [
        'Money and work stress shrink when they turn into a list. Name the one task that would bring the most relief, and do the first ten minutes of it.',
      ],
      replay: [
        'If a conversation keeps replaying, ask: is there something I still need to say or do? If yes, plan it. If no, write it down and close the notebook.',
      ],
    },
    challenge: [
      'What part of this is actually in your hands?',
      'What boundary, if any, is this asking you to set?',
      'What would you advise a good friend in this exact situation?',
      'What is the smallest step that would make tomorrow a little easier?',
    ],
    absolute: 'Watch the word “{w}”. It turns a hard moment into a life sentence — and that is rarely accurate.',
    practice: {
      general: [
        'Next step (5 minutes): write down what you feel, what you need, and one action you will take today. Then do the action.',
        'Next step: drink a glass of water, take a short walk, and come back to this with fresh eyes.',
      ],
      rejection: ['Next step: text or call one person who is glad you exist. Connection is the antidote.'],
      anger: ['Next step: write the unsent letter — everything you want to say. Then write the one calm sentence you might actually send, and wait a day before deciding.'],
      fear: ['Next step: write “What I can do” and “What I can\'t” as two columns. Do the first item in column one today.'],
      control: ['Next step: pick one thing you have been trying to control and say out loud, “This is not mine to carry.” Then do one thing that is.'],
      judgment: ['Next step: name the value behind your judgment (honesty? effort? kindness?) and do one thing today that lives it out.'],
      jealousy: ['Next step: write down exactly what you envy, then one tiny action toward having it in your own life.'],
      guilt: ['Next step: if an apology or repair is owed, draft it now in two or three honest sentences. If not, write what you learned and let it rest.'],
      grief: ['Next step: one act of care for your body (a meal, a nap, a walk) and one way to honor what you lost — a photo, a candle, a few words.'],
      entities: ['Next step: turn on a light, put your feet on the floor, name five things you can see, and reach out to someone you trust.'],
      relationship: ['Next step: write one boundary sentence — “When ___ happens, I will ___.” Keep it kind and calm.'],
      decision: ['Next step: give yourself a decision deadline, list your top three values, and score each option against them.'],
      money: ['Next step: set a 10-minute timer and do the first small piece of the most stressful money or work task.'],
      replay: ['Next step: write the conversation down once, fully. Underneath, write what you would like to happen next. Then close the page.'],
      reason: ['Next step: write one thing that would help you feel safer or more supported this week, and take the first step toward it.'],
    },
  },
};

// ---------------------------------------------------------------- the Questioner (inquiry state machine)

const Q_MARK = (n) => `Question ${n} of 4`;
const THOUGHT_RE = /The thought: “([^”]+)”/;

/** Find the most "inquirable" clause in the text: a short sentence with should/always/never/is/doesn't etc. */
function extractThought(text) {
  const parts = clean(text).split(/(?<=[.!?])\s+|\n+|,\s*(?:and|but|so)\s+/).map((s) => s.trim().replace(/[.!?]+$/, '')).filter(Boolean);
  const good = parts.find((p) => /\b(should|shouldn'?t|must|always|never|doesn'?t|don'?t|won'?t|can'?t|is|are|isn'?t|aren'?t|need|needs|nobody|no one|everyone|hates?|wants?)\b/i.test(p));
  let t = (good || parts[0] || text).trim();
  t = t.replace(/^(i (just )?(feel|think|believe) (like |that )?|it feels like |i'?m afraid (that )?)/i, '');
  const w = t.split(' ');
  if (w.length > 16) t = w.slice(0, 16).join(' ') + '…';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const OBJ = { he: 'him', she: 'her', they: 'them', you: 'you', we: 'us' };
function deconjugate(pred) {
  // turn the first third-person verb into first person: "never listens to" -> "never listen to"
  const words = pred.split(' ');
  for (let i = 0; i < words.length; i++) {
    const w = words[i]; const l = w.toLowerCase();
    if (/^(never|always|just|really|still|even|often|sometimes|constantly|should|must|can|could|would|will|won't|can't|shouldn't|wouldn't|doesn't|don't|didn't|to|not)$/.test(l)) {
      if (l === "doesn't") words[i] = "don't";
      if (l === 'not') continue;
      if (/^(should|must|can|could|would|will|won't|can't|shouldn't|wouldn't|doesn't|don't|didn't)$/.test(l)) break;
      continue;
    }
    if (l === 'is' || l === 'are') words[i] = 'am'; else if (l === "aren't") words[i] = 'am not'; else if (l === "isn't") words[i] = 'am not'; else if (l === 'has') words[i] = 'have';
    else if (l === 'was' || l === "wasn't") { /* unchanged */ }
    else if (/[^s]ies$/.test(l)) words[i] = w.slice(0, -3) + 'y';
    else if (/(ches|shes|sses|xes)$/.test(l)) words[i] = w.slice(0, -2);
    else if (/[^s]s$/.test(l)) words[i] = w.slice(0, -1);
    break;
  }
  return words.join(' ');
}
/** Turnarounds to the self and to the other, for thoughts like "My sister never listens to me" / "He should respect me". */
function turnPersonal(t) {
  const m = t.match(/^(my [\w-]+|he|she|they|you|[A-Z][a-z]+)\s+(.*?)\b(me|myself)\b(.*)$/i);
  if (!m || /^i$/i.test(m[1])) return [];
  const subj = m[1];
  const obj = OBJ[subj.toLowerCase()] || (/^my /i.test(subj) ? subj.toLowerCase() : subj);
  const pred = deconjugate(m[2].trim());
  const rest = m[4].replace(/\bmy\b/gi, () => (OBJ[subj.toLowerCase()] ? { him: 'his', her: 'her', them: 'their', you: 'your', us: 'our' }[obj] : 'their'));
  return [
    ['To the self', `I ${pred} myself${m[4]}`.replace(/\s+/g, ' ').trim()],
    ['To the other', `I ${pred} ${obj}${rest}`.replace(/\s+/g, ' ').trim()],
  ];
}
const NEG = [[/\b(am|is|are|was|were) not\b/i, '$1'], [/\bnot\b\s*/i, ''], [/\bshouldn'?t\b/i, 'should'], [/\bshould\b/i, "shouldn't"], [/\bdoesn'?t\b/i, 'does'], [/\bdon'?t\b/i, 'do'], [/\bcan'?t\b/i, 'can'], [/\bwon'?t\b/i, 'will'], [/\bisn'?t\b/i, 'is'], [/\baren'?t\b/i, 'are'], [/\bnever\b/i, 'always'], [/\balways\b/i, 'never'], [/\bnobody\b/i, 'somebody'], [/\bno one\b/i, 'someone'], [/\beveryone\b/i, 'not everyone'], [/\bis\b/i, "isn't"], [/\bare\b/i, "aren't"], [/\bam\b/i, 'am not']];
function turnToOpposite(t) {
  for (const [re, rep] of NEG) if (re.test(t)) return t.replace(re, rep);
  return `It's not true that ${t.charAt(0).toLowerCase() + t.slice(1)}`;
}

function inquiryStep(history) {
  for (let i = history.length - 1; i >= 0; i--) {
    const m = history[i];
    if (m.role === 'user') continue;
    const t = m.text || '';
    if (t.includes('Inquiry rests here')) return { step: 0 };
    if (t.includes('Turnarounds')) return { step: 5 };
    for (let n = 4; n >= 1; n--) if (t.includes(Q_MARK(n))) {
      // find thought from the most recent Question 1 message
      let thought = null;
      for (let j = i; j >= 0; j--) { const mm = history[j].text?.match(THOUGHT_RE); if (mm && history[j].role !== 'user') { thought = mm[1]; break; } }
      return { step: n, thought };
    }
  }
  return { step: 0 };
}

const isNo = (t) => /^\s*(no|nope|not really|i guess not|maybe not|i don'?t (think|know)|not (sure|necessarily))\b/i.test(t);

function questionerReply(text, history, used) {
  const { step, thought } = inquiryStep(history);
  const f = fragment(text);
  if (step === 5) {
    return `“${f}.” ${pick(['Thank you for finding that.', 'Notice how that lands.', 'Yes — let that example sink in.'], used)} Turnarounds are not about who is to blame; they simply show the thought was never the whole truth.\n\nInquiry rests here for now. Notice whether the original thought feels lighter, even slightly. Whenever you like, bring me another stressful thought and we will question it the same way.`;
  }
  if (step === 0 || !thought) {
    const t = extractThought(text);
    const open = pick([`You said, “${f}.” Let us slow that down.`, `“${f}.” Okay. Let us find the sentence underneath.`, `I hear you: “${f}.” Let us look at it closely.`], used);
    return `${open}\n\nThe thought: “${t}”\n(If that's not quite it, tell me the sentence that stings most, and we'll use that instead.)\n\n${Q_MARK(1)} — Is it true? Just yes or no. Take your time; let the answer come from stillness, not from defending.`;
  }
  if (step === 1) {
    if (isNo(text)) {
      return `“${f}.” Thank you for that honesty. Notice what it is like to see that.\n\nLet us skip ahead, since you've already loosened it.\n\n${Q_MARK(3)} — How do you react when you believe “${thought}”? What happens in your body, how do you treat yourself and the people involved, what do you do?`;
    }
    return `Okay. A yes is a perfectly honest answer.\n\n${Q_MARK(2)} — Can you absolutely know that it's true? Not likely, not probably — absolutely. Can you know everything, from every side, that would make “${thought}” certain?`;
  }
  if (step === 2) {
    return `${pick(['Thank you.', 'Good — just notice what you noticed.', 'Okay. Let that answer be what it is.'], used)}\n\n${Q_MARK(3)} — How do you react when you believe “${thought}”? Where do you feel it in your body? How do you treat yourself, and the people involved? What images or old memories come up?`;
  }
  if (step === 3) {
    return `“${f}.” That is what this one thought costs you. Notice that the thought, not the situation itself, is doing much of that.\n\n${Q_MARK(4)} — Who would you be without the thought “${thought}”? Same situation, same people — but you are simply unable to think it. Picture that. What is it like?`;
  }
  // step 4 → turnarounds
  const opp = turnToOpposite(thought);
  const lines = [`Turnarounds — now turn the thought around and see if each could be as true, or truer:`];
  const seen = new Set([thought.toLowerCase()]);
  for (const [label, s] of [...turnPersonal(thought), ['To the opposite', opp]]) {
    if (!seen.has(s.toLowerCase())) { lines.push(`• ${label}: “${s}”`); seen.add(s.toLowerCase()); }
  }
  lines.push('For each one, find one genuine, specific example of how it could be true in this situation.');
  return `${pick(['Beautiful. Sit with that for a moment.', 'Notice the space that opened there.', 'That freedom is available to you any time.'], used)}\n\n${lines.join('\n')}\n\nThis is not about blaming yourself or excusing harm — it's about seeing other possibilities. When you're ready, tell me your examples, or bring a new thought.`;
}

// ---------------------------------------------------------------- composer

function composeVoice(id, text, history = []) {
  const v = V[id] || V.integrator;
  const used = usedText(history);
  const themes = detectThemes(text);
  const f = fragment(text);
  const fill = (s) => s.replace('{f}', f);
  const parts = [];
  if (f && v.reflect) parts.push(pick(v.reflect, used, fill));
  parts.push(pick(poolFor(v.persp, themes), used));
  const w = absoluteWord(text);
  const unsafeCtx = !!checkSafety(text);
  if (!unsafeCtx) {
    if (w && v.absolute && !used.includes(v.absolute.slice(0, 20).replace('{w}', w))) parts.push(v.absolute.replace('{w}', w) + ' ' + pick(v.challenge, used));
    else parts.push(pick(v.challenge, used));
  }
  const prac = Array.isArray(v.practice) ? v.practice : poolFor(v.practice, themes);
  if (prac?.length) parts.push(pick(prac, used));
  return parts.filter(Boolean).join('\n\n');
}

/** Offline reply for one companion. history = [{ role:'user'|'guide', text }] BEFORE this message. */
export function respondOffline(companionId, text = '', history = []) {
  const t = clean(text);
  const safety = checkSafety(t);
  let body;
  if (!t) body = 'Take your time. Write whatever is here — even a single word is enough to begin.';
  else if (companionId === 'questioner') {
    if (safety) body = 'Inquiry can wait. Your safety and your support come first; when you are safe and ready, we can look at the thoughts that keep hurting.';
    else body = questionerReply(t, history, usedText(history));
  } else {
    body = composeVoice(companionId, t, history);
  }
  return safety ? `${safety}\n\n${body}` : body;
}

// ---------------------------------------------------------------- council

const SYNTH = {
  general: ['Underneath this situation is a story your mind is telling about what it means, and that story is heavier than the facts.', 'Next step: write the situation in one neutral sentence, the story in one sentence, and one kind action you will take today.'],
  rejection: ['Beneath this sits an old fear of not being wanted, and the meaning you are attaching to their choice is hurting more than the choice itself.', 'Next step: reach out to one person who is glad you exist, and write one sentence about your worth that does not depend on being chosen.'],
  replay: ['The replay is your mind trying to finish something; it will not finish by thinking, only by acting or releasing.', 'Next step: write the conversation down once, decide whether anything truly needs saying, and either schedule that conversation or close the page.'],
  fear: ['The fear is about an imagined future, while your actual power lives in this moment and in the few things you can influence.', 'Next step: make two columns, “mine to do” and “not mine”, and do the first item in the first column today.'],
  anger: ['Your anger is pointing at something that mattered, possibly a boundary that has not yet been spoken.', 'Next step: write the unsent letter, then distill it into one calm boundary sentence and wait a day before deciding whether to send it.'],
  control: ['The urge to control is protecting you from a feeling; the relief comes from feeling it, not from managing everyone around you.', 'Next step: name one thing you will stop trying to control this week, and one thing that is truly yours to do — then do that one.'],
  jealousy: ['The jealousy is a signpost toward something your own heart wants, disguised as a comparison.', 'Next step: write exactly what you envy and take one small, real step toward it in your own life this week.'],
  guilt: ['There is something to learn and perhaps something to repair here, but self-punishment is not part of either.', 'Next step: if amends are owed, draft them in three honest sentences; then write what you learned and consciously set the weight down.'],
  judgment: ['Your harsh judgment is pointing to a value you hold, and possibly to something you have not yet forgiven in yourself.', 'Next step: name the value beneath the judgment, live it in one action today, and send the person one silent wish of well-being.'],
  grief: ['This is love that has lost its usual way to flow, and it asks for gentleness, company and time rather than solutions.', 'Next step: care for your body today and create one small ritual — a candle, a letter, a walk — to honor what you lost.'],
  entities: ['The fear is real as an experience, but your power lies in where you place your attention, and in staying grounded and connected.', 'Next step: ground your body (light, feet on the floor, five things you can see), talk to someone you trust, and if the fear persists or disturbs sleep, see a doctor or counselor.'],
  reason: ['Whatever meaning you eventually find in this, you do not deserve to suffer, and blame — of yourself or anyone — is not the same as understanding.', 'Next step: write one thing that would make you feel safer or more supported this week, and take the first step toward it.'],
  relationship: ['This relationship is mirroring something in you, and you can respond with love and clarity at the same time.', 'Next step: write one kind, clear boundary sentence (“When ___ happens, I will ___”) and decide when you will say it.'],
  decision: ['The choice feels hard because fear and love are both voting; clarity comes when you can tell which voice is which.', 'Next step: set a decision date, list your three most important values, and score each option against them.'],
  money: ['The pressure is real, and it becomes lighter when it turns from a cloud of dread into a short list of actions.', 'Next step: set a 10-minute timer and do the first small piece of the task that would bring the most relief.'],
};
const SYNTH_MIDDLE = [
  'Together the guides suggest you feel what is here fully, question the thought that is making it heavier, and meet everyone involved — yourself included — with love that has clear edges.',
  'Taken together: let the emotion move through you without becoming your identity, loosen the story you are believing, and remember you are free to choose your response.',
  'The common thread is to withdraw your belief from the fearful story, not your love, and to act from that clearer place with both kindness and boundaries.',
];

/** All five perspectives on one situation, plus a synthesis that integrates them. Offline only. */
export function council(text = '') {
  const t = clean(text);
  const themes = detectThemes(t);
  const safety = checkSafety(t);
  const perspectives = ['observer', 'healer', 'questioner', 'one', 'integrator'].map((id) => {
    let out;
    if (id === 'questioner') {
      const thought = extractThought(t);
      out = safety
        ? 'Inquiry can wait until you are safe and supported. When you are, we can question the thoughts that keep hurting.'
        : `The thought underneath may be: “${thought}”. Is it true? Can you absolutely know it? Notice how you react when you believe it, and who you would be without it. Then try the turnaround: “${turnToOpposite(thought)}” — find one way it could be as true.`;
    } else {
      const v = V[id];
      const per = pick(poolFor(v.persp, themes));
      const ch = safety ? '' : pick(v.challenge);
      const pr = Array.isArray(v.practice) ? pick(v.practice) : pick(poolFor(v.practice, themes));
      out = [per, ch, id === 'integrator' ? pr : ''].filter(Boolean).join(' ');
    }
    return { id, text: out };
  });
  const [core, action] = SYNTH[themes[0]] || SYNTH.general;
  const middle = pick(SYNTH_MIDDLE);
  let synthesis = `${core} ${middle} You do not have to resolve everything today. ${action}`;
  if (safety) synthesis = `${safety}\n\n${synthesis}`;
  return { perspectives, synthesis, themes };
}
