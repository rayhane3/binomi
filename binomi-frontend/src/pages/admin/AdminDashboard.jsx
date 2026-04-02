import React, { useState, useEffect } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Card, Badge, Btn, Spinner } from '../../components/common/UI';
import { adminAPI, userAPI } from '../../services/api';

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div className="hover-lift" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'18px 20px', boxShadow:'0 4px 20px transparent' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
        <div style={{ width:38, height:38, borderRadius:11, background:`${color}22`, display:'flex', alignItems:'center', justifyContent:'center' }}>{icon}</div>
        <div style={{ width:8, height:8, borderRadius:'50%', background:color, opacity:.7 }}/>
      </div>
      <div style={{ fontSize:28, fontWeight:900, color, letterSpacing:'-1px', lineHeight:1, fontFamily:"'Playfair Display',serif" }}>{value}</div>
      <div style={{ fontSize:12, fontWeight:600, marginTop:4 }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:'#6B7280', marginTop:2 }}>{sub}</div>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats]     = useState(null);
  const [users, setUsers]     = useState([]);
  const [posts, setPosts]     = useState([]);
  const [tab, setTab]         = useState('overview');
  const [loading, setLoading] = useState(true);
  const [uSearch, setUS]      = useState('');
  const [pSearch, setPS]      = useState('');

  useEffect(() => {
    Promise.all([adminAPI.getStats(), userAPI.getAll(), adminAPI.getPosts()])
      .then(([s, u, p]) => { setStats(s.data); setUsers(u.data); setPosts(p.data); })
      .catch(() => { setStats(MOCK_STATS); setUsers(MOCK_USERS); setPosts(MOCK_POSTS); })
      .finally(() => setLoading(false));
  }, []);

  const toggleUser = async (id) => {
    await userAPI.toggleActive(id).catch(()=>{});
    setUsers(p => p.map(u => u.id===id ? {...u, active:!u.active} : u));
  };
  const deleteUser = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    await userAPI.deleteUser(id).catch(()=>{});
    setUsers(p => p.filter(u => u.id!==id));
  };
  const togglePost = async (id) => {
    await adminAPI.togglePost(id).catch(()=>{});
    setPosts(p => p.map(pp => pp.id===id ? {...pp, visible:!pp.visible} : pp));
  };
  const deletePost = async (id) => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    await adminAPI.deletePost(id).catch(()=>{});
    setPosts(p => p.filter(pp => pp.id!==id));
  };

  const fUsers = users.filter(u => `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(uSearch.toLowerCase()));
  const fPosts = posts.filter(p => `${p.titre} ${p.ville} ${p.description}`.toLowerCase().includes(pSearch.toLowerCase()));

  const tabs = [
    { key:'overview',  label:'Vue d\'ensemble' },
    { key:'users',     label:`Utilisateurs (${users.length})` },
    { key:'posts',     label:`Annonces (${posts.length})` },
  ];

  if (loading) return <AppLayout><div style={{ display:'flex', justifyContent:'center', padding:'80px 0' }}><Spinner size={44}/></div></AppLayout>;

  return (
    <AppLayout>
      <Topbar title="Administration BINOMI" subtitle="Tableau de bord · Gestion de la plateforme"/>

      <div style={{ padding:'24px 30px' }}>
        {/* Tabs */}
        <div style={{ display:'flex', gap:4, marginBottom:24, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:4, width:'fit-content' }}>
          {tabs.map(t => (
            <div key={t.key} onClick={()=>setTab(t.key)}
              style={{ padding:'9px 20px', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:tab===t.key?700:500, background:tab===t.key?'rgba(46,196,182,0.12)':'transparent', color:tab===t.key?'#2EC4B6':'#9CA3AF', border:`1px solid ${tab===t.key?'rgba(46,196,182,0.25)':'transparent'}`, transition:'all .2s' }}>
              {t.label}
            </div>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }} className="animate-fadeUp">
              <StatCard label="Utilisateurs" value={stats?.totalUsers||0} sub="inscrits" color="#2EC4B6"
                icon={<svg width="18" height="18" fill="none" stroke="#2EC4B6" strokeWidth="2" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>}/>
              <StatCard label="Annonces actives" value={stats?.activePosts||0} sub="logements publiés" color="#F59E0B"
                icon={<svg width="18" height="18" fill="none" stroke="#F59E0B" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 12L12 3l9 9"/><path d="M9 21V12h6v9"/></svg>}/>
              <StatCard label="Demandes en attente" value={stats?.pendingRequests||0} sub="à traiter" color="#7C6FCD"
                icon={<svg width="18" height="18" fill="none" stroke="#7C6FCD" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}/>
              <StatCard label="Matchings réalisés" value={stats?.matchings||0} sub="ce mois" color="#10B981"
                icon={<svg width="18" height="18" fill="none" stroke="#10B981" strokeWidth="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>}/>
            </div>

            {/* Charts section */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
              {/* Users by city */}
              <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'20px' }}>
                <div style={{ fontSize:14, fontWeight:800, marginBottom:16, fontFamily:"'Playfair Display',serif" }}>Utilisateurs par ville</div>
                {(stats?.byCity || MOCK_STATS.byCity).map((c,i) => (
                  <div key={i} style={{ marginBottom:12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                      <span style={{ fontSize:12, fontWeight:500 }}>{c.ville}</span>
                      <span style={{ fontSize:12, fontWeight:700, color:'#2EC4B6' }}>{c.count}</span>
                    </div>
                    <div style={{ height:6, background:'rgba(255,255,255,0.06)', borderRadius:6, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${(c.count/Math.max(...(stats?.byCity||MOCK_STATS.byCity).map(x=>x.count)))*100}%`, background:'linear-gradient(90deg,#2EC4B6,#22A99D)', borderRadius:6, transition:'width .5s' }}/>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent activity */}
              <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'20px' }}>
                <div style={{ fontSize:14, fontWeight:800, marginBottom:16, fontFamily:"'Playfair Display',serif" }}>Activité récente</div>
                {(stats?.recentActivity || MOCK_STATS.recentActivity).map((a,i) => (
                  <div key={i} style={{ display:'flex', gap:12, padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ width:34, height:34, borderRadius:10, background:'rgba(46,196,182,0.1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <svg width="15" height="15" fill="none" stroke="#2EC4B6" strokeWidth="2" viewBox="0 0 24 24">{a.type==='user'?<><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></>:<><path d="M3 12L12 3l9 9"/><path d="M9 21V12h6v9"/></>}</svg>
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:12, fontWeight:600 }}>{a.text}</div>
                      <div style={{ fontSize:11, color:'#6B7280' }}>{a.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Role distribution */}
            <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'20px' }}>
              <div style={{ fontSize:14, fontWeight:800, marginBottom:16, fontFamily:"'Playfair Display',serif" }}>Répartition des profils</div>
              <div style={{ display:'flex', gap:16 }}>
                {[['Étudiants', stats?.students||62,'#2EC4B6'],['Travailleurs', stats?.workers||38,'#F59E0B']].map(([label,pct,color])=>(
                  <div key={label} style={{ flex:1, background:'rgba(255,255,255,0.03)', borderRadius:12, padding:'16px', textAlign:'center' }}>
                    <div style={{ fontSize:32, fontWeight:900, color, fontFamily:"'Playfair Display',serif" }}>{pct}%</div>
                    <div style={{ fontSize:12, color:'#9CA3AF', marginTop:4 }}>{label}</div>
                    <div style={{ height:4, background:'rgba(255,255,255,0.06)', borderRadius:4, overflow:'hidden', marginTop:10 }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:color, borderRadius:4 }}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div className="animate-fadeUp">
            <div style={{ display:'flex', gap:12, marginBottom:20 }}>
              <div style={{ flex:1, position:'relative' }}>
                <svg style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'#6B7280' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input value={uSearch} onChange={e=>setUS(e.target.value)} placeholder="Rechercher par nom, email..."
                  style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:12, padding:'11px 14px 11px 38px', fontSize:13, color:'#fff', outline:'none' }}
                  onFocus={e=>e.target.style.borderColor='#2EC4B6'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.09)'}
                />
              </div>
            </div>

            <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, overflow:'hidden' }}>
              <div style={{ display:'grid', gridTemplateColumns:'2fr 2fr 1fr 1fr 1fr 120px', gap:0, padding:'12px 20px', background:'rgba(255,255,255,0.04)', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
                {['Utilisateur','Email','Ville','Rôle','Statut','Actions'].map(h=>(
                  <div key={h} style={{ fontSize:10, fontWeight:700, color:'#6B7280', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</div>
                ))}
              </div>

              {fUsers.map((u,i) => (
                <div key={u.id||i} style={{ display:'grid', gridTemplateColumns:'2fr 2fr 1fr 1fr 1fr 120px', gap:0, padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.04)', alignItems:'center' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:32, height:32, borderRadius:'50%', background:`linear-gradient(135deg,#2EC4B6,#22A99D)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800, flexShrink:0 }}>
                      {`${u.firstName?.[0]||''}${u.lastName?.[0]||''}`.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize:13, fontWeight:600 }}>{u.firstName} {u.lastName}</div>
                      <div style={{ fontSize:10, color:'#6B7280' }}>CIN: {u.cin||'—'}</div>
                    </div>
                  </div>
                  <div style={{ fontSize:13, color:'#9CA3AF' }}>{u.email}</div>
                  <div style={{ fontSize:13, color:'#9CA3AF' }}>{u.ville||'—'}</div>
                  <div><Badge label={u.role==='STUDENT'?'Étudiant':'Travailleur'} color={u.role==='STUDENT'?'#2EC4B6':'#F59E0B'}/></div>
                  <div><Badge label={u.active!==false?'Actif':'Inactif'} color={u.active!==false?'#10B981':'#EF4444'}/></div>
                  <div style={{ display:'flex', gap:6 }}>
                    <button onClick={()=>toggleUser(u.id)} style={{ background:u.active!==false?'rgba(239,68,68,0.1)':'rgba(16,185,129,0.1)', border:`1px solid ${u.active!==false?'rgba(239,68,68,0.3)':'rgba(16,185,129,0.3)'}`, borderRadius:8, padding:'5px 10px', fontSize:11, color:u.active!==false?'#EF4444':'#10B981', cursor:'pointer', fontWeight:600 }}>
                      {u.active!==false?'Désactiver':'Activer'}
                    </button>
                    <button onClick={()=>deleteUser(u.id)} style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, padding:'5px 8px', fontSize:11, color:'#EF4444', cursor:'pointer' }}>
                      <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                    </button>
                  </div>
                </div>
              ))}

              {fUsers.length === 0 && (
                <div style={{ textAlign:'center', padding:'40px', color:'#6B7280' }}>Aucun utilisateur trouvé</div>
              )}
            </div>
          </div>
        )}

        {/* POSTS */}
        {tab === 'posts' && (
          <div className="animate-fadeUp">
            <div style={{ display:'flex', gap:12, marginBottom:20 }}>
              <div style={{ flex:1, position:'relative' }}>
                <svg style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'#6B7280' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input value={pSearch} onChange={e=>setPS(e.target.value)} placeholder="Rechercher une annonce..."
                  style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:12, padding:'11px 14px 11px 38px', fontSize:13, color:'#fff', outline:'none' }}
                  onFocus={e=>e.target.style.borderColor='#2EC4B6'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.09)'}
                />
              </div>
            </div>

            <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, overflow:'hidden' }}>
              <div style={{ display:'grid', gridTemplateColumns:'2.5fr 1.5fr 1fr 1fr 1fr 120px', padding:'12px 20px', background:'rgba(255,255,255,0.04)', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
                {['Annonce','Propriétaire','Ville','Loyer','Statut','Actions'].map(h=>(
                  <div key={h} style={{ fontSize:10, fontWeight:700, color:'#6B7280', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</div>
                ))}
              </div>

              {fPosts.map((p,i) => (
                <div key={p.id||i} style={{ display:'grid', gridTemplateColumns:'2.5fr 1.5fr 1fr 1fr 1fr 120px', padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.04)', alignItems:'center' }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600 }}>{p.titre}</div>
                    <div style={{ fontSize:10, color:'#6B7280', marginTop:2, display:'-webkit-box', WebkitLineClamp:1, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{p.description}</div>
                  </div>
                  <div style={{ fontSize:13, color:'#9CA3AF' }}>{p.proprietaire?.firstName} {p.proprietaire?.lastName}</div>
                  <div><Badge label={p.ville} color="#2EC4B6"/></div>
                  <div style={{ fontSize:13, fontWeight:700, color:'#F59E0B' }}>{p.loyer} DT</div>
                  <div><Badge label={p.visible!==false?'Visible':'Masqué'} color={p.visible!==false?'#10B981':'#EF4444'}/></div>
                  <div style={{ display:'flex', gap:6 }}>
                    <button onClick={()=>togglePost(p.id)} style={{ background:p.visible!==false?'rgba(239,68,68,0.1)':'rgba(16,185,129,0.1)', border:`1px solid ${p.visible!==false?'rgba(239,68,68,0.3)':'rgba(16,185,129,0.3)'}`, borderRadius:8, padding:'5px 10px', fontSize:11, color:p.visible!==false?'#EF4444':'#10B981', cursor:'pointer', fontWeight:600 }}>
                      {p.visible!==false?'Masquer':'Afficher'}
                    </button>
                    <button onClick={()=>deletePost(p.id)} style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, padding:'5px 8px', fontSize:11, color:'#EF4444', cursor:'pointer' }}>
                      <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                    </button>
                  </div>
                </div>
              ))}
              {fPosts.length === 0 && <div style={{ textAlign:'center', padding:'40px', color:'#6B7280' }}>Aucune annonce trouvée</div>}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// Mock data
const MOCK_STATS = {
  totalUsers:48, activePosts:23, pendingRequests:7, matchings:14,
  students:62, workers:38,
  byCity:[{ville:'Tunis',count:24},{ville:'Sousse',count:11},{ville:'Sfax',count:7},{ville:'Monastir',count:4},{ville:'Ariana',count:2}],
  recentActivity:[
    {type:'user', text:'Nouvel utilisateur : Mohamed B.', time:'Il y a 5 min'},
    {type:'post', text:'Nouvelle annonce publiée à Sousse', time:'Il y a 23 min'},
    {type:'user', text:'Profil complété : Amira K.', time:'Il y a 1h'},
    {type:'post', text:'Demande de colocation acceptée', time:'Il y a 2h'},
  ],
};
const MOCK_USERS = [
  { id:'1', firstName:'Mohamed', lastName:'Ben Ali', email:'m.benali@email.com', cin:'12345678', ville:'Tunis', role:'STUDENT', active:true },
  { id:'2', firstName:'Amira', lastName:'Karim', email:'a.karim@email.com', cin:'87654321', ville:'Sousse', role:'WORKER', active:true },
  { id:'3', firstName:'Yassine', lastName:'Laabidi', email:'y.laabidi@email.com', cin:'11223344', ville:'Sfax', role:'STUDENT', active:false },
  { id:'4', firstName:'Sarra', lastName:'Mansouri', email:'s.mansouri@email.com', cin:'44332211', ville:'Monastir', role:'WORKER', active:true },
];
const MOCK_POSTS = [
  { id:'1', titre:'Studio Lac 1', description:'Beau studio calme', ville:'Tunis', loyer:450, visible:true, proprietaire:{firstName:'Mohamed', lastName:'B.'} },
  { id:'2', titre:'T3 Centre Sousse', description:'Grand appartement', ville:'Sousse', loyer:380, visible:true, proprietaire:{firstName:'Amira', lastName:'K.'} },
  { id:'3', titre:'Chambre Sfax', description:'Chambre meublée', ville:'Sfax', loyer:280, visible:false, proprietaire:{firstName:'Yassine', lastName:'L.'} },
];
