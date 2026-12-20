// REMEMBER — teachings, responses, declaration, intentions and the Understanding library.
// All prose is original. Inspired by A Course in Miracles, A Course in Love, the Law of One,
// Michael Singer, Eckhart Tolle, Neville Goddard, Byron Katie and the nondual traditions.

/* ------------------------------------------------------------------ */
/* Daily teachings                                                     */
/* ------------------------------------------------------------------ */

const T = (id, lens, title, text) => ({ id, title, text, lens });

export const TEACHINGS = [
  // Observer
  T('obs-01', 'Observer', 'You are the one who notices', 'A thought appeared, and you noticed it. Whatever noticed it was not the thought. Rest for a moment as the noticing.'),
  T('obs-02', 'Observer', 'The room and the furniture', 'Thoughts and feelings move through you like furniture carried through a room. The room does not become the chair. Today, let yourself be the room.'),
  T('obs-03', 'Observer', 'A little distance is enough', 'You do not need to push a thought away to be free of it. A single step back — "I am having the thought that…" — is often all the space love needs to enter.'),
  T('obs-04', 'Observer', 'Weather, not climate', 'Moods pass like weather across a sky that stays the same. You can feel the rain fully without deciding you are a storm.'),
  T('obs-05', 'Observer', 'The voice in your head is not the boss', 'There is a running commentary inside you that narrates, predicts and complains. You can listen to it the way you listen to a radio in another room: heard, not obeyed.'),
  T('obs-06', 'Observer', 'Watch the reaction begin', 'Most reactions have a first flicker — a tightening in the chest, a heat in the face. If you can catch the flicker, you have caught the moment where choice still lives.'),
  T('obs-07', 'Observer', 'Seeing is already changing', 'Simply seeing a pattern clearly loosens it. You do not have to fix what you notice; noticing is the first act of freedom.'),
  T('obs-08', 'Observer', 'Who is anxious?', 'When anxiety arises, gently ask: who is aware of this anxiety? The question does not erase the feeling. It reminds you that the feeling is happening within something larger and calmer.'),
  T('obs-09', 'Observer', 'Unhooking', 'Being hooked feels like being pulled forward into a story. Unhooking feels like a slight lean back into your own seat. You can practice the lean a hundred times a day.'),
  T('obs-10', 'Observer', 'The witness is kind', 'Real witnessing is not cold. It is the kind of attention a loving grandparent gives a child who is upset: steady, warm, unhurried and unafraid.'),

  // Love
  T('love-01', 'Love', 'Withdraw belief, not love', 'You can stop believing a frightened thought without hating it. Withdraw the belief, keep the love, and watch what fear does when it is no longer fed or fought.'),
  T('love-02', 'Love', 'Every fear is asking for something', 'Beneath anger there is usually hurt, and beneath hurt there is usually fear. Beneath fear there is almost always a longing to be safe and loved. Answer the longing.'),
  T('love-03', 'Love', 'Love is not agreement', 'Loving a person does not require agreeing with them, and loving a thought does not require believing it. Love is a quality of presence, not a vote.'),
  T('love-04', 'Love', 'Start where it is easy', 'If loving yourself feels impossible, begin with loving the part of you that is trying so hard. Effort is easy to be tender toward.'),
  T('love-05', 'Love', 'The gentlest response is often the strongest', 'Gentleness is not weakness. It takes great strength to stay soft in the presence of something that frightens you, and that softness is what lets fear unwind.'),
  T('love-06', 'Love', 'Love includes a no', 'A boundary spoken with care is an act of love toward everyone involved. It protects what is precious and tells the truth about what you can offer.'),
  T('love-07', 'Love', 'Forgiveness is a release, not a verdict', 'Forgiving does not say that what happened was acceptable. It says you are no longer willing to carry the weight of it as your identity.'),
  T('love-08', 'Love', 'Let love do the work', 'You are not required to manufacture love by effort. Often it is enough to stop blocking it — to soften the jaw, open the hands and let it arrive.'),
  T('love-09', 'Love', 'The one in front of you', 'Today, let one ordinary interaction be holy. The cashier, the colleague, the stranger at the crossing: offer them your full and kind attention for a single breath.'),
  T('love-10', 'Love', 'Tenderness toward the old self', 'The person you were did the best they could with what they understood. You can thank them for getting you here, and let them rest.'),

  // Inquiry
  T('inq-01', 'Inquiry', 'Is it true?', 'Choose one stressful thought today and ask it four honest questions: Is it true? Can I absolutely know it is true? How do I react when I believe it? Who would I be without it?'),
  T('inq-02', 'Inquiry', 'Whose business is this?', 'There is my business, your business and the business of life itself. Much of our suffering comes from living mentally in someone else\'s business. Come home to your own.'),
  T('inq-03', 'Inquiry', 'The turnaround', 'Take a judgment — "They should listen to me" — and turn it around: "I should listen to them." "I should listen to me." Notice whether the turnarounds feel as true, or truer.'),
  T('inq-04', 'Inquiry', 'What am I protecting?', 'When you feel defensive, something precious feels threatened. Ask what it is. The answer is often more tender than the defense suggests.'),
  T('inq-05', 'Inquiry', 'Thoughts are not facts', 'A thought can feel like a news report from reality. It is more like a weather forecast: sometimes useful, often wrong, and never the weather itself.'),
  T('inq-06', 'Inquiry', 'What would I have to believe?', 'When you react strongly, ask: what would I have to believe for this reaction to make sense? Then look at that belief in the light.'),
  T('inq-07', 'Inquiry', 'The story and the facts', 'Separate what happened from what you made it mean. "She did not reply" is a fact. "She does not care about me" is a story. Stories deserve gentle questioning.'),
  T('inq-08', 'Inquiry', 'Curiosity before certainty', 'Certainty closes doors; curiosity opens them. Today, when you feel sure about someone\'s motives, try wondering instead.'),
  T('inq-09', 'Inquiry', 'Need it be solved now?', 'Many thoughts arrive with false urgency. Ask: does this need to be solved in this moment? If not, you may set it down and come back with a clearer mind.'),
  T('inq-10', 'Inquiry', 'What is here without the story?', 'Drop the narrative for one breath and notice what remains: sensations, sounds, light, breath. This is the ground every story is told upon.'),

  // Oneness
  T('one-01', 'Oneness', 'Nothing outside the One', 'Every face you meet is the One looking out from another window. Today, let that thought soften one judgment you were about to make.'),
  T('one-02', 'Oneness', 'The wave and the ocean', 'A wave has its own shape, height and moment, and it is never anything other than ocean. You can be fully yourself and fully part of the whole at once.'),
  T('one-03', 'Oneness', 'Separation as invitation', 'When someone seems completely other — wrong, strange, opposed — treat it as an invitation to remember what you share: the wish to be safe, seen and loved.'),
  T('one-04', 'Oneness', 'What you give, you receive', 'Kindness offered to another lands in you as well. In a shared field, giving and receiving are two sides of one movement.'),
  T('one-05', 'Oneness', 'Unity without sameness', 'Oneness is not everyone becoming alike. It is a symphony, not a single note held forever. Your difference is part of the music.'),
  T('one-06', 'Oneness', 'Boundaries inside the One', 'Your skin is a boundary, and it does not separate you from the world; it lets you meet it. Healthy limits work the same way.'),
  T('one-07', 'Oneness', 'The stranger glance', 'When you pass someone today, silently wish them well. Notice that the wish feels good in you, too. That is a small taste of how connected you already are.'),
  T('one-08', 'Oneness', 'The mirror', 'What irritates you in another often points to something unresolved in you, and what you admire often points to something waiting to grow. Others are mirrors offered kindly.'),
  T('one-09', 'Oneness', 'You are not alone in this', 'Every feeling you are having has been felt by countless others. Let your sadness or fear connect you to them instead of isolating you.'),
  T('one-10', 'Oneness', 'Returning, not arriving', 'Unity is not a far-off attainment. It is what remains when the effort to stand apart relaxes. You are not getting there; you are remembering.'),

  // Imagination
  T('img-01', 'Imagination', 'Rehearse from the end', 'Picture a situation you are worried about, then imagine it already resolved with grace. Let your body feel the relief. You are teaching yourself what peace feels like.'),
  T('img-02', 'Imagination', 'The state you live from', 'What you repeatedly imagine shapes how you notice, choose and act. Choose the inner state you wish to live from, and visit it often.'),
  T('img-03', 'Imagination', 'Imagine them well', 'Instead of rehearsing how someone might hurt you, imagine them at peace, kind and well. This is not denial; it is choosing what you water in your own mind.'),
  T('img-04', 'Imagination', 'Feel it, then let it go', 'Imagination works best with a light hand. Feel the good outcome fully, then release it and return to the present, trusting and attentive.'),
  T('img-05', 'Imagination', 'A rehearsal, not a demand', 'Imagining a hopeful future is not a contract with the universe. It is practice for meeting life with openness, whatever form it takes.'),
  T('img-06', 'Imagination', 'Revise the memory', 'Recall a moment that still stings, and gently imagine how love would have moved through it. You cannot change what happened, but you can change what you carry.'),
  T('img-07', 'Imagination', 'Your inner conversations', 'Notice the conversations you have in your head with people who are not present. Try having one where you are heard, understood and at ease.'),
  T('img-08', 'Imagination', 'Imagine the larger you', 'Picture yourself as you will be after this difficulty has taught you what it came to teach. Let that wiser self offer you one sentence of encouragement.'),
  T('img-09', 'Imagination', 'Imagination and action', 'An inner picture of what is possible gives you direction; your hands and feet take you there. Hold the vision and take one small, real step.'),
  T('img-10', 'Imagination', 'Do not imagine yourself into blame', 'Imagination shapes perspective, not every event. Hard things happen to good people. You are never to blame for suffering because you "thought wrongly."'),

  // Presence
  T('pre-01', 'Presence', 'This breath', 'You never have to handle your whole life at once. Only this breath, this step, this moment, which is already here and already happening.'),
  T('pre-02', 'Presence', 'The body is always now', 'The mind travels to yesterday and tomorrow, but the body lives only here. When you feel lost in thought, return to the weight of your feet.'),
  T('pre-03', 'Presence', 'Let this moment be as it is', 'Accepting this moment does not mean approving of everything in it. It means not wasting your strength arguing with what has already happened.'),
  T('pre-04', 'Presence', 'Ordinary things, fully', 'Wash one dish today as if it were the only thing in the world. Presence is not reserved for meditation; it is available in the sink.'),
  T('pre-05', 'Presence', 'The space between thoughts', 'Between one thought and the next there is a small gap of stillness. You do not need to make it longer. Just notice that it is there, and that it is you.'),
  T('pre-06', 'Presence', 'Listening deeply', 'Listen to the quietest sound you can hear. In the act of listening the mind grows quiet on its own.'),
  T('pre-07', 'Presence', 'Feeling is a present-tense event', 'An emotion, felt directly in the body, is always happening now. It is the story about it that stretches across years. Stay with the sensation; let the story wait.'),
  T('pre-08', 'Presence', 'Arrive before you enter', 'Before you walk into a room, a meeting or a conversation, pause at the threshold for one breath. Arrive in yourself first.'),
  T('pre-09', 'Presence', 'Nothing to add', 'For one minute today, add nothing to your experience: no judgment, no plan, no commentary. Just let what is here be here, and notice how much is already enough.'),
  T('pre-10', 'Presence', 'Stillness moves with you', 'Presence is not a place you visit and leave. It is like a quiet companion that walks beside you; you only need to remember to turn toward it.'),
];

/** Deterministic teaching for a given day (by day of year). */
export function getDailyTeaching(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const start = new Date(d.getFullYear(), 0, 0);
  const day = Math.floor((d - start) / 86400000);
  return TEACHINGS[((day % TEACHINGS.length) + TEACHINGS.length) % TEACHINGS.length];
}

/* ------------------------------------------------------------------ */
/* The four responses + peaceful non-engagement                        */
/* ------------------------------------------------------------------ */

export const RESPONSES = [
  {
    id: 'attachment',
    name: 'Attachment',
    short: 'Believing the thought, identifying with it, acting from it.',
    body: 'Attachment happens when a thought stops being something you have and becomes something you are. "I might fail" turns quietly into "I am a failure," and the body, the mood and the next decision all arrange themselves around that conclusion. The thought is no longer a passing visitor; it has been handed the keys.\n\nAttachment is not a moral flaw. It is simply what happens when we forget that we are the awareness in which thoughts appear. The remedy is not to fight the thought, but to notice the moment of merging and gently step back into your own seat: "I am noticing the thought that I might fail."',
    sign: 'You speak and act as if the thought were plain fact. Your sense of who you are rises and falls with it. You feel compelled to do something about it immediately.',
    cost: 'Your choices get made by whichever thought shouts loudest, and your identity shrinks to fit a story.',
    practice: 'Add a prefix. Say the thought silently, then again with "I am having the thought that…" in front of it. Feel the small space that opens.',
    color: '#e9a3a0',
  },
  {
    id: 'resistance',
    name: 'Resistance',
    short: 'Fighting, judging or trying to eliminate the thought.',
    body: 'Resistance looks like strength. You argue with the thought, scold yourself for having it, or try to force it out of your mind. But fighting a thought gives it attention, and attention is what keeps it alive. The harder you push, the more firmly it pushes back.\n\nUnderneath resistance there is usually fear: fear of what the thought means about you, or of what it might lead to. Meeting that fear with understanding, rather than with another layer of fight, is what finally lets the struggle end.',
    sign: 'Tight jaw, clenched hands, a tone of inner scolding ("Stop thinking that!"). The same thought returns again and again, louder each time.',
    cost: 'Exhaustion, and the very thing you oppose grows more vivid. You end up at war with yourself.',
    practice: 'Say, "This is here right now, and I am not going to fight it." Soften the belly and jaw for three breaths. Notice whether the thought changes when it is no longer opposed.',
    color: '#ff8a7a',
  },
  {
    id: 'suppression',
    name: 'Suppression',
    short: 'Avoiding the thought or feeling so it stays unresolved.',
    body: 'Suppression is quieter than resistance. Instead of fighting the thought, you look away: you scroll, snack, stay busy, change the subject, or simply refuse to feel. For a while it seems to work. The feeling goes underground.\n\nBut what is pushed down is not released. It waits, and often reappears as tension in the body, irritability, numbness, or a sudden overreaction to something small. Suppression is understandable — it is often how we survived when feeling was too much — and it can be gently undone, a little at a time, in safety.',
    sign: 'A quick reach for distraction whenever a feeling begins. Flatness or numbness. Saying "I\'m fine" quickly. Feelings that leak out sideways later.',
    cost: 'The emotion stays unresolved, energy goes into holding it down, and life can feel muted.',
    practice: 'Set a timer for two minutes. Name the feeling you have been avoiding, locate it in the body, and simply breathe with it. Stop when the timer ends. Small doses build trust.',
    color: '#8a93b8',
  },
  {
    id: 'healing',
    name: 'Healing',
    short: 'Witnessing with love, understanding the fear beneath, releasing the story.',
    body: 'Healing is the response in which you neither believe the thought, nor fight it, nor run from it. You turn toward it the way you might turn toward a frightened child: with curiosity and warmth. You let the feeling be fully felt in the body, you listen for the fear or need underneath, and you offer love to that place.\n\nAs this happens, identification loosens on its own. You realize the thought was a messenger, not a master. You can learn what it came to show you and then let the story go, while keeping any wisdom it carried — including the wisdom to act or set a boundary.',
    sign: 'The body softens even while the feeling is present. You feel more spacious, not less. Afterward there is a sense of completion, clarity or tenderness rather than numbness.',
    cost: 'It asks for a little time, honesty and courage to feel. Sometimes it brings tears before it brings peace.',
    practice: 'Place a hand on your heart and say: "I see you. You make sense. What are you afraid of?" Listen. Then: "I am here. You are safe to be felt."',
    color: '#e8c77a',
  },
  {
    id: 'nonengagement',
    name: 'Peaceful Non-Engagement',
    short: 'Letting a thought pass by without analysis, like a cloud.',
    body: 'Not every thought needs to be examined, healed or understood. Many are simply mental noise: fragments of songs, half-memories, idle worries that carry no charge. For these, the kindest response is no response at all. You notice, and you let them pass.\n\nPeaceful non-engagement is different from suppression. Suppression turns away from something that is asking to be felt; non-engagement simply declines to pick up something that is not asking for anything. If a thought keeps returning with emotional weight, it may be inviting healing instead — and that is fine too.',
    sign: 'The thought arrives and leaves without changing your breathing, your mood or your plans. There is no effort involved, and nothing is being held down.',
    cost: 'Very little. Used to avoid real feelings, though, it can slide into suppression — so check in with your body.',
    practice: 'Imagine each thought as a leaf on a stream. Notice it, perhaps label it "thinking," and let the current carry it out of view. Return to the breath.',
    color: '#8fd3d0',
  },
];

/* ------------------------------------------------------------------ */
/* Declaration                                                         */
/* ------------------------------------------------------------------ */

export const DECLARATION = [
  'I am the awareness through which thoughts arise.',
  'I am free to choose which thoughts I believe and energize.',
  'I do not need to fear, fight, suppress or become that which enters my awareness.',
  'I can welcome every experience into the presence of love without surrendering my identity or discernment.',
  'I recognize that nothing exists outside the One.',
  'What appears separate is an opportunity to remember unity.',
  'I withdraw my belief from the illusion while extending love to everything within it.',
  'I allow love to transform what fear has distorted.',
];

/* ------------------------------------------------------------------ */
/* Intentions                                                          */
/* ------------------------------------------------------------------ */

export const INTENTIONS = [
  'Today I will notice before I react.',
  'Today I will withdraw my belief, not my love.',
  'Today I will let one thought pass without following it.',
  'Today I will listen more than I explain.',
  'Today I will treat my feelings as visitors, not verdicts.',
  'Today I will return to my breath whenever I feel rushed.',
  'Today I will choose curiosity over certainty.',
  'Today I will speak one boundary with kindness.',
  'Today I will forgive myself quickly.',
  'Today I will see the One in a stranger.',
  'Today I will release one thing I am trying to control.',
  'Today I will feel what I feel for as long as it takes to pass.',
  'Today I will ask, "Is it true?" before I believe a fearful thought.',
  'Today I will stay in my own business.',
  'Today I will offer my full attention to one person.',
  'Today I will let being right matter less than being kind.',
  'Today I will thank my mind for trying to protect me.',
  'Today I will pause at every doorway and arrive.',
  'Today I will imagine the people I meet at peace.',
  'Today I will rest as the awareness behind my thoughts.',
  'Today I will meet resistance with softness.',
  'Today I will notice what is already enough.',
  'Today I will let love be stronger than my opinions.',
  'Today I will not abandon myself to please others.',
  'Today I will look for the fear beneath my anger.',
  'Today I will do one ordinary thing with complete presence.',
  'Today I will give myself the patience I give others.',
  'Today I will remember I am not alone.',
  'Today I will act from clarity, not from urgency.',
  'Today I will let joy count as spiritual practice.',
  'Today I will greet my inner critic with kindness and not obey it.',
  'Today I will take one small, real step toward what I love.',
];

/* ------------------------------------------------------------------ */
/* Understanding library                                               */
/* ------------------------------------------------------------------ */

export const LIBRARY = [
  {
    id: 'responses',
    title: 'The Four Responses',
    intro: 'Every thought that enters awareness can be met in one of four ways — plus a fifth, quieter option. Knowing them is like having a map of your own inner weather.',
    items: [
      {
        id: 'overview',
        title: 'The map of responses',
        body: 'A thought arrives. Before you have decided anything, it is simply an event in awareness — a pattern of words, images and sensations. What happens next is where your freedom lives.\n\nYou can attach to it: believe it, identify with it and act from it. You can resist it: argue, judge and try to make it go away. You can suppress it: look away and hope it disappears. Or you can heal with it: witness it with love, feel what is underneath, and let the story loosen. And for many thoughts there is a fifth option — peaceful non-engagement — where you simply let them pass like clouds.\n\nNone of these responses makes you a good or bad person. Each one developed for a reason, usually to keep you safe. The invitation is simply to notice which one is happening, and to know that the others are available.',
      },
      ...RESPONSES.map((r) => ({
        id: r.id,
        title: r.name,
        body: `${r.body}\n\nHow you can tell: ${r.sign}\n\nWhat it costs: ${r.cost}\n\nA practice: ${r.practice}`,
      })),
      {
        id: 'healing-vs-suppression',
        title: 'How to tell healing from suppression',
        body: 'From the outside, healing and suppression can look alike: in both cases the person seems calm and the feeling seems to have gone. The difference is on the inside, and your body usually knows.\n\nSuppression feels like holding a door shut. There is effort, even if it is subtle — a held breath, a braced belly, a quick change of subject. Afterward you may feel flat, tired or oddly irritable. The feeling has not left; it has been moved somewhere you cannot see. Healing feels like opening the door and letting the visitor sit with you until they are ready to go. There may be tears, warmth or trembling along the way, and afterward there is a sense of space, completion or tenderness.\n\nA few honest questions help. Did I actually feel this, or did I decide not to? If the same situation happened again tomorrow, would the charge be smaller, or exactly the same? Is my body softer than before, or more guarded? Am I calm because I understand something, or because I am not looking?\n\nAlso watch for spiritual language used as a lid: "It\'s all an illusion," "I\'ve let it go," "I\'m above that." These can be true insights, and they can also be ways of avoiding feeling. Healing does not skip the feeling; it goes through it with love.',
      },
    ],
  },
  {
    id: 'question',
    title: 'The Central Question',
    intro: 'How can I love something without identifying with it, surrendering my power to it, or reinforcing its existence? This question sits at the heart of the practice.',
    items: [
      {
        id: 'the-question',
        title: 'Why this question matters',
        body: 'Most of us learned two ways of dealing with something painful: become it or fight it. Either the angry thought takes over and we act from anger, or we declare war on the anger and try to stamp it out. Both strategies keep us bound to the very thing we wanted freedom from.\n\nThe central question proposes a third way. What if you could meet a frightened thought, a painful memory or even a difficult person with genuine love — and still keep your identity, your power and your discernment? What if love were not a surrender, but the most sovereign stance available?\n\nThis is not a riddle to be solved once. It is a question to live inside. Each time you ask it in a real moment, your answer becomes a little wiser.',
      },
      {
        id: 'without-identification',
        title: 'Love without identification',
        body: 'To identify with something is to say, "This is me." To love something is to say, "This is welcome here." These are very different statements, and you can make the second without the first.\n\nThink of a parent comforting a child who is having a tantrum. The parent loves the child completely, yet does not themselves start screaming. Their love is actually more useful because they have not merged with the storm. They remain the calm presence the child can return to.\n\nYou can relate to your own thoughts and feelings the same way. "There is fear here, and I am holding it" is a world away from "I am afraid and that is all I am." The first lets fear be loved. The second lets fear do the driving.',
      },
      {
        id: 'without-surrender',
        title: 'Love without surrendering power',
        body: 'Some people worry that loving something means letting it win. If I love my anxious thoughts, won\'t they take over? If I love someone who harms me, won\'t I keep getting harmed?\n\nLove does not require obedience. You can extend warmth toward a thought while declining its advice. You can wish a person well while refusing to give them access to your life. In fact, power that comes from fear tends to be brittle and reactive, while power that comes from love is steady. It does not need to prove itself.\n\nA useful phrase: "I see you, I care about you, and I am still choosing." The choice remains yours. Love is the atmosphere in which you make it.',
      },
      {
        id: 'without-reinforcing',
        title: 'Love without reinforcing',
        body: 'Attention is a kind of nourishment. The thoughts we repeatedly rehearse, defend or argue with grow stronger. So how can you love a thought without feeding it?\n\nThe key is the difference between attention to the story and attention to the experience. Feeding a thought looks like replaying it, elaborating it, gathering evidence for it or against it. Loving it looks like briefly acknowledging it, feeling the sensation it brings, sensing the need beneath it — and then not adding more words.\n\nA thought that is met fully, felt fully and not argued with tends to complete itself. It has delivered its message. A thought that is either obeyed or opposed tends to return, because it is still waiting to be received.',
      },
      {
        id: 'living-it',
        title: 'Living the question',
        body: 'You do not need a perfect answer to practice. In any charged moment you might simply ask yourself three small questions. Am I becoming this? Am I fighting this? Can I hold this with love instead?\n\nIf the honest answer is "I am becoming it," step back with the prefix: "I am noticing the thought that…" If the answer is "I am fighting it," soften the body and say, "You can be here." If the answer is "I can hold it," stay a while, listen for what it needs, and let your next action come from that clearer place.\n\nOver time, the question stops being something you ask and becomes the way you stand.',
      },
    ],
  },
  {
    id: 'paradoxes',
    title: 'Living Paradoxes',
    intro: 'Spiritual life is full of truths that seem to contradict each other. The aim is not to pick a side, but to hold both with an open hand.',
    items: [
      {
        id: 'individuality-oneness',
        title: 'Individuality and Oneness',
        body: 'Many traditions point to a single underlying reality: one awareness, one love, appearing as many. And yet you wake up each morning as a particular person with a particular history, body and set of responsibilities. Which is true?\n\nPerhaps both, at different levels. A wave is entirely ocean, and it is also a distinct wave with its own height and timing. The wave does not need to stop being a wave to be ocean; it only needs to stop believing it is separate. Your individuality is not an error to be erased. It is the unique angle through which the whole experiences itself.\n\nIn practice this means you can honour your own voice, preferences and path, while remembering that the person in front of you is not ultimately other. You do not have to choose between being someone and belonging to everything.',
      },
      {
        id: 'love-discernment',
        title: 'Love and Discernment',
        body: 'Unconditional love can sound like loving without any conditions at all — including conditions of safety. That is not what is meant here. Love is unconditional in that it does not have to be earned. It is not unconditional in the sense of ignoring what is harmful.\n\nDiscernment is love with its eyes open. It sees clearly what helps and what harms, who is trustworthy and who is not, what to welcome and what to decline. A loving person can say, "I wish you well, and I will not continue this conversation," or "I care about you, and I am leaving."\n\nWhen love and discernment are separated, love becomes naive and discernment becomes cold. Together they become wisdom.',
      },
      {
        id: 'surrender-free-will',
        title: 'Surrender and Free Will',
        body: 'Spiritual teachers speak of surrender — letting go of control, trusting life, releasing the need to make everything happen. They also speak of choice — you are free to choose what you believe, how you respond, what you create. How can both be true?\n\nSurrender is not passivity. It is releasing your grip on outcomes you cannot control, so that your energy is free for the choices you can make. You surrender the demand that the world behave a certain way; you keep the freedom to act with integrity within it.\n\nA farmer cannot make the rain fall, and surrenders to the weather. The same farmer still plants, tends and harvests. Surrender and free will are partners: one lets go of what is not yours, the other takes up what is.',
      },
      {
        id: 'acceptance-change',
        title: 'Acceptance and Change',
        body: 'If you accept everything as it is, will you ever change anything? And if you are working for change, are you really accepting?\n\nAcceptance here means not arguing with reality as it already is. Something has happened; resisting the fact that it happened only adds suffering. But acceptance of what is does not mean approval of what is, nor resignation about what will be.\n\nIn fact, acceptance is often what makes wise change possible. When you stop spending your energy wishing things were different, you can see them clearly — and clear seeing is the beginning of effective action. Many people who have changed the world did so from a deep acceptance of how things were, paired with a steady love for how they could be.',
      },
      {
        id: 'nonattachment-indifference',
        title: 'Non-attachment and Indifference',
        body: 'Non-attachment can be mistaken for not caring. If I am not attached to outcomes, does that mean I do not mind what happens? If I am not attached to people, does that mean I keep them at arm\'s length?\n\nNon-attachment is not a withdrawal of care. It is care without clutching. You can love your child completely without needing them to become a particular kind of person. You can pour yourself into your work without your worth depending on the result.\n\nIndifference closes the heart to avoid pain. Non-attachment keeps the heart wide open and lets go of the grip. One feels cool and distant; the other feels warm and free. If your "non-attachment" feels numb, it may be a protective shell — and that shell deserves compassion too.',
      },
    ],
  },
  {
    id: 'tensions',
    title: 'Honest Contradictions',
    intro: 'The teachings that inspire this app do not always agree. Here we name the real tensions honestly, and offer one way of holding them together.',
    items: [
      {
        id: 'assume-vs-question',
        title: 'Assume the wish vs. question your thoughts',
        body: 'Neville Goddard taught that by assuming the feeling of a wish already fulfilled — living inwardly from the end — you shape your experience. Byron Katie, on the other hand, invites you to question your thoughts: is this true, can you absolutely know it is true? One seems to say "believe deliberately"; the other seems to say "believe nothing without inquiry."\n\nOne way to reconcile them is to see that they work on different kinds of thought. Katie\'s inquiry is especially powerful for stressful thoughts — the ones that contract you and cause suffering. Neville\'s practice is aimed at the inner state you choose to live from. You can question the thought "I will always be alone" until it loosens, and then, in the space that opens, deliberately feel what it is like to be loved and connected.\n\nHeld this way, inquiry clears the ground and imagination plants the seed. Neither needs to become dogma: you can question even your hopeful assumptions, and hold even your inquiries lightly.',
      },
      {
        id: 'illusion-vs-harm',
        title: '"The world is illusion" vs. real harm',
        body: 'Some teachings describe the world of form as illusion, dream or projection. Yet people are hurt, hungry and oppressed in ways that demand real response. If it is all a dream, why act?\n\nWhatever the ultimate nature of reality, pain is experienced as real by the one feeling it, and compassion responds to experience. Even within a dream, kindness matters to the dreamer. Many who hold that the world is a kind of illusion also teach that the most fitting response to it is love — which, in a world of bodies, looks like food, shelter, justice and care.\n\nA healthy rule: use "illusion" language to loosen your own grip on fear and grievance, never to dismiss someone else\'s suffering or to excuse inaction. If the idea makes you less kind, it is being misused.',
      },
      {
        id: 'oneness-vs-boundaries',
        title: '"Nothing outside the One" vs. boundaries',
        body: 'If everything is one, how can you say no to anyone? Isn\'t a boundary a kind of separation?\n\nWithin your own body, the heart and the lungs are part of one organism, yet each has its own membrane and function. The membranes do not deny the unity of the body; they allow it to function. In the same way, your boundaries do not deny oneness. They let you participate in it without being overwhelmed or harmed.\n\nSaying "no" to a person who is mistreating you can be one of the most loving things you can do — for yourself, and even for them, because it stops a pattern of harm. Recognizing the One in someone does not require giving them unlimited access to your life.',
      },
      {
        id: 'belief-vs-emotion',
        title: '"Withdraw belief" vs. emotions as information',
        body: 'This app invites you to withdraw belief from fearful thoughts. But emotions are not always mistaken. Fear sometimes warns of genuine danger. Anger sometimes signals that a real boundary has been crossed. Grief is the natural shape of love when something is lost. Are we supposed to withdraw belief from all of that?\n\nNo. The invitation is to withdraw belief from the story that grows around an emotion — "this proves I am worthless," "everyone will always leave" — not to ignore the information the emotion carries. Feel the fear, and also check: is there a real danger here that needs action? Feel the anger, and also ask: what boundary needs protecting?\n\nWisdom is learning to receive the message without being taken over by the messenger.',
      },
      {
        id: 'bypassing',
        title: 'Spiritual bypassing',
        body: 'Spiritual bypassing is using spiritual ideas to avoid the uncomfortable work of feeling, grieving, being accountable, or dealing with practical problems. "It\'s all love" can be a profound realization — or a way to avoid a difficult conversation. "I\'ve let it go" can be true — or a way to avoid feeling.\n\nSome common signs: rushing to forgiveness before acknowledging hurt; feeling superior to people who are "still caught in their stuff"; dismissing anger, grief or fear as "low vibration"; avoiding therapy or medical care because "it\'s all spiritual"; using detachment to avoid intimacy.\n\nNone of this makes you a bad practitioner; almost everyone on a spiritual path bypasses sometimes. The antidote is simple and humble: let yourself be human. Feel the feelings. Have the hard conversation. Seek help when you need it. Real awakening includes the whole of you, not just the comfortable parts.',
      },
      {
        id: 'blame',
        title: 'The trap of blaming yourself',
        body: 'Teachings about the creative power of thought can carry a hidden sting. If my thoughts shape my reality, did I cause my illness? My loss? The harm someone did to me? This line of thinking has hurt many sincere people.\n\nLet us be clear: you are not to blame for your suffering. Bodies get ill, accidents happen, people make harmful choices, and systems create injustice. None of that is evidence that you thought the wrong thoughts. Children are not responsible for what was done to them. People who are mistreated did not "attract" it.\n\nWhat your inner life does shape is your perspective, your responses and what you notice and choose next. That is real and worth cultivating. But it is a gift you can use going forward, never a verdict to be held against you looking back.',
      },
    ],
  },
  {
    id: 'thoughtforms',
    title: 'Thought Forms',
    intro: 'A metaphysical lens on the nature of thought, offered as interpretation — followed, separately, by what psychological science modestly suggests.',
    items: [
      {
        id: 'lens',
        title: 'The lens: thoughts as expressions of consciousness',
        body: 'This section offers a metaphysical interpretation, not a scientific claim. Take what is useful and leave the rest.\n\nIn several traditions, thoughts are seen not merely as private events in a brain but as expressions of consciousness itself — movements of the one awareness taking temporary shape. From this angle, a recurring fear is like a form that has been given energy through repeated attention and belief. It is not evil and not an outside entity; it is simply consciousness that has become knotted around a frightened idea.\n\nIf that is so, then the way you relate to a thought matters. Believing it lends it more energy. Fighting it also lends it energy, through the force of opposition. Ignoring it leaves it unresolved. But meeting it with love — seeing it clearly as a movement within you that is not you — allows that energy to return to its source. The knot unties and becomes open awareness again.\n\nThis app never claims to measure energy or consciousness, and there are no levels, ranks or scores of spiritual development here. The lens is offered as a way of seeing that may encourage compassion and freedom. If it ever increases fear — for example, fear of "negative thought forms" — set it aside. Nothing that enters your awareness has power over the awareness itself.',
      },
      {
        id: 'science',
        title: 'What science does say',
        body: 'Psychological research does not speak about thought forms or energy, but it has studied how people relate to their thoughts, and some findings echo this practice in modest, grounded ways. What follows is a simplified summary, not medical advice.\n\nAttention: where attention goes shapes experience. What we repeatedly attend to tends to feel more important and to come to mind more easily. Training attention — for example, by returning to the breath — is a skill that tends to improve with practice.\n\nCognitive defusion: in Acceptance and Commitment Therapy (ACT), defusion means relating to thoughts as thoughts rather than facts — for instance by saying "I am having the thought that…" Studies suggest this can reduce how believable and distressing a thought feels, even when the thought itself does not change.\n\nRumination: repetitively going over problems, especially in an abstract "why me?" way, is associated with prolonged low mood and anxiety. Approaches that help people notice rumination and shift their attention tend to be helpful.\n\nAffect labeling: putting a feeling into words — "this is fear," "this is sadness" — appears in some research to reduce the intensity of emotional reactions. Naming is a simple, accessible practice.\n\nThe stress response: the body\'s stress response is designed for short-term threats. Slow breathing, especially with a longer exhale, is widely used to help the body shift toward a calmer state. Chronic stress, by contrast, takes a real toll on health, which is one more reason to practice letting thoughts pass.\n\nThese findings do not prove any metaphysical claim, and the metaphysical lens does not need them to be meaningful. They simply suggest that the practical skills in this app — noticing, naming, softening, returning — are sensible things to practice.',
      },
      {
        id: 'holding-both',
        title: 'Holding both lenses',
        body: 'You may find the metaphysical lens deeply true, or you may find it a helpful metaphor, or neither. The practice works in much the same way regardless.\n\nWhat matters is the shift from "I am this thought" to "I am the one aware of this thought," and from "I must fight or obey this" to "I can meet this with love." Whether you understand that shift as consciousness reclaiming its energy, or as defusion and nervous-system regulation, the lived experience is similar: more space, more choice, more kindness.\n\nKeep the lenses distinct, and hold both lightly. Neither one needs to defeat the other.',
      },
    ],
  },
  {
    id: 'new-practices',
    title: 'Practices You May Not Have Considered',
    intro: 'Small, original exercises to carry into daily life. Try one at a time; keep the ones that help.',
    items: [
      {
        id: 'noting',
        title: 'The noting practice',
        body: 'For five minutes, sit quietly and simply label what arises with a single soft word: "thinking," "hearing," "feeling," "planning," "remembering." Do not analyze. Just note and return to the breath.\n\nInstructions: Sit comfortably. Breathe naturally. Whenever you notice your attention has moved, say the label silently, gently, as if setting a bookmark. Then come back. If you forget to note for a long while, that is fine — note "wandering" and begin again.\n\nWhy it helps: noting creates a small gap between you and your experience. Over time, the gap starts to appear on its own, even in the middle of a busy day.',
      },
      {
        id: 'wave',
        title: 'The 90-second wave',
        body: 'Many people find that the raw physical surge of an emotion, when it is felt without adding a story, rises and begins to fall within a minute or two. This practice invites you to ride that wave.\n\nInstructions: When a strong emotion arises, note the time. Close your eyes if you can. Turn your attention away from the thoughts about the situation and toward the sensations in your body — heat, pressure, tightness, trembling. Breathe slowly and simply watch the sensations change, as if watching a wave rise, crest and fall. Do not try to make it go away.\n\nAfterward, check the time and notice what has shifted. If the feeling is still strong, that is information too: perhaps there is something here that needs care, conversation or action.',
      },
      {
        id: 'turnaround',
        title: 'Turnaround journaling',
        body: 'Write down a judgment you are holding about someone: "He is selfish." Then write three turnarounds: toward yourself ("I am selfish"), toward the other ("He is generous"), and to the opposite ("I am selfish toward him," or "He is not selfish").\n\nInstructions: For each turnaround, find at least one genuine, specific example of how it might be as true or truer. Take your time; resist the urge to defend your original judgment.\n\nWhy it helps: turnarounds loosen the grip of certainty and often reveal where the judgment is really about you. The point is not to blame yourself, but to reclaim the energy you were spending on the other person.',
      },
      {
        id: 'witness-letter',
        title: 'The compassionate witness letter',
        body: 'Write a letter to yourself from the perspective of a deeply loving witness who has seen everything you have lived through — every effort, every mistake, every hidden pain — and who understands completely.\n\nInstructions: Begin with "Dear one, I have been with you through all of it." Describe, from this witness\'s perspective, what you went through and why you responded as you did. Let the witness name what they admire in you. End with what they hope for you now.\n\nRead the letter aloud, slowly. Notice what happens in your body. Some people find this practice brings tears; that is often a sign of something being received.',
      },
      {
        id: 'thank-thought',
        title: 'Thank the thought',
        body: 'Most anxious thoughts are trying to protect you. Instead of fighting them, try thanking them — sincerely — and then choosing for yourself.\n\nInstructions: When a worried or critical thought arises, say silently: "Thank you for trying to keep me safe. I\'ve got this one." Imagine giving the thought a small nod, the way you might nod to an overprotective friend. Then return your attention to what you were doing.\n\nWhy it helps: gratitude removes the fight, which removes much of the fuel. And it reminds you that you, not the thought, make the decision.',
      },
      {
        id: 'boundary-script',
        title: 'The boundary-as-love script',
        body: 'Boundaries are easier to speak when you remember that they protect love. This simple script helps.\n\nInstructions: Fill in the blanks, first on paper, then out loud. "I care about ___ (you / this relationship / myself). Because I care, I\'m not willing to ___. What I can do is ___." For example: "I care about our friendship. Because I care, I\'m not willing to keep talking when we\'re shouting. What I can do is take a break and come back in an hour."\n\nPractice saying it in a calm, kind voice. You do not need the other person\'s agreement for your boundary to be valid. If you are in a situation where speaking a boundary could put you in danger, please prioritize your safety and seek support (see "When to seek help").',
      },
      {
        id: 'oneness-glance',
        title: 'The oneness glance',
        body: 'This is a practice for public places: a street, a train, a shop.\n\nInstructions: As you pass a stranger, let your gaze rest lightly — not staring — and silently say, "Just like me, this person wants to be happy. Just like me, they have known pain." Then let them go. Try it with five people. Notice how your body feels afterward.\n\nWhy it helps: the mind is quick to sort people into categories. This glance briefly interrupts the sorting and lets you feel the common ground beneath difference.',
      },
      {
        id: 'whose-business',
        title: '"Whose business is this?"',
        body: 'When you notice yourself worrying, stewing or trying to manage something, pause and ask: whose business is this? Mine, theirs, or life\'s?\n\nInstructions: Draw three columns on a page: My business, Their business, Life\'s business. Write each worry in the column where it belongs. "Whether my brother takes the job" — his business. "Whether it rains on Saturday" — life\'s. "How I speak to my brother about it" — mine.\n\nThen let yourself spend your energy only in the first column. Notice the relief of putting down what was never yours to carry.',
      },
      {
        id: 'gratitude-reversal',
        title: 'The gratitude reversal',
        body: 'Ordinary gratitude counts blessings. The gratitude reversal looks for a gift inside something that frustrates you — without pretending the frustration is not real.\n\nInstructions: Choose a mild annoyance (not a trauma). Write: "This is hard because ___." Then: "One thing this might be teaching or offering me is ___." For example: "This traffic is hard because I\'m late. It might be offering me practice in letting go of control, and ten minutes to breathe."\n\nKeep it light and honest. If no gift appears, that is fine. The practice is about flexibility, not forced positivity.',
      },
      {
        id: 'hand-on-heart',
        title: 'The two-hand pause',
        body: 'A tiny practice for moments of overwhelm, small enough to do anywhere.\n\nInstructions: Place one hand on your heart and one on your belly. Feel the warmth of your own hands. Take three slow breaths, letting each exhale be a little longer than the inhale. On the last breath, say silently: "I am here with you."\n\nWhy it helps: touch and slow exhalation are simple ways of signalling safety to the body, and the words remind you that you are both the one who is struggling and the one who can offer care.',
      },
    ],
  },
  {
    id: 'safety',
    title: 'When to Seek Help',
    intro: 'Awareness practice is a beautiful companion to life, but it is not a substitute for professional care, safety or support.',
    items: [
      {
        id: 'complement',
        title: 'Practice complements care',
        body: 'The practices in this app can support emotional wellbeing, but they are not therapy, medical treatment or crisis care. If you are living with depression, anxiety, trauma, an eating disorder, addiction, or any other mental-health condition, please consider working with a qualified professional. Many therapists welcome clients who also meditate or have a spiritual practice.\n\nSeeking help is not a spiritual failure. It is an act of self-love and discernment — exactly what this app is trying to encourage. A good therapist, doctor or counsellor can be one of the most powerful allies on your path.\n\nIf meditation or inner work ever makes you feel worse — more anxious, disconnected, overwhelmed, or flooded with difficult memories — it is wise to pause, ground yourself in ordinary activities, and speak with someone you trust or a professional.',
      },
      {
        id: 'boundaries-abuse',
        title: 'Boundaries, abuse and safety',
        body: 'Nothing in this practice asks you to tolerate mistreatment. Loving someone does not mean staying in danger. Seeing the One in everyone does not mean giving everyone access to you. Forgiveness, if and when it comes, does not require reconciliation, contact or silence.\n\nIf you are being hurt, threatened or controlled by someone — physically, emotionally, sexually or financially — the most loving thing you can do is to protect yourself and reach out for support. You did not cause the abuse, and you do not deserve it. Spiritual growth never requires you to endure harm.\n\nConsider contacting a domestic-violence or abuse support service in your country; many offer confidential help by phone, text or chat, and can help you plan for safety.',
      },
      {
        id: 'crisis',
        title: 'If you are in crisis',
        body: 'If you are thinking about harming yourself or someone else, or you feel unable to stay safe, please reach out for help right now.\n\nIf you are in immediate danger, call your local emergency number (such as 911 in the US, 999 in the UK, 112 in much of Europe, or 000 in Australia).\n\nIn the United States, you can call or text 988 to reach the 988 Suicide & Crisis Lifeline. In other countries, search for a local crisis line or suicide-prevention helpline; many are free, confidential and available at all hours. You can also go to the nearest emergency department or tell someone you trust what you are going through.\n\nYou deserve support. Reaching out is not weakness; it is courage, and it is love.',
      },
    ],
  },
];

export function getSection(id) { return LIBRARY.find((s) => s.id === id) || null; }
