// Text-to-speech and voice dictation, both optional and fully on-device where the browser allows.
import { useEffect, useRef, useState } from 'react';
import { getState } from '../store.js';

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function pickVoice() {
  const vs = window.speechSynthesis.getVoices();
  const pref = ['Samantha', 'Karen', 'Moira', 'Serena', 'Google UK English Female', 'Daniel'];
  for (const n of pref) { const v = vs.find((x) => x.name.includes(n)); if (v) return v; }
  return vs.find((v) => v.lang?.startsWith('en')) || null;
}

/** Speak text. Returns a promise resolving when finished or cancelled. force=true ignores the voiceGuidance setting. */
export function speak(text, { force = false, rate } = {}) {
  return new Promise((resolve) => {
    if (!ttsSupported() || (!force && !getState().settings.voiceGuidance) || !text) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate ?? getState().settings.voiceRate ?? 0.9;
    u.pitch = 0.95;
    const v = pickVoice(); if (v) u.voice = v;
    u.onend = resolve; u.onerror = resolve;
    window.speechSynthesis.speak(u);
  });
}
export function stopSpeaking() { if (ttsSupported()) window.speechSynthesis.cancel(); }

const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
export const dictationSupported = () => !!SR;

/** Hook: const { listening, start, stop, supported } = useDictation(text => ...) — calls onText with final transcript chunks. */
export function useDictation(onText) {
  const [listening, setListening] = useState(false);
  const rec = useRef(null);
  const cb = useRef(onText); cb.current = onText;
  useEffect(() => () => rec.current?.abort?.(), []);
  const start = () => {
    if (!SR) return;
    const r = new SR();
    r.lang = navigator.language || 'en-US';
    r.continuous = true; r.interimResults = false;
    r.onresult = (e) => {
      let t = '';
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) t += e.results[i][0].transcript;
      if (t) cb.current(t.trim());
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r; r.start(); setListening(true);
  };
  const stop = () => { rec.current?.stop(); setListening(false); };
  return { listening, start, stop, supported: !!SR };
}
