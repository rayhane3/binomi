import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { ColocCard, Card, Badge, Spinner, Btn } from '../../components/common/UI';
import { colocAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const VILLES = ['Toutes','Tunis','Sfax','Sousse','Monastir','Ariana','Ben Arous','La Marsa','Carthage','Hammamet','Kairouan','Djerba'];
const BUDGETS = ['Tous','< 300 DT','300–500 DT','500–800 DT','800+ DT'];

export default function HomePage() {
  const [posts, setPosts]         = useState([]);
  const [matches, setMatches]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [ville, setVille]         = useState('Toutes');
  const [budget, setBudget]       = useState('Tous');
  const [search, setSearch]       = useState('');
  const [showBanner, setBanner]   = useState(true);
  const [selected, setSelected]   = useState(null);
  const { user }                  = useAuth();
  const navigate                  = useNavigate();

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (ville !== 'Toutes') params.ville = ville;
    if (budget !== 'Tous')  params.budget = budget;
    if (search)             params.search = search;
    colocAPI.getAll(params)
      .then(r => setPosts(r.data))
      .catch(() => setPosts(MOCK_POSTS))
      .finally(() => setLoading(false));

    colocAPI.getMatches()
      .then(r => setMatches(r.data.slice(0,3)))
      .catch(() => setMatches(MOCK_POSTS.slice(0,3)));
  }, [ville, budget, search]);

  const filteredPosts = posts.filter(p =>
    p.titre?.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase()) ||
    p.ville?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <Topbar
        title={`Ahlan, ${user?.firstName || 'Bienvenue'}`}
        subtitle={new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
        actions={
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div onClick={()=>navigate('/chatbot')} style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(46,196,182,0.1)', border:'1px solid rgba(46,196,182,0.22)', borderRadius:12, padding:'8px 15px', cursor:'pointer' }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:'#2EC4B6', animation:'pulse 2s ease-in-out infinite' }}/>
              <span style={{ fontSize:12, fontWeight:700, color:'#2EC4B6' }}>Assistant IA</span>
            </div>
          </div>
        }
      />

      <div style={{ padding:'24px 30px', flex:1 }}>

        {/* Profile completion banner */}
        {showBanner && (
          <div className="animate-fadeUp" style={{ background:'linear-gradient(120deg,rgba(46,196,182,0.13),rgba(46,196,182,0.04))', border:'1px solid rgba(46,196,182,0.2)', borderRadius:18, padding:'17px 20px', marginBottom:22, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ display:'flex', alignItems:'center', gap:15 }}>
              <div style={{ width:42, height:42, borderRadius:13, background:'linear-gradient(135deg,#2EC4B6,#22A99D)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 6px 20px rgba(46,196,182,.4)' }}>
                <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/></svg>
              </div>
              <div>
                <div style={{ fontSize:13, fontWeight:700, marginBottom:3 }}>Profil incomplet — Améliorez votre matching</div>
                <div style={{ fontSize:12, color:'#9CA3AF' }}>Répondez à quelques questions pour trouver des colocs vraiment compatibles en Tunisie.</div>
              </div>
            </div>
            <div style={{ display:'flex', gap:8, flexShrink:0 }}>
              <div onClick={()=>setBanner(false)} style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'7px 13px', fontSize:11, cursor:'pointer', color:'#9CA3AF' }}>Plus tard</div>
              <div onClick={()=>navigate('/chatbot')} style={{ background:'linear-gradient(135deg,#2EC4B6,#22A99D)', borderRadius:10, padding:'7px 15px', fontSize:11, cursor:'pointer', fontWeight:700 }}>Compléter votre profil</div>
            </div>
          </div>
        )}

        {/* Matched posts */}
        {matches.length > 0 && (
          <div style={{ marginBottom:28 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
              <div style={{ fontSize:16, fontWeight:800, fontFamily:"'Playfair Display',serif" }}>Recommandés pour vous</div>
              <Badge label="IA Matching" color="#2EC4B6"/>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
              {matches.map(p => (
                <div key={p.id} style={{ position:'relative' }}>
                  <div style={{ position:'absolute', top:-8, right:-8, background:'linear-gradient(135deg,#2EC4B6,#22A99D)', borderRadius:20, padding:'3px 10px', fontSize:10, fontWeight:700, zIndex:2 }}>Recommandé</div>
                  <ColocCard post={p} onClick={() => setSelected(p)}/>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20, flexWrap:'wrap' }}>
          <div style={{ flex:1, minWidth:200, position:'relative' }}>
            <svg style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'#6B7280' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher par titre, ville, description..."
              style={{ width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:12, padding:'11px 14px 11px 38px', fontSize:13, color:'#fff', outline:'none' }}
              onFocus={e=>e.target.style.borderColor='#2EC4B6'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.09)'}
            />
          </div>

          <select value={ville} onChange={e=>setVille(e.target.value)}
            style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:12, padding:'11px 14px', fontSize:13, color:'#fff', outline:'none', cursor:'pointer', appearance:'none', minWidth:140 }}>
            {VILLES.map(v => <option key={v} value={v}>{v}</option>)}
          </select>

          <select value={budget} onChange={e=>setBudget(e.target.value)}
            style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:12, padding:'11px 14px', fontSize:13, color:'#fff', outline:'none', cursor:'pointer', appearance:'none', minWidth:140 }}>
            {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        {/* All listings */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
          <div style={{ fontSize:16, fontWeight:800, fontFamily:"'Playfair Display',serif" }}>
            Toutes les annonces
          </div>
          <span style={{ fontSize:12, color:'#6B7280' }}>{filteredPosts.length} résultat{filteredPosts.length!==1?'s':''}</span>
        </div>

        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', padding:'60px 0' }}><Spinner size={44}/></div>
        ) : filteredPosts.length === 0 ? (
          <div style={{ textAlign:'center', padding:'60px 0', color:'#6B7280' }}>
            <div style={{ fontSize:16, fontWeight:600, marginBottom:8 }}>Aucune annonce trouvée</div>
            <div style={{ fontSize:13 }}>Essayez de modifier vos filtres</div>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:16 }}>
            {filteredPosts.map(p => <ColocCard key={p.id} post={p} onClick={() => setSelected(p)}/>)}
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div style={{ position:'fixed', inset:0, background:'rgba(17,25,35,0.85)', backdropFilter:'blur(8px)', zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}
          onClick={()=>setSelected(null)}>
          <div style={{ background:'#1E2A38', border:'1px solid rgba(255,255,255,0.1)', borderRadius:24, padding:'32px', maxWidth:540, width:'100%', maxHeight:'80vh', overflow:'auto' }}
            onClick={e=>e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
              <div>
                <div style={{ fontSize:22, fontWeight:900, fontFamily:"'Playfair Display',serif", marginBottom:6 }}>{selected.titre}</div>
                <div style={{ display:'flex', gap:8 }}>
                  <Badge label={selected.ville}/>
                  <Badge label={`${selected.loyer || '?'} DT`} color="#F59E0B"/>
                </div>
              </div>
              <div onClick={()=>setSelected(null)} style={{ cursor:'pointer', color:'#6B7280', fontSize:22 }}>×</div>
            </div>
            <p style={{ fontSize:14, color:'#9CA3AF', lineHeight:1.7, marginBottom:20 }}>{selected.description}</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:20 }}>
              {[['Binomes', selected.nombreColoc||'?'],['Type', selected.typeChambre||'?'],['Superficie', `${selected.superficie||'?'} m²`],['Disponible', selected.disponible?'Oui':'Non']].map(([k,v])=>(
                <div key={k} style={{ background:'rgba(255,255,255,0.04)', borderRadius:10, padding:'12px 14px' }}>
                  <div style={{ fontSize:10, color:'#6B7280', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4 }}>{k}</div>
                  <div style={{ fontSize:14, fontWeight:700 }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <Btn full size="lg" onClick={()=>{colocAPI.apply(selected.id);setSelected(null);}}>Envoyer une demande</Btn>
              <Btn variant="ghost" onClick={()=>setSelected(null)}>Fermer</Btn>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

// Mock data for development
const MOCK_POSTS = [
  { id:'1', titre:'Studio moderne Lac 1', description:'Beau studio dans un quartier calme, proche des universités. Cuisine équipée, internet inclus. Idéal pour étudiant sérieux.', ville:'Tunis', loyer:450, nombreColoc:2, typeChambre:'Studio', proprietaire:{firstName:'Amira'}, disponible:true, superficie:65 },
  { id:'2', titre:'Appartement Centre Sousse', description:'Grand appartement T3, colocation de 3 personnes max. Très bien situé, proche mer et faculté. Charges comprises.', ville:'Sousse', loyer:380, nombreColoc:3, typeChambre:'Chambre', proprietaire:{firstName:'Yassine'}, disponible:true, superficie:90 },
  { id:'3', titre:'Chambre meublée Sfax Médina', description:'Chambre individuelle meublée dans appartement partagé. Ambiance studieuse, quartier sécurisé, parking disponible.', ville:'Sfax', loyer:280, nombreColoc:2, typeChambre:'Chambre', proprietaire:{firstName:'Sarra'}, disponible:true, superficie:18 },
  { id:'4', titre:'Coloc Ariana Sup 4 chambres', description:'Appartement 4 chambres idéalement situé entre Sup\'Com et INSAT. WiFi fibre, cuisine moderne, terrasse.', ville:'Ariana', loyer:320, nombreColoc:4, typeChambre:'Chambre', proprietaire:{firstName:'Mohamed'}, disponible:true, superficie:120 },
  { id:'5', titre:'Duplex La Marsa vue mer', description:'Duplex spacieux avec vue partielle sur mer. Colocation 3 personnes, quartier résidentiel calme. Piscine commune.', ville:'La Marsa', loyer:700, nombreColoc:3, typeChambre:'Chambre', proprietaire:{firstName:'Leila'}, disponible:true, superficie:140 },
  { id:'6', titre:'Studio Monastir Centre', description:'Studio T1 bien équipé à deux pas de la faculté et du centre-ville. Tout inclus, accès facile transports.', ville:'Monastir', loyer:350, nombreColoc:1, typeChambre:'Studio', proprietaire:{firstName:'Khaled'}, disponible:true, superficie:45 },
];
