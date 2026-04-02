import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Logo, Field, Btn } from '../../components/common/UI';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [err, setErr]         = useState({});
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const navigate  = useNavigate();
  const { login } = useAuth();

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);

  const upd = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErr(p => ({ ...p, [k]: null })); };

  const submit = async () => {
    const e = {};
    if (!form.email)    e.email    = 'Email requis';
    if (!form.password) e.password = 'Mot de passe requis';
    if (Object.keys(e).length) { setErr(e); return; }
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      login(res.data.token, res.data.user);
      if (res.data.user?.roles?.includes('ROLE_ADMIN')) navigate('/admin');
      else navigate('/home');
    } catch (ex) {
      setErr({ api: ex.response?.data?.message || 'Email ou mot de passe incorrect' });
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#111923', display: 'flex', overflow: 'hidden', position: 'relative' }}>
      {/* BG decorations */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle,rgba(46,196,182,.06) 0%,transparent 65%)', top: -200, left: -200 }} />
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(46,196,182,.04) 0%,transparent 65%)', bottom: -80, right: 80 }} />
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: .035 }}>
          <defs><pattern id="gr" width="55" height="55" patternUnits="userSpaceOnUse"><path d="M55 0L0 0 0 55" fill="none" stroke="#2EC4B6" strokeWidth="1"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gr)"/>
        </svg>
      </div>

      {/* Left panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 70px', position: 'relative', zIndex: 1 }}>
        <div className={mounted ? 'animate-fadeUp' : ''} style={{ animationDelay: '0s' }}>
          <Logo size={42} />
        </div>

        <div className={mounted ? 'animate-fadeUp' : ''} style={{ marginTop: 52, animationDelay: '.15s' }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: '#fff', lineHeight: 1.1, letterSpacing: '-2px', fontFamily: "'Playfair Display',serif" }}>
            Bienvenue<br />sur <span style={{ color: '#2EC4B6' }}>BINOMI.</span>
          </div>
          <p style={{ fontSize: 15, color: '#9CA3AF', lineHeight: 1.8, maxWidth: 400, marginTop: 18 }}>
            La première plateforme tunisienne de colocation intelligente. Tunis, Sousse, Sfax, Monastir et 22 autres villes.
          </p>
        </div>

        <div className={mounted ? 'animate-fadeUp' : ''} style={{ marginTop: 40, maxWidth: 400, animationDelay: '.3s' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 17, padding: '18px 22px' }}>
            <div style={{ fontSize: 11, color: '#6B7280', marginBottom: 12, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Logements actifs en Tunisie</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {[['Tunis','47'],['Sousse','23'],['Sfax','18'],['Monastir','12'],['Ariana','9']].map(([v,n]) => (
                <div key={v} style={{ background: 'rgba(46,196,182,0.08)', border: '1px solid rgba(46,196,182,0.22)', borderRadius: 9, padding: '7px 13px' }}>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{v}</div>
                  <div style={{ fontSize: 10, color: '#2EC4B6' }}>{n} offres</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right form */}
      <div style={{ width: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 50px', position: 'relative', zIndex: 1 }}>
        <div style={{ width: '100%' }} className={mounted ? 'animate-fadeUp' : ''}>
          <div style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 24, padding: '42px 38px', backdropFilter: 'blur(20px)' }}>
            <h2 style={{ fontSize: 25, fontWeight: 900, color: '#fff', letterSpacing: '-0.8px', marginBottom: 5, fontFamily: "'Playfair Display',serif" }}>Bon retour</h2>
            <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 28 }}>Connectez-vous à votre espace BINOMI</p>

            <Field label="Adresse email" type="email" placeholder="votre@email.com" value={form.email} onChange={e => upd('email', e.target.value)} error={err.email} />
            <Field label="Mot de passe" type="password" placeholder="••••••••" value={form.password} onChange={e => upd('password', e.target.value)} error={err.password} />

            <div style={{ textAlign: 'right', marginTop: -6, marginBottom: 20 }}>
              <span style={{ fontSize: 12, color: '#2EC4B6', cursor: 'pointer', fontWeight: 500 }}>Mot de passe oublié ?</span>
            </div>

            {err.api && <div style={{ fontSize: 12, color: '#EF4444', textAlign: 'center', marginBottom: 14 }}>&#9888; {err.api}</div>}

            <Btn full size="lg" onClick={submit} disabled={loading}>{loading ? 'Connexion...' : 'Se connecter'}</Btn>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0 16px' }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
              <span style={{ fontSize: 11, color: '#6B7280' }}>ou</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
            </div>

            <div style={{ textAlign: 'center', fontSize: 13, color: '#9CA3AF' }}>
              Pas encore inscrit ?{' '}
              <Link to="/signup" style={{ color: '#2EC4B6', fontWeight: 700 }}>Créer un compte</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
