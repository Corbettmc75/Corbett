# REMEMBER — Team Brief (read fully before writing code)

**Tagline:** Withdraw your belief, not your love.

A mobile-first (iPhone, one-handed) spiritual-awareness PWA. React 18 + Vite, no other runtime deps
(do NOT add npm packages; hand-write SVG/canvas/CSS). Local-first: all data in localStorage via `src/store.js`.

## Core philosophy (all content must reflect this)
Inspired by A Course in Miracles, A Course in Love, the Law of One, The Untethered Soul (Michael Singer),
Eckhart Tolle, Neville Goddard, Byron Katie, nonduality and unconditional love.
- I am the awareness experiencing my thoughts. I choose my relationship with them.
- Four responses to a thought: **Attachment** (believe/identify/act from it), **Resistance** (fight, judge, try to
  eliminate), **Suppression** (avoid; emotion stays unresolved), **Healing** (witness with unconditional love,
  understand the fear beneath, release identification with the story). Plus **peaceful non-engagement**: a thought
  can simply pass with no analysis.
- Central question: *How can I love something without identifying with it, surrendering my power to it or
  reinforcing its existence?*
- Paradox of individuality and oneness: unconditional love WITH discernment, boundaries and free will.
- "Thought forms as expressions of consciousness" is a metaphysical lens — always label it as such, keep it distinct
  from established science. Never claim to measure energy/consciousness. No spiritual ranks.
- Never dismiss real danger, legitimate concerns or the need for boundaries. Never imply mistreatment is deserved
  or that growth requires tolerating abuse. Do not reinforce fears about external entities.
- Write ORIGINAL prose. Do not quote copyrighted books at length; you may name teachers as inspiration.
- Encourage consistency without guilt (no "you broke your streak" shaming).

## Code contracts
- `src/store.js` — `useStore(selector)`, `update(draft => {...})`, `addCompletion({type, ref, title, minutes, before, after})`,
  `addJournal(entry)`, `updateJournal`, `deleteJournal`, `setSetting`, `setIntention`, `addMood`, `markSlot(slotId, patch)`,
  `exportAll`, `importAll`, `wipeAll`, `download(filename, text, mime)`, `prefersReducedMotion()`, `todayKey()`, `uid()`,
  `JOURNAL_FIELDS`, `DEFAULT_SCHEDULE`. Read the file for the state shape. Do not change existing exports' behavior;
  you may ADD exports only if your ownership list includes store.js (nobody's does — ask the lead in your report instead).
- `src/nav.js` — `go(name, params)`, `back()`, `replace(name, params)`, `setTab(tab)`, `home()`.
- `src/screens/index.js` — registry of screen names (read it). Each screen is `export default function X({ params })`.
- `src/components/ui.jsx` — `Screen, Card, Button(variant primary|ghost|soft|danger|urgent, block), Eyebrow, Field (textarea+mic; `single` for input),
  Intensity (0–10), Chips, Sheet, SpeakButton, Progress, toast(msg), Toggle, fmtDate, fmtTime, fmtDateTime`. Use them.
- `src/lib/speech.js` — `speak(text,{force})`, `stopSpeaking()`, `useDictation`, `ttsSupported`.
- `src/lib/schedule.js` — `slotsForToday(state)`, `nextSlot(state)`, `runAction(action, slotId)`, `fmtClock`.
- `src/lib/haptics.js` — `buzz(ms)`.
- `src/styles.css` — base design system (read it for class names: card, card-glow, btn-*, eyebrow, lead, quote, chips,
  list-item, badge, badge-ai, badge-offline, notice, notice-warn, grid2, row-between, stack, muted, small, gold...).
  Do NOT edit styles.css. Put your styles in your own CSS file (e.g. `src/screens/FiveAs.css`) imported by your component,
  and prefix class names with your feature (e.g. `.fa-`, `.sim-`) to avoid collisions.
- When a screen opened from the schedule finishes and `params.slotId` exists, call `markSlot(params.slotId, { done: true, at: new Date().toISOString() })`.
- Every finished practice calls `addCompletion(...)` with a `type` from: triggered | fiveas | simulator | meditation | program |
  mirror | declaration | checkin | council | remember | companion. `minutes` = approximate time spent (≥1).
- Journal entries created from exercises: `addJournal({ source: '<type>', title, trigger, thought, emotion, belief, fear,
  attachment, response, lesson, loving, gratitude, intensityBefore, intensityAfter, patterns: detectPatterns(text) })`.

## Visual direction
Deep midnight blue, warm gold and soft white light, subtle moving stars, flowing energy particles, sacred geometry,
glowing spheres, water ripples, elegant serif headings, smooth transitions, minimal clutter. A meditation sanctuary.
Respect `prefersReducedMotion()` (and the `.reduce-motion` class on <html>): replace motion with gentle fades/static.
Tap targets ≥ 44px; primary actions near the bottom for thumb reach. Text ≥16px in inputs (iOS zoom).

## Rules for every agent
- Only create/edit the files you own (listed in your task). If you need something from another owner, use the contract
  above; if it does not exist yet, code defensively (e.g. import what is promised in this brief).
- Run `npx vite build` from `/home/user/Corbett/remember` before finishing; it must pass. Do not run git commands.
- Finish with a short report: files written, exports, anything the integrator must wire up.
