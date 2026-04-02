import React, { useState } from 'react';

/* ── LOGO ────────────────────────────────────────────── */
export function Logo({ size = 38 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
      <div style={{
        width: size, height: size,
        background: 'linear-gradient(135deg,#2EC4B6,#1a8a7e)',
        borderRadius: size * .28,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 6px 22px rgba(46,196,182,.4)', flexShrink: 0,
      }}>
        <svg width={size * .55} height={size * .55} viewBox="0 0 24 24" fill="none">
          <circle cx="7"  cy="12" r="4.5" fill="white" opacity=".9"/>
          <circle cx="17" cy="12" r="4.5" fill="white" opacity=".45"/>
          <circle cx="12" cy="12" r="3.5" fill="white" opacity=".95"/>
        </svg>
      </div>
      <div>
        <div style={{ fontSize: size * .56, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1, fontFamily: "'Playfair Display',serif" }}>BINOMI</div>
        <div style={{ fontSize: size * .24, color: '#2EC4B6', letterSpacing: '1.8px', textTransform: 'uppercase', fontWeight: 600, lineHeight: 1 }}>Tunisie · Colocation</div>
      </div>
    </div>
  );
}

/* ── FIELD ───────────────────────────────────────────── */
export function Field({ label, type = 'text', placeholder, value, onChange, error, icon, hint, required, disabled }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 7 }}>
          <span style={{ fontSize: 10, fontWeight: 600, color: focused ? '#2EC4B6' : '#6B7280', letterSpacing: '0.8px', textTransform: 'uppercase', transition: 'color .2s' }}>{label}</span>
          {required && <span style={{ fontSize: 10, color: '#2EC4B6' }}>*</span>}
          {hint && <span style={{ fontSize: 10, color: '#6B7280', marginLeft: 'auto', textTransform: 'none', letterSpacing: 0 }}>{hint}</span>}
        </div>
      )}
      <div style={{ position: 'relative' }}>
        {icon && (
          <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: focused ? '#2EC4B6' : '#6B7280', pointerEvents: 'none', transition: 'color .2s', fontSize: 15 }}>
            {icon}
          </span>
        )}
        <input
          type={type} placeholder={placeholder} value={value} onChange={onChange} disabled={disabled}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{
            width: '100%',
            background: focused ? 'rgba(46,196,182,0.06)' : 'rgba(255,255,255,0.04)',
            border: `1.5px solid ${error ? '#EF4444' : focused ? '#2EC4B6' : 'rgba(255,255,255,0.09)'}`,
            borderRadius: 12, padding: icon ? '13px 14px 13px 40px' : '13px 16px',
            fontSize: 14, color: '#fff', outline: 'none', transition: 'all .2s',
            opacity: disabled ? 0.6 : 1,
          }}
        />
      </div>
      {error && <div style={{ fontSize: 11, color: '#EF4444', marginTop: 5 }}>&#9888; {error}</div>}
    </div>
  );
}

/* ── BUTTON ──────────────────────────────────────────── */
export function Btn({ children, onClick, disabled, full, size = 'md', variant = 'primary', type = 'button' }) {
  const [h, setH] = useState(false);
  const pad = size === 'lg' ? '16px 28px' : size === 'sm' ? '9px 18px' : '13px 22px';
  const fs  = size === 'lg' ? 15 : size === 'sm' ? 12 : 14;
  const bg  = variant === 'ghost'
    ? (h ? 'rgba(46,196,182,0.12)' : 'rgba(255,255,255,0.05)')
    : variant === 'danger'
    ? (h ? '#dc2626' : '#EF4444')
    : `linear-gradient(135deg,#2EC4B6,#22A99D)`;
  const border = variant === 'ghost'
    ? `1px solid ${h ? 'rgba(46,196,182,0.22)' : 'rgba(255,255,255,0.09)'}`
    : variant === 'danger' ? 'none' : '1px solid transparent';
  return (
    <button
      type={type} onClick={onClick} disabled={disabled}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        width: full ? '100%' : 'auto', border, cursor: disabled ? 'not-allowed' : 'pointer',
        borderRadius: 12, padding: pad, fontSize: fs, fontWeight: 700, color: '#fff',
        opacity: disabled ? .6 : 1, background: bg,
        boxShadow: variant === 'primary' && h ? '0 10px 36px rgba(46,196,182,.5)' : '0 4px 20px rgba(46,196,182,.2)',
        transform: h && !disabled ? 'translateY(-2px)' : 'none', transition: 'all .2s',
      }}
    >{children}</button>
  );
}

/* ── CARD ────────────────────────────────────────────── */
export function Card({ children, style = {}, className = '' }) {
  return (
    <div
      className={className}
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 16, ...style,
      }}
    >{children}</div>
  );
}

/* ── BADGE ───────────────────────────────────────────── */
export function Badge({ label, color = '#2EC4B6' }) {
  return (
    <span style={{
      background: `${color}22`, border: `1px solid ${color}44`,
      borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 600, color,
    }}>{label}</span>
  );
}

/* ── SPINNER ─────────────────────────────────────────── */
export function Spinner({ size = 32 }) {
  return (
    <div style={{ width: size, height: size, border: '3px solid rgba(255,255,255,0.1)', borderTop: '3px solid #2EC4B6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
  );
}

/* ── COLOC CARD ──────────────────────────────────────── */
export function ColocCard({ post, onClick }) {
  const villes = ['Tunis','Sousse','Sfax','Monastir','Ariana','La Marsa','Carthage'];
  const cityBg = ['#1a3040','#1a2840','#1a3028','#2a2040','#1a2838','#1a3048','#2a1a38'];
  const idx = villes.indexOf(post.ville) % cityBg.length;

  return (
    <div
      onClick={onClick}
      className="hover-lift"
      style={{
        background: 'rgba(255,255,255,0.035)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 18, overflow: 'hidden', cursor: 'pointer',
        transition: 'all .25s',
        boxShadow: '0 4px 20px transparent',
      }}
    >
      {/* Image area */}
      <div style={{ height: 160, background: `linear-gradient(135deg, ${cityBg[idx] || '#1a2535'}, #1E2A38)`, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(17,25,35,0.8) 100%)' }} />
        <div style={{ position: 'absolute', top: 14, left: 14 }}>
          <Badge label={post.ville || 'Tunisie'} />
        </div>
        <div style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(17,25,35,0.8)', borderRadius: 10, padding: '4px 10px', fontSize: 13, fontWeight: 700, color: '#2EC4B6' }}>
          {post.loyer || '—'} DT
        </div>
        <div style={{ position: 'absolute', bottom: 14, left: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#fff', fontFamily: "'Playfair Display',serif", letterSpacing: '-0.3px' }}>{post.titre || 'Colocation disponible'}</div>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '16px 18px' }}>
        <p style={{ fontSize: 12, color: '#9CA3AF', lineHeight: 1.6, marginBottom: 14, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {post.description || 'Aucune description fournie.'}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: '5px 10px', fontSize: 11, color: '#9CA3AF' }}>
              {post.nombreColoc || '?'} binomes
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: '5px 10px', fontSize: 11, color: '#9CA3AF' }}>
              {post.typeChambre || 'Chambre'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700 }}>
              {(post.proprietaire?.firstName?.[0] || 'U').toUpperCase()}
            </div>
            <span style={{ fontSize: 11, color: '#6B7280' }}>
              {post.proprietaire?.firstName || 'Utilisateur'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
