# REMEMBER

> *Withdraw your belief, not your love.*

REMEMBER is a mobile-first, local-first spiritual-awareness app (a Progressive Web App) for noticing thoughts from the
awareness beneath them, meeting each one with unconditional love, and releasing identification with the story. It is
inspired by A Course in Miracles, A Course in Love, the Law of One, Michael Singer, Eckhart Tolle, Neville Goddard,
Byron Katie and nondual teachings. All writing in the app is original.

It is **not** a substitute for mental health care. If you are in crisis, call or text **988** (US) or your local
emergency number.

## Features

- **I'm Triggered** — a 60-second reset or a guided inquiry for the moment something stirs you.
- **30-Day Training** — one short daily lesson, practice and reflection.
- **Guided meditations** — short and extended sessions, optional voice guidance and ambient sound.
- **The Five A's**, **Daily Declaration**, **Remember Who I Am**, and quick **check-ins** (awareness, emotional
  inventory, release control, evening integration).
- **Consciousness Simulator** — see how attachment, resistance, suppression and healing shape a thought.
- **Relationship Mirror**, **Spiritual Companions** and the **Council of Wisdom** (fully offline; optional live AI).
- **Journal** — structured reflections (trigger, thought, emotion, belief, fear, attachment, response, lesson, loving
  alternative, gratitude), intensity before/after, gentle pattern detection, search, filters and export
  (Markdown, CSV, JSON).
- **Insights** — hand-drawn SVG charts: practices per day, minutes per week, a consistency calendar (no streak
  shaming), recurring emotions, common patterns, intensity shifts, practice mix and a weekly reflection.
- **Daily schedule** — six default moments, snooze / reschedule / skip kindly, custom slots, in-app and notification
  reminders, and calendar export (`.ics`, daily repeating with alarms).
- **Accessibility** — text size, reduced motion (device / on / off), haptics, dictation in text fields, large tap
  targets, works one-handed.
- **Offline** — after the first visit, the whole app works without a connection.

## Run it

```bash
npm install
npm run dev       # development server (http://localhost:5173, also on your LAN)
npm run build     # production build in dist/
npm run preview   # serve the production build (http://localhost:4173)
```

The service worker is registered only in production builds (`npm run build` + `npm run preview`, or any static host).
The build uses relative paths, so `dist/` can be hosted from any folder or sub-path (GitHub Pages, Netlify, a NAS…).

## Install on iPhone

1. Open the app's URL in **Safari** (it must be served over HTTPS, or `localhost`).
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Launch REMEMBER from the Home Screen. It opens full-screen and works offline.

Notifications on iPhone need iOS 16.4 or later and the app opened from the Home Screen. Web apps cannot wake a
closed phone at an exact time, so for reliable reminders use **Schedule → Add all to calendar (.ics)**.

Android: open in Chrome → menu → **Install app**.

## Privacy model

- Everything — journal, practice history, schedule, settings — is stored **only on this device** in `localStorage`
  (key `remember.v1`). No accounts, analytics, trackers or cloud sync.
- **Export / import / delete** everything from **Settings → Privacy & data**. Journals can be exported separately.
- The only network request the app can make about your content is the **optional live AI companion**, and only when
  you turn it on, enter your own endpoint, and give explicit consent. Only the text you type to a companion is sent;
  journal entries are never sent. The service worker never caches or intercepts cross-origin requests.

## Optional live AI companion

Companions work fully offline with built-in reflections. To use a live model, run the small proxy in `server/`
on a machine you control (your API key stays on that server, never in the app) and paste its URL into
**Settings → Live AI companion**. See [`server/README.md`](server/README.md).

## Project structure

```
remember/
├── index.html                 # app shell, PWA meta tags
├── public/
│   ├── sw.js                  # offline-first service worker + notification clicks
│   ├── manifest.webmanifest   # install metadata
│   └── icon.svg, icon-192.png, icon-512.png
├── server/                    # optional AI proxy (keys live here, never in the app)
└── src/
    ├── main.jsx, App.jsx      # entry, tab shell, reduced motion, reminder loop
    ├── nav.js                 # tiny stack navigator (tabs + pushed screens)
    ├── store.js               # local-first state in localStorage
    ├── styles.css             # design system (midnight / gold / soft light)
    ├── components/            # ui kit, Starfield, Sphere
    ├── content/               # meditations, program, teachings, companions… (original writing)
    ├── lib/                   # patterns, schedule, reminders, ics, speech, sound, haptics, safety…
    └── screens/               # one file (+ optional CSS) per screen, registered in screens/index.js
```

## How it was built — the team

REMEMBER was built by a team of specialised AI agents working in parallel from a shared brief (`TEAM_BRIEF.md`),
each owning its own files:

- **Lead / integrator** — architecture, store, navigation, UI kit, design system and final integration.
- **Content & philosophy** — original meditations, the 30-day program, teachings and companion voices, aligned with
  the core philosophy and its safety boundaries.
- **Practice experiences** — the interactive flows (Triggered, Five A's, check-ins, Mirror, Simulator, Council…).
- **Visuals & motion** — starfield, glowing spheres, sacred geometry and reduced-motion fallbacks.
- **Software development & data storage** — journal, insights charts, schedule, reminders, calendar export,
  settings, privacy/backup, service worker and PWA packaging.
- **Safety & AI** — crisis-aware responses, the optional AI proxy and consent model.
