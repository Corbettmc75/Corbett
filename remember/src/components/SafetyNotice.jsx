import { useMemo } from 'react';
import { assessSafety } from '../lib/safety.js';

/** Inline safety card. Renders nothing when no concern is detected. */
export default function SafetyNotice({ text }) {
  const s = useMemo(() => assessSafety(text), [text]);
  if (s.level === 'none') return null;
  const urgent = s.level === 'crisis' || s.level === 'danger';
  return (
    <div className="notice notice-warn" role={urgent ? 'alert' : 'note'} style={{ margin: '0 0 16px' }}>
      <p style={{ margin: '0 0 6px', fontWeight: 600, color: 'var(--white)' }}>{s.title}</p>
      <p style={{ margin: '0 0 10px' }}>{s.message}</p>
      <div style={{ display: 'grid', gap: 8 }}>
        {s.resources.map((r) => {
          const isTel = r.href && /^(tel|sms):/.test(r.href);
          return (
            <div key={r.label}>
              {r.href ? (
                <a href={r.href} className={`btn ${isTel && urgent ? 'btn-urgent' : 'btn-soft'} btn-block`} style={{ textDecoration: 'none', minHeight: 48 }}
                  {...(isTel ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                  {r.label}
                </a>
              ) : <strong>{r.label}</strong>}
              {r.detail && <p className="small muted" style={{ margin: '4px 4px 0' }}>{r.detail}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
