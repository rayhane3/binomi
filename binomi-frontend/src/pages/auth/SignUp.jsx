import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Logo, Field, Btn } from '../../components/common/UI';
import { authAPI } from '../../services/api';

const VILLES = ['Tunis','Sfax','Sousse','Monastir','Bizerte','Nabeul','Ariana','Ben Arous','La Marsa','Carthage','Hammamet','Kairouan','Gabès','Gafsa','Djerba','Mahdia','Zaghouan','Béja','Jendouba','Le Kef','Sidi Bouzid','Siliana','Tozeur','Tataouine','Médenine','Kebili'];

export default function SignUp() {
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', phone:'', cin:'', ville:'', password:'', confirm:'', role:'', genre:'' });
  const [err, setErr]   = useState({});
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);
  const upd = (k,v) => { setForm(p => ({...p,[k]:v})); setErr(p => ({...p,[k]:null})); };

  const validate = () => {
    const e = {};
    if (step===1) { if(!form.firstName) e.firstName='Requis'; if(!form.lastName) e.lastName='Requis'; if(!form.cin||form.cin.length!==8) e.cin='8 chiffres'; if(!form.genre) e.genre='Requis'; if(!form.role) e.role='Requis'; }
    if (step===2) { if(!form.email||!/\S+@\S+\.\S+/.test(form.email)) e.email='Email invalide'; if(!form.phone||!/^[0-9]{8}$/.test(form.phone)) e.phone='8 chiffres'; if(!form.ville) e.ville='Requis'; }
    if (step===3) { if(!form.password||form.password.length<8) e.password='Min. 8 caractères'; if(form.password!==form.confirm) e.confirm='Ne correspondent pas'; }
    return e;
  };

  const next = () => {
    const e = validate();
    if (Object.keys(e).length) { setErr(e); return; }
    if (step < 3) { setStep(s=>s+1); setErr({}); } else submit();
  };

  const submit = async () => {
    setLoading(true);
    try {
      await authAPI.register(form);
      navigate('/verify', { state: { email: form.email } });
    } catch (ex) {
      setErr({ api: ex.response?.data?.message || "Erreur lors de l'inscription" });
    }
    setLoading(false);
  };

  const steps = ['Identité','Coordonnées','Sécurité'];

  return (
    <div style={{ minHeight:'100vh', background:'#111923', display:'flex', overflow:'hidden', position:'relative' }}>
      {/* BG */}
      <div style={{ position:'absolute', inset:0, pointerEvents:'none', overflow:'hidden' }}>
        <div style={{ position:'absolute', width:700, height:700, borderRadius:'50%', background:'radial-gradient(circle,rgba(46,196,182,.06) 0%,transparent 65%)', top:-250, right:-200 }} />
        <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:.035 }}>
          <defs><pattern id="gr2" width="55" height="55" patternUnits="userSpaceOnUse"><path d="M55 0L0 0 0 55" fill="none" stroke="#2EC4B6" strokeWidth="1"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gr2)"/>
        </svg>
      </div>

      {/* Left */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', padding:'60px 70px', position:'relative', zIndex:1 }}>
        <div className={mounted?'animate-fadeUp':''}><Logo size={42}/></div>
        <div className={mounted?'animate-fadeUp':''} style={{ marginTop:52, animationDelay:'.15s' }}>
          <div style={{ fontSize:46, fontWeight:900, color:'#fff', lineHeight:1.1, letterSpacing:'-2px', fontFamily:"'Playfair Display',serif" }}>
            Votre chez-vous<br/><span style={{ color:'#2EC4B6' }}>en Tunisie.</span>
          </div>
          <p style={{ fontSize:15, color:'#9CA3AF', lineHeight:1.8, maxWidth:380, marginTop:18 }}>
            BINOMI connecte étudiants et jeunes professionnels tunisiens pour vivre en colocation sereine, organisée et équitable.
          </p>
        </div>
        <div className={mounted?'animate-fadeUp':''} style={{ marginTop:36, display:'grid', gridTemplateColumns:'1fr 1fr', gap:11, maxWidth:380, animationDelay:'.28s' }}>
          {[['26 villes','De Tunis à Djerba'],['Étudiants & Pros','ISET, UTT, Grandes Écoles'],['Vérification CIN','Identité sécurisée'],['IA de matching','Colocs compatibles']].map(([t,s],i)=>(
            <div key={i} style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:13, padding:'13px 15px' }}>
              <div style={{ fontSize:12, fontWeight:700, marginBottom:3 }}>{t}</div>
              <div style={{ fontSize:11, color:'#6B7280' }}>{s}</div>
            </div>
          ))}
        </div>
        <div className={mounted?'animate-fadeUp':''} style={{ marginTop:32, animationDelay:'.4s' }}>
          <div style={{ fontSize:10, color:'#6B7280', letterSpacing:'1px', textTransform:'uppercase', marginBottom:13 }}>Processus d'inscription</div>
          {[['01','Créer votre compte','Identité CIN, coordonnées, mot de passe'],['02','Vérifier votre email','Code à 6 chiffres envoyé instantanément'],['03','Compléter votre profil','Chatbot IA pour un matching optimal'],['04','Trouver votre colocation','Logements filtrés selon vos préférences']].map(([n,t,s],i)=>(
            <div key={i} style={{ display:'flex', gap:13, marginBottom:11, alignItems:'flex-start' }}>
              <div style={{ width:28, height:28, borderRadius:8, background:'rgba(46,196,182,0.15)', border:'1px solid rgba(46,196,182,0.22)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:800, color:'#2EC4B6', flexShrink:0, fontFamily:"'Playfair Display',serif" }}>{n}</div>
              <div><div style={{ fontSize:13, fontWeight:600 }}>{t}</div><div style={{ fontSize:11, color:'#6B7280' }}>{s}</div></div>
            </div>
          ))}
        </div>
      </div>

      {/* Right */}
      <div style={{ width:490, display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 44px', position:'relative', zIndex:1 }}>
        <div style={{ width:'100%' }} className={mounted?'animate-fadeUp':''}>
          <div style={{ background:'rgba(255,255,255,0.035)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:24, padding:'38px 40px', backdropFilter:'blur(20px)' }}>

            {/* Stepper */}
            <div style={{ display:'flex', alignItems:'center', marginBottom:26 }}>
              {steps.map((s,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', flex:i<steps.length-1?1:0 }}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                    <div style={{ width:30, height:30, borderRadius:'50%', background:step>i+1?'#2EC4B6':step===i+1?'linear-gradient(135deg,#2EC4B6,#22A99D)':'rgba(255,255,255,0.07)', border:`2px solid ${step>=i+1?'#2EC4B6':'rgba(255,255,255,0.1)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:step>=i+1?'#fff':'#6B7280', transition:'all .3s' }}>
                      {step>i+1 ? '✓' : i+1}
                    </div>
                    <div style={{ fontSize:9, color:step===i+1?'#2EC4B6':'#6B7280', fontWeight:step===i+1?700:400, whiteSpace:'nowrap', letterSpacing:'0.5px' }}>{s}</div>
                  </div>
                  {i<steps.length-1 && <div style={{ flex:1, height:2, background:step>i+1?'#2EC4B6':'rgba(255,255,255,0.08)', margin:'0 7px', marginBottom:18, borderRadius:2, transition:'background .3s' }}/>}
                </div>
              ))}
            </div>

            <h2 style={{ fontSize:22, fontWeight:900, color:'#fff', letterSpacing:'-0.6px', marginBottom:4, fontFamily:"'Playfair Display',serif" }}>
              {step===1?'Votre identité':step===2?'Vos coordonnées':'Sécurité du compte'}
            </h2>
            <p style={{ fontSize:12, color:'#6B7280', marginBottom:20 }}>
              {step===1?'Informations personnelles vérifiées via CIN':step===2?'Votre email recevra un code de confirmation':'Protégez votre compte avec un mot de passe fort'}
            </p>

            {step===1 && <>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <Field label="Prénom" placeholder="Mohamed" value={form.firstName} onChange={e=>upd('firstName',e.target.value)} error={err.firstName} required/>
                <Field label="Nom" placeholder="Ben Ali" value={form.lastName} onChange={e=>upd('lastName',e.target.value)} error={err.lastName} required/>
              </div>
              <Field label="Numéro CIN" placeholder="12345678" value={form.cin} onChange={e=>upd('cin',e.target.value.replace(/\D/g,'').slice(0,8))} error={err.cin} hint="8 chiffres" required/>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <div style={{ marginBottom:14 }}>
                  <div style={{ fontSize:10, fontWeight:600, color:err.genre?'#EF4444':'#6B7280', letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:7 }}>Genre <span style={{ color:'#2EC4B6' }}>*</span></div>
                  <div style={{ display:'flex', gap:8 }}>
                    {['Homme','Femme'].map(g => (
                      <div key={g} onClick={()=>upd('genre',g)} style={{ flex:1, padding:'10px', borderRadius:11, border:`1.5px solid ${form.genre===g?'#2EC4B6':'rgba(255,255,255,0.09)'}`, background:form.genre===g?'rgba(46,196,182,0.1)':'rgba(255,255,255,0.04)', cursor:'pointer', textAlign:'center', fontSize:12, fontWeight:600, color:form.genre===g?'#fff':'#6B7280', transition:'all .2s' }}>
                        {g}
                      </div>
                    ))}
                  </div>
                  {err.genre && <div style={{ fontSize:11, color:'#EF4444', marginTop:5 }}>&#9888; {err.genre}</div>}
                </div>
                <div style={{ marginBottom:14 }}>
                  <div style={{ fontSize:10, fontWeight:600, color:err.role?'#EF4444':'#6B7280', letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:7 }}>Statut <span style={{ color:'#2EC4B6' }}>*</span></div>
                  <select value={form.role} onChange={e=>upd('role',e.target.value)} style={{ width:'100%', background:form.role?'rgba(46,196,182,0.06)':'rgba(255,255,255,0.04)', border:`1.5px solid ${err.role?'#EF4444':'rgba(255,255,255,0.09)'}`, borderRadius:11, padding:'11px 13px', fontSize:13, color:form.role?'#fff':'#6B7280', outline:'none', cursor:'pointer', appearance:'none' }}>
                    <option value="" disabled>Choisir...</option>
                    <option value="STUDENT">Étudiant(e)</option>
                    <option value="WORKER">Jeune travailleur(se)</option>
                  </select>
                  {err.role && <div style={{ fontSize:11, color:'#EF4444', marginTop:5 }}>&#9888; {err.role}</div>}
                </div>
              </div>
            </>}

            {step===2 && <>
              <Field label="Adresse email" type="email" placeholder="votre@email.com" value={form.email} onChange={e=>upd('email',e.target.value)} error={err.email} required hint="Code envoyé ici"/>
              <Field label="Téléphone" placeholder="20 123 456" value={form.phone} onChange={e=>upd('phone',e.target.value.replace(/\D/g,'').slice(0,8))} error={err.phone} hint="+216" required/>
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:10, fontWeight:600, color:err.ville?'#EF4444':'#6B7280', letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:7 }}>Ville <span style={{ color:'#2EC4B6' }}>*</span></div>
                <select value={form.ville} onChange={e=>upd('ville',e.target.value)} style={{ width:'100%', background:form.ville?'rgba(46,196,182,0.06)':'rgba(255,255,255,0.04)', border:`1.5px solid ${err.ville?'#EF4444':'rgba(255,255,255,0.09)'}`, borderRadius:11, padding:'13px 14px', fontSize:14, color:form.ville?'#fff':'#6B7280', outline:'none', cursor:'pointer', appearance:'none' }}>
                  <option value="" disabled>Sélectionner votre ville...</option>
                  {VILLES.map(v=><option key={v} value={v}>{v}</option>)}
                </select>
                {err.ville && <div style={{ fontSize:11, color:'#EF4444', marginTop:5 }}>&#9888; {err.ville}</div>}
              </div>
              <div style={{ background:'rgba(46,196,182,0.07)', border:'1px solid rgba(46,196,182,0.18)', borderRadius:11, padding:'12px 16px', display:'flex', gap:10 }}>
                <div style={{ fontSize:12, color:'#9CA3AF', lineHeight:1.5 }}>Un <strong style={{ color:'#2EC4B6' }}>code de vérification à 6 chiffres</strong> sera envoyé sur votre email après inscription. Valable 10 minutes.</div>
              </div>
            </>}

            {step===3 && <>
              <Field label="Mot de passe" type="password" placeholder="••••••••" value={form.password} onChange={e=>upd('password',e.target.value)} error={err.password} hint="Min. 8 caractères" required/>
              {form.password && (
                <div style={{ marginTop:-8, marginBottom:14 }}>
                  <div style={{ display:'flex', gap:3, marginBottom:5 }}>
                    {[8,12,16].map((len,i) => <div key={i} style={{ flex:1, height:4, borderRadius:4, background:form.password.length>=len?['#EF4444','#F59E0B','#10B981'][i]:'rgba(255,255,255,0.07)', transition:'background .3s' }}/>)}
                  </div>
                  <div style={{ fontSize:10, color:form.password.length<8?'#EF4444':form.password.length<12?'#F59E0B':'#10B981' }}>
                    {form.password.length<8?'Trop court':form.password.length<12?'Acceptable':'Fort'}
                  </div>
                </div>
              )}
              <Field label="Confirmer le mot de passe" type="password" placeholder="••••••••" value={form.confirm} onChange={e=>upd('confirm',e.target.value)} error={err.confirm} required/>
              <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:'12px 16px', marginBottom:6 }}>
                <div style={{ fontSize:12, color:'#9CA3AF', lineHeight:1.7 }}>
                  En créant un compte, vous acceptez les <span style={{ color:'#2EC4B6', cursor:'pointer' }}>Conditions d'Utilisation</span> et la <span style={{ color:'#2EC4B6', cursor:'pointer' }}>Politique de Confidentialité</span> de BINOMI.
                </div>
              </div>
            </>}

            {err.api && <div style={{ fontSize:12, color:'#EF4444', textAlign:'center', marginBottom:14 }}>&#9888; {err.api}</div>}

            <div style={{ display:'flex', gap:10, marginTop:8 }}>
              {step>1 && <Btn variant="ghost" onClick={()=>setStep(s=>s-1)}>Retour</Btn>}
              <Btn full={step===1} onClick={next} disabled={loading} size="lg">
                {loading ? 'Création...' : step<3 ? 'Continuer' : 'Créer mon compte'}
              </Btn>
            </div>

            <div style={{ display:'flex', alignItems:'center', gap:12, margin:'16px 0 13px' }}>
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.06)' }}/>
              <span style={{ fontSize:11, color:'#6B7280' }}>ou</span>
              <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.06)' }}/>
            </div>
            <div style={{ textAlign:'center', fontSize:13, color:'#9CA3AF' }}>
              Déjà inscrit ? <Link to="/login" style={{ color:'#2EC4B6', fontWeight:700 }}>Se connecter</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
