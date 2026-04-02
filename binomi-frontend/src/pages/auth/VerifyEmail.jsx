import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Logo, Btn } from '../../components/common/UI';
import { authAPI } from '../../services/api';

export default function VerifyEmail() {
  const [code, setCode]       = useState(['','','','','','']);
  const [err, setErr]         = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCd]    = useState(60);
  const [resent, setResent]   = useState(false);
  const inputs = useRef([]);
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email || '';

  useEffect(() => {
    if (countdown > 0) { const t = setTimeout(() => setCd(c=>c-1), 1000); return () => clearTimeout(t); }
  }, [countdown]);

  const handleKey = (i, val) => {
    const n = [...code]; n[i] = val.slice(-1); setCode(n);
    if (val && i<5) inputs.current[i+1]?.focus();
    if (!val && i>0) inputs.current[i-1]?.focus();
  };
  const handlePaste = e => {
    const p = e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);
    if (p.length===6) { setCode(p.split('')); inputs.current[5]?.focus(); }
    e.preventDefault();
  };

  const verify = async () => {
    const full = code.join('');
    if (full.length!==6) { setErr('Veuillez saisir les 6 chiffres'); return; }
    setLoading(true);
    try {
      await authAPI.verify({ email, code: full });
      navigate('/chatbot', { state: { fromRegister: true } });
    } catch {
      setErr('Code incorrect ou expiré'); setCode(['','','','','','']); inputs.current[0]?.focus();
    }
    setLoading(false);
  };

  const resend = async () => {
    if (countdown > 0) return;
    await authAPI.resend({ email });
    setResent(true); setCd(60); setCode(['','','','','','']); setErr(''); inputs.current[0]?.focus();
  };

  return (
    <div style={{ minHeight:'100vh', background:'#111923', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
        <div style={{ position:'absolute', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(46,196,182,.07) 0%,transparent 65%)', top:'50%', left:'50%', transform:'translate(-50%,-50%)' }}/>
        <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:.03 }}>
          <defs><pattern id="gr3" width="55" height="55" patternUnits="userSpaceOnUse"><path d="M55 0L0 0 0 55" fill="none" stroke="#2EC4B6" strokeWidth="1"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gr3)"/>
        </svg>
      </div>
      <div style={{ width:480, position:'relative', zIndex:1 }} className="animate-fadeUp">
        <div style={{ textAlign:'center', marginBottom:32 }}><Logo size={36}/></div>
        <div style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:24, padding:'44px 42px', backdropFilter:'blur(20px)' }}>
          <div style={{ width:68, height:68, borderRadius:'50%', background:'linear-gradient(135deg,#2EC4B6,#22A99D)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 22px', boxShadow:'0 8px 28px rgba(46,196,182,.4)', animation:'bounce 2.5s ease-in-out infinite' }}>
            <svg width="32" height="32" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          </div>
          <h2 style={{ fontSize:26, fontWeight:900, color:'#fff', letterSpacing:'-0.7px', textAlign:'center', marginBottom:8, fontFamily:"'Playfair Display',serif" }}>Vérifiez votre email</h2>
          <p style={{ fontSize:13, color:'#9CA3AF', textAlign:'center', lineHeight:1.6, marginBottom:6 }}>Un code à <strong style={{ color:'#2EC4B6' }}>6 chiffres</strong> a été envoyé à</p>
          <p style={{ fontSize:14, fontWeight:700, textAlign:'center', marginBottom:30 }}>{email}</p>

          <div style={{ display:'flex', gap:9, justifyContent:'center', marginBottom:22 }} onPaste={handlePaste}>
            {code.map((c,i) => (
              <input key={i} ref={el=>inputs.current[i]=el} type="text" inputMode="numeric" maxLength={1} value={c}
                onChange={e=>handleKey(i,e.target.value)}
                onKeyDown={e=>{if(e.key==='Backspace'&&!code[i]&&i>0)inputs.current[i-1]?.focus();}}
                style={{ width:52, height:60, borderRadius:14, background:c?'rgba(46,196,182,0.1)':'rgba(255,255,255,0.05)', border:`2px solid ${c?'#2EC4B6':'rgba(255,255,255,0.1)'}`, textAlign:'center', fontSize:24, fontWeight:800, color:'#fff', outline:'none', transition:'all .2s', fontFamily:"'Playfair Display',serif" }}
              />
            ))}
          </div>

          {err && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:10, padding:'10px 16px', textAlign:'center', fontSize:12, color:'#EF4444', marginBottom:14 }}>&#9888; {err}</div>}
          {resent && <div style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.25)', borderRadius:10, padding:'10px 16px', textAlign:'center', fontSize:12, color:'#10B981', marginBottom:14 }}>Code renvoyé avec succès</div>}

          <Btn full size="lg" onClick={verify} disabled={loading||code.join('').length!==6}>{loading?'Vérification...':'Confirmer'}</Btn>

          <div style={{ textAlign:'center', marginTop:18, fontSize:13, color:'#9CA3AF' }}>
            Pas reçu ?{' '}
            <span onClick={resend} style={{ color:countdown>0?'#6B7280':'#2EC4B6', fontWeight:700, cursor:countdown>0?'not-allowed':'pointer' }}>
              {countdown>0?`Renvoyer dans ${countdown}s`:'Renvoyer'}
            </span>
          </div>
          <div style={{ textAlign:'center', marginTop:10 }}>
            <span style={{ fontSize:12, color:'#6B7280', cursor:'pointer' }} onClick={()=>navigate('/signup')}>Modifier l'adresse email</span>
          </div>
        </div>
      </div>
    </div>
  );
}
