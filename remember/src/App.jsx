import { useEffect } from 'react';
import { useNav, setTab, TABS } from './nav.js';
import { ROOTS, SCREENS } from './screens/index.js';
import { useStore, prefersReducedMotion } from './store.js';
import Starfield from './components/Starfield.jsx';
import { BG_SKY } from './lib/art.js';
import Onboarding from './screens/Onboarding.jsx';
import { ToastHost } from './components/ui.jsx';
import { buzz } from './lib/haptics.js';
import { startAmbient, stopAmbient } from './lib/sound.js';
import { startReminderLoop } from './lib/reminders.js';

const ICONS = {
  home: <><circle cx="12" cy="12" r="4.2" /><circle cx="12" cy="12" r="8.5" opacity=".45" /></>,
  practice: <><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /><circle cx="12" cy="12" r="5" /></>,
  transform: <><path d="M12 3l2.6 5.8L21 9.5l-4.8 4.3 1.4 6.2L12 16.8 6.4 20l1.4-6.2L3 9.5l6.4-.7z" /></>,
  journal: <><path d="M6 3h10a2 2 0 012 2v16l-3-2-3 2-3-2-3 2V5a2 2 0 012-2z" /><path d="M9 8h6M9 12h6" /></>,
  insights: <><path d="M4 20V10M10 20V4M16 20v-8M22 20H2" /></>,
};

export default function App() {
  const nav = useNav();
  const settings = useStore((s) => s.settings);
  const onboarded = useStore((s) => s.profile.onboarded);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduced);
    document.documentElement.style.setProperty('--text-scale', settings.textScale || 1);
  }, [reduced, settings.textScale]);

  useEffect(() => { settings.ambientSound ? startAmbient() : stopAmbient(); }, [settings.ambientSound]);
  useEffect(() => startReminderLoop(), []);

  const top = nav.stack[nav.stack.length - 1];
  const Root = ROOTS[nav.tab];
  const Top = top ? SCREENS[top.name] : null;

  return (
    <div className="app">
      <div className="app-sky" aria-hidden="true" style={{ backgroundImage: `url(${BG_SKY})` }} />
      <Starfield />
      {!onboarded ? (
        <main className="scroll"><Onboarding /></main>
      ) : (
        <>
          <main className="scroll" key={top ? top.key : nav.tab}>
            <div className="page-in">{Top ? <Top params={top.params} /> : <Root />}</div>
          </main>
          <nav className="tabbar" aria-label="Main">
            {TABS.map((t) => (
              <button key={t.id} className={`tab ${nav.tab === t.id && !top ? 'on' : nav.tab === t.id ? 'half' : ''}`}
                aria-current={nav.tab === t.id ? 'page' : undefined}
                onClick={() => { buzz(); setTab(t.id); }}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[t.id]}</svg>
                <span>{t.label}</span>
              </button>
            ))}
          </nav>
        </>
      )}
      <ToastHost />
    </div>
  );
}
