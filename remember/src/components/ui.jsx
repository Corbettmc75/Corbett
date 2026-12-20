// Shared UI kit. All screens use these so the look stays consistent.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { back } from '../nav.js';
import { useDictation, speak, stopSpeaking, ttsSupported } from '../lib/speech.js';
import { buzz } from '../lib/haptics.js';

/** Full screen with sticky header. Pass `back={false}` on tab roots. */
export function Screen({ title, subtitle, children, back: showBack = true, right = null, className = '' }) {
  return (
    <div className={`screen ${className}`}>
      <header className="screen-head">
        {showBack ? (
          <button className="icon-btn" aria-label="Back" onClick={() => { buzz(); back(); }}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        ) : <span className="icon-spacer" />}
        <div className="screen-title">
          {title && <h1>{title}</h1>}
          {subtitle && <p className="muted small">{subtitle}</p>}
        </div>
        {right || <span className="icon-spacer" />}
      </header>
      <div className="screen-body">{children}</div>
    </div>
  );
}

export function Card({ children, className = '', onClick, glow = false, ...rest }) {
  const Tag = onClick ? 'button' : 'section';
  return (
    <Tag className={`card ${glow ? 'card-glow' : ''} ${onClick ? 'card-tap' : ''} ${className}`} onClick={onClick ? (e) => { buzz(); onClick(e); } : undefined} {...rest}>
      {children}
    </Tag>
  );
}

/** variant: primary (gold) | ghost | soft | danger | urgent */
export function Button({ children, variant = 'primary', block = false, className = '', onClick, ...rest }) {
  return (
    <button className={`btn btn-${variant} ${block ? 'btn-block' : ''} ${className}`} onClick={(e) => { buzz(); onClick?.(e); }} {...rest}>
      {children}
    </button>
  );
}

export function Eyebrow({ children }) { return <p className="eyebrow">{children}</p>; }

/** Textarea with optional dictation mic. */
export function Field({ label, value, onChange, placeholder = '', rows = 3, autoFocus = false, id, single = false }) {
  const { listening, start, stop, supported } = useDictation((t) => onChange(((value || '') + ' ' + t).trim()));
  const Comp = single ? 'input' : 'textarea';
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      <span className="field-wrap">
        <Comp id={id} className="input" rows={single ? undefined : rows} value={value || ''} placeholder={placeholder} autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)} />
        {supported && (
          <button type="button" className={`mic ${listening ? 'on' : ''}`} aria-label={listening ? 'Stop dictation' : 'Dictate'}
            onClick={(e) => { e.preventDefault(); listening ? stop() : start(); }}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5 11a7 7 0 0014 0M12 18v3" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
          </button>
        )}
      </span>
    </label>
  );
}

/** 0–10 intensity slider. */
export function Intensity({ label = 'Intensity', value, onChange }) {
  const v = value ?? 5;
  return (
    <label className="field">
      <span className="field-label">{label}: <strong className="gold">{value ?? '—'}</strong><span className="muted"> / 10</span></span>
      <input type="range" min="0" max="10" step="1" value={v} className="range" aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))} />
      <span className="range-legend muted small"><span>calm</span><span>overwhelming</span></span>
    </label>
  );
}

/** Pick one (or many) chips. */
export function Chips({ options, value, onChange, multi = false }) {
  const isOn = (o) => (multi ? (value || []).includes(o) : value === o);
  const toggle = (o) => {
    buzz(6);
    if (!multi) return onChange(value === o ? null : o);
    const s = new Set(value || []); s.has(o) ? s.delete(o) : s.add(o); onChange([...s]);
  };
  return (
    <div className="chips" role="group">
      {options.map((o) => {
        const label = typeof o === 'string' ? o : o.label; const val = typeof o === 'string' ? o : o.value;
        return <button key={val} type="button" className={`chip ${isOn(val) ? 'on' : ''}`} aria-pressed={isOn(val)} onClick={() => toggle(val)}>{label}</button>;
      })}
    </div>
  );
}

/** Bottom sheet modal. */
export function Sheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  // Portal to <body> so the sheet sits above the tab bar on every screen.
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        {title && <h2 className="sheet-title">{title}</h2>}
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Read-aloud toggle for a block of text. Works even if global voice guidance is off. */
export function SpeakButton({ text, label = 'Read aloud' }) {
  const [on, setOn] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  if (!ttsSupported()) return null;
  return (
    <button type="button" className="btn btn-ghost btn-small" onClick={async () => {
      if (on) { stopSpeaking(); setOn(false); return; }
      setOn(true); await speak(text, { force: true }); setOn(false);
    }}>{on ? '■ Stop' : '◐ ' + label}</button>
  );
}

/** Step dots for multi-step flows. */
export function Progress({ step, total }) {
  return (
    <div className="dots" aria-label={`Step ${step + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => <span key={i} className={`dot ${i < step ? 'done' : ''} ${i === step ? 'now' : ''}`} />)}
    </div>
  );
}

let toastSet = null;
export function toast(msg) { toastSet?.(msg); }
export function ToastHost() {
  const [msg, setMsg] = useState('');
  useEffect(() => { toastSet = (m) => { setMsg(m); clearTimeout(toastSet.t); toastSet.t = setTimeout(() => setMsg(''), 2600); }; return () => { toastSet = null; }; }, []);
  // Tap to dismiss.
  return <div className={`toast ${msg ? 'show' : ''}`} role="status" aria-live="polite" title={msg || undefined} onClick={() => setMsg('')}>{msg}</div>;
}

/** Labelled toggle switch. */
export function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="toggle-row">
      <span><span className="toggle-label">{label}</span>{hint && <span className="muted small block">{hint}</span>}</span>
      <input type="checkbox" role="switch" className="switch" checked={!!checked} onChange={(e) => { buzz(6); onChange(e.target.checked); }} />
    </label>
  );
}

export const fmtDate = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const fmtTime = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
export const fmtDateTime = (iso) => `${fmtDate(iso)} · ${fmtTime(iso)}`;
