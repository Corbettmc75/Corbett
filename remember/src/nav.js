// Tiny stack navigator. Tabs are roots; screens push on top of the current tab.
import { useSyncExternalStore } from 'react';

export const TABS = [
  { id: 'home', label: 'Home' },
  { id: 'practice', label: 'Practice' },
  { id: 'transform', label: 'Transform' },
  { id: 'journal', label: 'Journal' },
  { id: 'insights', label: 'Insights' },
];

let nav = { tab: 'home', stack: [] }; // stack: [{ name, params, key }]
const ls = new Set();
const emit = () => ls.forEach((l) => l());
let k = 0;

export const getNav = () => nav;
export function useNav() { return useSyncExternalStore((l) => (ls.add(l), () => ls.delete(l)), getNav, getNav); }

/** Open a screen by name (see screens/index.js). */
export function go(name, params = {}) {
  nav = { ...nav, stack: [...nav.stack, { name, params, key: ++k }] };
  history.pushState({ d: nav.stack.length }, '');
  emit();
  scrollTop();
}
/** Replace the top screen (used for multi-step flows that finish into a summary). */
export function replace(name, params = {}) {
  nav = { ...nav, stack: [...nav.stack.slice(0, -1), { name, params, key: ++k }] };
  emit();
}
export function back() {
  if (nav.stack.length) history.back(); // popstate handles it
}
export function home() { setTab('home'); }
export function setTab(tab) {
  nav = { tab, stack: [] };
  emit();
  scrollTop();
}
function scrollTop() { requestAnimationFrame(() => document.querySelector('.scroll')?.scrollTo(0, 0)); }

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (nav.stack.length) { nav = { ...nav, stack: nav.stack.slice(0, -1) }; emit(); }
  });
}
