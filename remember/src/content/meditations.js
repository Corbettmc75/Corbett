// REMEMBER — guided meditation scripts (original).
// Each segment: { text, pause } — `pause` is seconds of silence after the line is spoken.
// Timing: we assume ~4s of speech per segment; pauses are scaled so the whole
// practice lands close to its stated length.

const SPEECH = 4;

/** Scale relative pauses so (speech + pauses) ≈ minutes. Pauses stay within 3–30s. */
function build(minutes, list) {
  const target = minutes * 60 - list.length * SPEECH;
  const raw = list.reduce((a, [, p]) => a + p, 0);
  let k = target / raw;
  let segs = list.map(([text, p]) => ({ text, pause: clamp(Math.round(p * k)) }));
  // one refinement pass to correct for clamping
  const now = segs.reduce((a, s) => a + s.pause, 0);
  const free = segs.filter((s) => s.pause > 3 && s.pause < 30);
  if (free.length && now !== target) {
    const freeSum = free.reduce((a, s) => a + s.pause, 0);
    const k2 = (freeSum + (target - now)) / freeSum;
    segs = segs.map((s) => (s.pause > 3 && s.pause < 30 ? { ...s, pause: clamp(Math.round(s.pause * k2)) } : s));
  }
  return { minutes, segments: segs };
}
const clamp = (n) => Math.max(3, Math.min(30, n));

/* Shared arrivals and returns, so every practice begins and ends in the body. */
const ARRIVE_SHORT = [
  ['Find a position that lets your body be supported, and allow your eyes to close or rest softly on the ground.', 5],
  ['Take one slow breath in through the nose, and let it go with a long, unhurried exhale.', 6],
  ['Feel the places where your body is held: the seat beneath you, the floor beneath your feet.', 6],
];
const ARRIVE_LONG = [
  ['Welcome. Let this be a few minutes in which nothing is required of you.', 5],
  ['Find a position that is comfortable and steady, and let your eyes close, or rest your gaze softly downward.', 6],
  ['Take a slow breath in, and let it out through the mouth, as if setting something heavy down.', 6],
  ['Once more. Breathe in fully, and let the exhale be long and easy.', 7],
  ['Now let the breath return to its own rhythm. You do not need to manage it.', 10],
  ['Notice the weight of your body. Feel the ground, the chair, or the bed accepting that weight completely.', 12],
  ['Soften the forehead. Soften the jaw. Let the shoulders drop a little further from the ears.', 12],
  ['Let the hands be heavy and open. Let the belly be soft.', 12],
];
const RETURN_SHORT = [
  ['Now begin to return. Take a deeper breath, and feel your body in the room again.', 5],
  ['When you are ready, open your eyes, and carry this quiet with you into whatever comes next.', 3],
];
const RETURN_LONG = [
  ['Slowly, begin to gather your attention back toward the body.', 8],
  ['Feel the breath becoming a little deeper. Feel the air on your skin, the sounds of the room.', 8],
  ['Let your fingers and toes move gently. Stretch if you would like to.', 8],
  ['Before you open your eyes, choose one word to carry with you from this practice.', 10],
  ['Thank yourself for taking this time. When you are ready, open your eyes, and return gently.', 3],
];

const M = (meta, short, extended) => ({
  ...meta,
  short: build(short.minutes, [...ARRIVE_SHORT, ...short.body, ...RETURN_SHORT]),
  extended: build(extended.minutes, [...ARRIVE_LONG, ...extended.body, ...RETURN_LONG]),
});

export const MEDITATIONS = [
  M(
    { id: 'remembering', title: 'Remembering Who I Am', subtitle: 'Resting as the awareness behind every thought.', theme: 'Awareness', visual: 'sphere' },
    {
      minutes: 4,
      body: [
        ['Notice that you are aware. Sounds arrive, sensations arrive, thoughts arrive, and something is aware of all of it.', 14],
        ['Let a thought come, whatever it is. Watch it appear, and watch it fade.', 16],
        ['The thought came and went. You did not come and go. You were here before it and you are here now.', 16],
        ['Silently say: I am the awareness through which thoughts arise.', 16],
        ['Feel how spacious that is. Nothing has to be pushed away. Everything is simply arriving in you.', 18],
        ['Imagine a soft sphere of light around you, the size of your awareness. It holds every thought gently, without grasping.', 18],
        ['You are not the passing weather. You are the open sky in which it moves.', 18],
        ['Rest here. There is nothing to achieve. Only remembering.', 24],
      ],
    },
    {
      minutes: 12,
      body: [
        ['Begin by noticing the simple fact that you are aware. Before any thought about it, awareness is already here.', 14],
        ['Listen to the sounds around you. Near sounds, far sounds. Let them arrive without naming them.', 18],
        ['Notice that the sounds come and go, and the hearing remains.', 18],
        ['Now notice sensations in the body: warmth, pressure, tingling, the movement of the breath.', 18],
        ['These too come and go. And still, the one who notices is here.', 18],
        ['Now turn gently toward the mind. Let any thought appear. Do not choose it; just let it come.', 18],
        ['Watch it the way you might watch a bird cross the sky. It appears, it moves, it is gone.', 20],
        ['Another will come. Let it. There is no need to follow it anywhere.', 22],
        ['Ask quietly: who is aware of this thought? Do not answer with words. Just feel the question.', 22],
        ['You may notice a kind of open stillness behind the thinking. Let your attention rest there.', 24],
        ['Silently say: I am the awareness through which thoughts arise.', 18],
        ['And again: I am free to choose which thoughts I believe and energize.', 18],
        ['Imagine a sphere of soft golden light surrounding you, as wide as your awareness. Let it grow gently with each breath.', 20],
        ['Every thought, every feeling, every sound is held within this sphere. Nothing is outside the light.', 20],
        ['Notice that the light does not judge what it holds. It simply allows.', 22],
        ['If a difficult feeling arises, let it float within the sphere. It is held. You are not it.', 24],
        ['Let the sphere grow until it is wider than the room, wider than the building, as wide as the sky.', 22],
        ['You are not the thoughts passing through you. You are the space in which they move.', 24],
        ['This is not something to accomplish. It is what you already are, being remembered.', 24],
        ['Rest now, without effort. If you drift into thinking, that is fine. Simply notice, and return.', 30],
        ['Rest a little longer, as awareness itself.', 30],
        ['Before we close, let one sentence come to you from this stillness. Receive it quietly.', 20],
      ],
    },
  ),

  M(
    { id: 'ocean', title: 'The Ocean and the Wave', subtitle: 'You are a wave, and you have always been ocean.', theme: 'Oneness', visual: 'ocean' },
    {
      minutes: 4,
      body: [
        ['Listen to your breath as if it were the sound of the sea: rising in, falling out.', 14],
        ['Imagine you are a single wave on a vast ocean. You have your own shape and height and moment.', 16],
        ['Feel how the wave rises. Feel how it is made of nothing but water.', 16],
        ['The wave does not need to stop being a wave to be the ocean. It only needs to remember.', 18],
        ['Let your edges soften. Feel the depth beneath you, still and endless.', 18],
        ['Every other wave you see, every other person, is the same ocean in another shape.', 18],
        ['Rest as the wave, held by the whole sea.', 22],
      ],
    },
    {
      minutes: 12,
      body: [
        ['Let the breath move like the tide. In, the water gathers. Out, the water returns.', 14],
        ['Imagine you are standing at the edge of a calm sea at dusk. The sky is deep blue, touched with gold.', 18],
        ['Listen to the waves arriving and withdrawing. Let your breath fall into their rhythm.', 20],
        ['Now imagine that you are one of those waves. You rise from the sea with your own shape.', 18],
        ['You have a particular height, a particular curve, a particular way of catching the light. That is your individuality, and it is beautiful.', 20],
        ['And yet notice: you are made entirely of ocean. There is no part of you that is not water.', 20],
        ['A wave may believe it is separate. It may fear the shore. It may compare itself with other waves.', 18],
        ['But beneath every wave is the same deep, still sea.', 20],
        ['Let your attention sink below the surface of your thoughts. Feel the quiet depth beneath you.', 24],
        ['Down here there is no rushing. There is only vast, patient stillness.', 24],
        ['Bring to mind someone you love. See them as a wave beside you, made of the same water.', 20],
        ['Now bring to mind someone you find difficult. See them, too, as a wave. Different shape. Same ocean.', 22],
        ['You do not have to agree with them. You do not have to let them near. Simply notice what you share beneath the surface.', 22],
        ['Silently say: nothing exists outside the One.', 18],
        ['And: what appears separate is an opportunity to remember unity.', 18],
        ['Imagine every wave on this ocean, millions of them, rising and falling, each one unique, each one water.', 22],
        ['Feel yourself as both: this wave, and the whole sea. There is no contradiction.', 24],
        ['When a wave returns to the ocean, nothing is lost. It simply remembers what it always was.', 24],
        ['Rest now in the rhythm of the tide. Rising and falling. Held completely.', 30],
        ['Stay here a little longer, wave and ocean at once.', 30],
      ],
    },
  ),

  M(
    { id: 'loving-thought', title: 'Loving the Thought', subtitle: 'Meeting a difficult thought with love, without becoming it.', theme: 'Healing', visual: 'thought' },
    {
      minutes: 4,
      body: [
        ['Bring to mind a thought that has been troubling you. Let it be one that is present, but not overwhelming.', 12],
        ['Notice the thought as words or an image. Picture it as a small cloud of light floating in front of you.', 14],
        ['Notice where you feel it in your body. Breathe softly toward that place.', 16],
        ['Say gently to the thought: I see you. You can be here.', 14],
        ['Ask it: what are you afraid of? Listen without hurrying.', 18],
        ['Whatever it shows you, answer with warmth: That makes sense. I am here.', 16],
        ['You do not have to believe the thought. You do not have to fight it. You can simply love it.', 18],
        ['Watch the cloud of light soften. Let it drift, or dissolve, or stay. It no longer has to hold you.', 20],
      ],
    },
    {
      minutes: 12,
      body: [
        ['In this practice we will meet a difficult thought with love, without becoming it and without fighting it.', 10],
        ['Bring to mind a thought that has been troubling you. Choose one that is real, but not the heaviest you carry.', 16],
        ['Let the words of the thought arise. Hear them clearly, once.', 14],
        ['Now imagine the thought outside you, a little way in front of you, as a small, flickering shape of light.', 18],
        ['Notice its color. Notice whether it is still or restless, bright or dim.', 18],
        ['Now turn your attention to your body. Where does this thought live in you? The chest, the throat, the stomach?', 18],
        ['Breathe gently into that place. You are not trying to change it. Only to be with it.', 22],
        ['Say silently: I am having the thought that... and repeat the thought after these words.', 18],
        ['Feel the small space that opens. You are the one having the thought. You are not the thought.', 20],
        ['Notice if there is an urge to fight it, argue with it, or push it away. If so, let that urge soften too.', 20],
        ['Now, gently, ask the thought: what are you trying to protect me from?', 22],
        ['Listen. The answer may come as a word, a feeling, an image, or a memory.', 24],
        ['Ask: what are you afraid would happen?', 22],
        ['Beneath most difficult thoughts there is a fear, and beneath the fear, a longing to be safe and loved.', 20],
        ['Speak to that longing: You make sense. You were trying to help. I am here now.', 22],
        ['Imagine golden light flowing from your heart toward the small shape in front of you, warm and unhurried.', 22],
        ['You are not agreeing with it. You are not obeying it. You are loving it.', 20],
        ['Watch what happens to the shape as it is loved. It may soften, change color, grow quiet, or drift away.', 26],
        ['Whatever happens is fine. Love does not need a result.', 22],
        ['Silently say: I withdraw my belief, but not my love.', 20],
        ['If there is a real concern beneath this thought, something that needs action, let yourself know it. You can attend to it later, calmly.', 22],
        ['Rest now in the space where the thought was. Notice how much room there is.', 30],
      ],
    },
  ),

  M(
    { id: 'releasing-resistance', title: 'Releasing Resistance', subtitle: 'Letting the fight go out of the body and the mind.', theme: 'Resistance', visual: 'release' },
    {
      minutes: 4,
      body: [
        ['Notice anywhere you are holding on: the jaw, the hands, the shoulders, the belly.', 14],
        ['On the next exhale, let one of those places soften, just a little.', 16],
        ['Now bring to mind something you have been resisting. A feeling, a fact, a situation.', 14],
        ['Feel the push against it. Where is that push in your body?', 16],
        ['Say quietly: This is here right now. I am not going to fight it.', 16],
        ['Imagine your hands slowly opening, like a fist becoming a cupped palm.', 18],
        ['Notice what happens when the struggle stops. What remains is often smaller, and softer, than it seemed.', 20],
      ],
    },
    {
      minutes: 12,
      body: [
        ['In this practice we will notice resistance and let it gently release, starting with the body.', 10],
        ['Bring your attention to your jaw. Is it clenched? Let the teeth part slightly. Let the tongue rest.', 18],
        ['Move to the shoulders. Breathe in and lift them toward the ears. Hold. Now let them fall.', 18],
        ['Notice your hands. If they are gripping, slowly open them, palms up if you can.', 18],
        ['Notice the belly. We often hold it tight without knowing. Let it be soft and round with the breath.', 20],
        ['Now scan the whole body once more. Wherever you find tightness, breathe into it, and let the exhale loosen it.', 24],
        ['Now bring to mind something you have been resisting. It might be a feeling, a circumstance, or something about yourself.', 18],
        ['Let it come close enough to feel, but not so close that it overwhelms you.', 18],
        ['Notice the quality of resistance. Perhaps a bracing, a pushing, a tightening, a no.', 20],
        ['Resistance is not wrong. It was trying to protect you. Thank it for trying.', 20],
        ['Now ask: what am I afraid will happen if I stop resisting this?', 22],
        ['Listen. Let the fear be heard, without arguing with it.', 22],
        ['Remember: allowing something to be here is not the same as approving of it. It is simply no longer fighting what has already arrived.', 20],
        ['Say silently: This is here right now. I can let it be here.', 20],
        ['Imagine the resistance as a knot of rope in your chest. With each exhale, feel one loop loosen.', 22],
        ['Another breath. Another loop loosens.', 22],
        ['And another. There is no rush. The knot unties at its own pace.', 24],
        ['Notice that what you were resisting may feel different now: perhaps lighter, perhaps clearer, perhaps simply quieter.', 24],
        ['If action is needed, you will see it more clearly from this softer place. Resistance clouds; acceptance clarifies.', 22],
        ['Rest with open hands, open belly, open heart.', 30],
        ['Let the body enjoy, for a while, not having to fight.', 30],
      ],
    },
  ),

  M(
    { id: 'surrendering-control', title: 'Surrendering Control', subtitle: 'Setting down what was never yours to carry.', theme: 'Surrender', visual: 'surrender' },
    {
      minutes: 4,
      body: [
        ['Bring to mind something you have been trying to control: an outcome, a person, a timeline.', 14],
        ['Feel the effort of holding it. Notice where that effort lives in the body.', 16],
        ['Ask gently: is this mine to carry? Or is it theirs, or life\'s?', 16],
        ['Imagine placing what is not yours into a wide, flowing river. Watch the current carry it.', 18],
        ['Keep only what is truly yours: your choices, your words, your next kind action.', 16],
        ['Say silently: I release what I cannot control, and I choose what I can.', 16],
        ['Feel the lightness of your hands. Rest in trust.', 20],
      ],
    },
    {
      minutes: 12,
      body: [
        ['In this practice we will set down what is not ours to carry, and take up what is.', 10],
        ['Notice how much effort the body is making right now. Let a little of it go with the exhale.', 16],
        ['Bring to mind something you have been trying hard to control. Let it come fully into view.', 18],
        ['Notice the thoughts that circle it: what if, what should, what must. Watch them without following.', 20],
        ['Notice the feeling in the body when you try to control this. Perhaps a tightness, a forward lean, a holding of breath.', 20],
        ['Now gently ask: what part of this is truly within my power?', 22],
        ['Perhaps your words, your choices, your boundaries, how you show up. Let these be clear.', 20],
        ['And what part is not within your power? Other people\'s choices. The timing of things. Outcomes.', 22],
        ['Imagine yourself sitting beside a wide, slow river in warm evening light.', 18],
        ['Take the parts that are not yours, one at a time, and set them gently on the water.', 22],
        ['Watch each one float away on the current. You are not abandoning them. You are trusting them to something larger.', 24],
        ['If you find yourself reaching to pull something back, that is natural. Notice the reaching, and let it go again.', 24],
        ['Now look at what remains in your hands: only what is yours. It is lighter than you expected.', 20],
        ['Surrender is not giving up. It is letting go of the fight with life so that your strength is free for what you can do.', 20],
        ['Silently say: I release what I cannot control.', 18],
        ['And: I choose, with love, what I can.', 18],
        ['Feel the trust that is possible here. Not certainty, but trust: that you will meet whatever comes.', 24],
        ['Let the river keep flowing. Let your breath keep flowing. Rest in the current of life.', 30],
        ['Stay here a while, held and unhurried.', 30],
      ],
    },
  ),

  M(
    { id: 'forgiving-myself', title: 'Forgiving Myself', subtitle: 'Offering yourself the mercy you would offer a friend.', theme: 'Forgiveness', visual: 'forgive' },
    {
      minutes: 5,
      body: [
        ['Place a hand on your heart. Feel its warmth and its steady rhythm.', 14],
        ['Bring to mind something you have been holding against yourself. Let it be something small to begin with.', 14],
        ['Notice the feeling that comes with it. Shame, regret, heaviness. Let it be here.', 16],
        ['Remember: you did what you could with what you understood at the time.', 16],
        ['Imagine a good friend had done this same thing. What would you say to them?', 18],
        ['Now say it to yourself, just as gently.', 18],
        ['Forgiveness does not mean it did not matter. It means you no longer have to carry it as who you are.', 18],
        ['Silently say: I forgive myself. I am learning. I am still worthy of love.', 18],
        ['Feel the light of that forgiveness settle into your chest like warm water.', 22],
      ],
    },
    {
      minutes: 14,
      body: [
        ['In this practice we will turn toward ourselves with forgiveness. Go gently. You can stop at any time.', 10],
        ['Place a hand on your heart, or wherever feels comforting. Feel the warmth of your own touch.', 16],
        ['Notice your heart beating. It has been beating for you through every moment of your life, without asking anything in return.', 20],
        ['Bring to mind something you have been holding against yourself. Begin with something manageable, not the heaviest thing.', 18],
        ['Let the memory come. Notice what happened, and notice what you have been telling yourself about it since.', 20],
        ['Feel the emotions that come with it. Perhaps regret, shame, or sadness. Let them be here, without judging them.', 22],
        ['Breathe into the place in the body where these feelings live.', 22],
        ['Now see yourself as you were at that time. See the version of you who made that choice.', 20],
        ['What were they afraid of? What did they need? What did they not yet know?', 24],
        ['Can you see that they were doing the best they could with what they had?', 22],
        ['If it feels right, let yourself acknowledge any harm that was done, honestly and without drama. Forgiveness includes the truth.', 22],
        ['If there is a repair you can make, let it come to mind. You can choose later whether and how to make it.', 22],
        ['Now imagine a wise, loving presence beside you. It has seen everything you have ever done, and it loves you completely.', 22],
        ['Hear it say to you: You are not your mistakes. You are learning. You are still worthy of love.', 24],
        ['Let those words land. If they are hard to receive, notice that too, and let it soften.', 24],
        ['Turn to the younger version of yourself, and say: I forgive you. I understand. I am here now.', 22],
        ['Imagine golden light flowing from your heart into that younger self, warming every part of them.', 24],
        ['Watch them soften, relax, perhaps even smile.', 22],
        ['Silently say: I release this weight. It does not define me.', 20],
        ['And: I allow love to transform what fear has distorted.', 20],
        ['Forgiveness may not be finished in one sitting. It can be returned to, again and again, gently.', 22],
        ['Rest now with your hand on your heart, simply breathing, simply here.', 30],
        ['Let yourself be held for a while longer.', 30],
      ],
    },
  ),

  M(
    { id: 'oneness', title: 'Returning to Oneness', subtitle: 'Remembering that nothing is truly outside the whole.', theme: 'Oneness', visual: 'oneness' },
    {
      minutes: 4,
      body: [
        ['Feel the boundary of your skin, the place where you seem to end and the world begins.', 14],
        ['Notice that the air you breathe was just outside you a moment ago. Now it is you. Now it is the world again.', 16],
        ['Imagine a soft light in your heart, and let it slowly expand beyond your body.', 16],
        ['Let it touch the room, the building, the people nearby, the whole city.', 18],
        ['Everyone it touches is held in the same light. No one is outside it.', 18],
        ['Silently say: nothing exists outside the One.', 16],
        ['Rest in this wide, shared light. You belong to everything, and you are still you.', 22],
      ],
    },
    {
      minutes: 13,
      body: [
        ['In this practice we will gently widen the sense of who we are, until nothing is left out.', 10],
        ['Feel the breath entering and leaving. The air that was outside becomes you. Then it becomes the world again.', 18],
        ['Notice that you cannot find an exact line where breathing begins and ends. It is a constant exchange.', 20],
        ['Bring your attention to your heart, and imagine a small, steady light there.', 18],
        ['With each breath, let the light grow, filling your chest, then your whole body.', 20],
        ['Let it expand beyond your skin, filling the space around you.', 20],
        ['Let it fill the room. Everything in the room is now held in this light.', 20],
        ['Let it expand further, through the walls, across the street, into the neighborhood.', 20],
        ['Sense the people within this light: sleeping, working, laughing, grieving. Every one of them is held.', 22],
        ['Let the light spread across the land, across the oceans, until it surrounds the whole earth.', 22],
        ['Notice how the light makes no distinctions. It does not choose who deserves it. It simply shines.', 22],
        ['Bring to mind someone you feel separate from. See them within the light too.', 20],
        ['You do not need to change your boundaries with them. Boundaries can live inside oneness, as skin lives inside the body.', 22],
        ['Silently say: what appears separate is an opportunity to remember unity.', 20],
        ['Let the light expand beyond the earth, among the stars, into endless space.', 24],
        ['Feel that you are not a small thing within the universe. You are the universe, appearing for a while as you.', 24],
        ['Rest in this vastness. Nothing is outside it. Nothing needs to be.', 30],
        ['Now, slowly, let the light gather back toward the earth, toward your city, your room, your body.', 22],
        ['It does not grow smaller. You simply return to your particular place within it.', 22],
        ['You are one wave, one window, one heart, through which the whole remembers itself.', 24],
      ],
    },
  ),

  M(
    { id: 'falling-in-love', title: 'Falling in Love with Love', subtitle: 'Letting love itself become the place you live from.', theme: 'Love', visual: 'heart' },
    {
      minutes: 4,
      body: [
        ['Bring to mind a moment when you felt simply, uncomplicatedly loved. Let it be small and real.', 14],
        ['Feel how love arrived in your body: warmth, softening, ease.', 16],
        ['Now let go of the memory, and keep the feeling.', 16],
        ['Notice that the love does not depend on the memory. It is here now, in you.', 18],
        ['Let it grow with each breath, a glowing warmth in the chest.', 18],
        ['Silently say: I allow love to be the place I live from.', 16],
        ['Rest in love for its own sake, needing nothing more.', 22],
      ],
    },
    {
      minutes: 12,
      body: [
        ['In this practice we will not try to love anything in particular. We will simply let love be felt.', 10],
        ['Bring to mind a moment when you felt loved. It can be very small: a kind glance, a pet resting against you, a hand on your shoulder.', 18],
        ['Let the memory come vividly. Where were you? What did you see, hear, feel?', 20],
        ['Notice where love lives in your body as you remember. Perhaps warmth in the chest, a softening in the face.', 20],
        ['Now gently let the details of the memory fade, but keep the feeling.', 20],
        ['Notice something important: the feeling is still here. It does not live in the memory. It lives in you.', 22],
        ['Let this warmth gather in the center of your chest, like a small, glowing ember.', 20],
        ['Breathe into it. With each inhale, let it grow a little brighter.', 22],
        ['Let it spread through your chest, your shoulders, your arms, down to your fingertips.', 22],
        ['Let it rise into your throat and face, softening everything it touches.', 22],
        ['Let it move down through the belly, the hips, the legs, all the way to your feet.', 22],
        ['You are filled with love that asks for nothing and depends on nothing.', 24],
        ['Notice if any part of you resists this, says it is not deserved, or waits for it to end. Let love include that part too.', 24],
        ['Love does not have to be earned. It is not a reward. It is what you are made of.', 22],
        ['Silently say: I am falling in love with love itself.', 20],
        ['Let the love overflow your body, gently filling the space around you, offered to anyone who needs it.', 24],
        ['There is no shortage. The more it flows, the more there is.', 24],
        ['Rest now inside love, like resting in warm sunlight.', 30],
        ['Stay as long as you like. This is your home.', 30],
      ],
    },
  ),

  M(
    { id: 'need-to-be-right', title: 'Releasing the Need to Be Right', subtitle: 'Choosing peace over winning.', theme: 'Ego', visual: 'right' },
    {
      minutes: 4,
      body: [
        ['Bring to mind a disagreement where you have been holding tightly to being right.', 14],
        ['Feel the urge to defend, explain, or win. Notice where it lives in your body.', 16],
        ['Ask gently: what am I afraid would happen if I were wrong, or if no one ever agreed with me?', 18],
        ['Listen for the fear beneath. Perhaps of not being seen, not mattering, not being safe.', 18],
        ['Speak to it kindly: You matter whether or not you win.', 16],
        ['Imagine setting your argument down like a heavy stone, and stepping back from it.', 18],
        ['Silently say: I would rather be at peace than be right.', 20],
      ],
    },
    {
      minutes: 12,
      body: [
        ['In this practice we will loosen the grip of needing to be right, without giving up what we value.', 10],
        ['Bring to mind a situation where you feel strongly that you are right and someone else is wrong.', 18],
        ['Replay a moment of the disagreement briefly. Then let the replay stop.', 18],
        ['Notice the energy in your body. Perhaps heat in the face, a tightness in the chest, a readiness to argue.', 20],
        ['Breathe into that energy. You do not have to act on it. Just feel it.', 22],
        ['Ask: what does being right give me? Safety? Respect? A sense of control?', 22],
        ['Ask: what would it mean about me if I were wrong?', 22],
        ['Listen for the deeper fear. It is often a fear of not being worthy, not being seen, or not being safe.', 22],
        ['Speak to that fear: I see you. You matter, whether or not anyone agrees.', 22],
        ['Now, gently, imagine the other person. See their face, their tiredness, their own fears.', 20],
        ['They, too, want to feel right, because they, too, want to feel safe and seen.', 22],
        ['Consider, just for a moment: is there any way in which they might be partly right? You do not have to decide. Just wonder.', 24],
        ['Releasing the need to be right does not mean giving up your values or pretending you agree. It means you no longer need to win to feel whole.', 22],
        ['Imagine holding your argument in your hands like a heavy stone. Feel its weight.', 20],
        ['Now set it gently on the ground. You can pick it up later if you choose.', 22],
        ['Feel your empty hands, and the space that opens in your chest.', 24],
        ['Silently say: I would rather be at peace than be right.', 20],
        ['If there is something true and important you need to say, you will be able to say it more clearly from this place, without needing to win.', 22],
        ['Rest now in the quiet that comes when nothing needs defending.', 30],
        ['Let peace be enough.', 30],
      ],
    },
  ),

  M(
    { id: 'resting-awareness', title: 'Resting in Awareness', subtitle: 'Doing nothing, and letting everything be.', theme: 'Presence', visual: 'rest' },
    {
      minutes: 5,
      body: [
        ['In this practice there is nothing to do. Let go of any idea of doing it right.', 16],
        ['Let sounds come and go on their own.', 20],
        ['Let sensations come and go on their own.', 20],
        ['Let thoughts come and go on their own.', 22],
        ['If you find yourself following a thought, simply notice, and rest again.', 24],
        ['Everything is allowed. Everything is held.', 26],
        ['Rest as the open, quiet awareness in which it all appears.', 30],
        ['Nothing to add. Nothing to change. Just this.', 30],
      ],
    },
    {
      minutes: 15,
      body: [
        ['For the next few minutes, there is nothing to achieve and nothing to fix. You are simply going to rest.', 12],
        ['Let go of controlling the breath. Let it breathe itself.', 20],
        ['Let go of controlling attention. Let it rest wherever it naturally rests.', 22],
        ['Notice sounds arriving. You do not need to listen for them. They simply arrive in awareness.', 24],
        ['Notice sensations arising in the body. Warmth, coolness, pressure, tingling. All of it is allowed.', 24],
        ['Notice thoughts appearing. Let them come. Let them go. You do not need to follow them or stop them.', 26],
        ['If a thought pulls you away, that is fine. The moment you notice, you are already back.', 26],
        ['Awareness is not something you do. It is what is already here, noticing everything.', 26],
        ['Rest as that.', 30],
        ['You may notice moments of stillness between thoughts. Do not try to make them longer. Simply notice them.', 28],
        ['There is nothing to hold on to, and nothing to push away.', 30],
        ['If a feeling arises, let it be felt, and let it pass in its own time, like weather in an open sky.', 28],
        ['Rest.', 30],
        ['Notice that awareness itself is not tired, not anxious, not hurried. It is simply open.', 28],
        ['Let yourself be that openness.', 30],
        ['Rest.', 30],
        ['Rest a little longer. Nothing is needed. Everything is welcome.', 30],
        ['Just this.', 30],
      ],
    },
  ),
];

export function getMeditation(id) {
  return MEDITATIONS.find((m) => m.id === id) || null;
}

/** Approximate length in seconds of a script (speech + pauses). Handy for progress bars. */
export function scriptSeconds(script) {
  return (script?.segments || []).reduce((a, s) => a + SPEECH + s.pause, 0);
}
