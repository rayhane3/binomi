import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { ColocCard, Badge, Spinner, Btn } from '../../components/common/UI';
import { colocAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const VILLES = ['Toutes','Tunis','Sfax','Sousse','Monastir','Ariana','Ben Arous','La Marsa','Carthage','Hammamet','Kairouan','Djerba'];
const BUDGETS = ['Tous','< 300 DT','300–500 DT','500–800 DT','800+ DT'];
const TYPES = ['Tous','Studio','Chambre','Appartement','Villa'];

export default function LogementsPage() {
  const [posts, setPosts]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [ville, setVille]       = useState('Toutes');
  const [budget, setBudget]     = useState('Tous');
  const [type, setType]         = useState('Tous');
  const [search, setSearch]     = useState('');
  const [selected, setSelected] = useState(null);
  const [view, setView]         = useState('grid'); // grid | list
  const { user }                = useAuth();
  const navigate                = useNavigate();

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
  }, [ville, budget, search]);

  const filtered = posts.filter(p => {
    const matchType = type === 'Tous' || p.typeChambre === type;
    const matchSearch =
      p.titre?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      p.ville?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <AppLayout>
      <Topbar
        title="Logements"
        subtitle={`${filtered.length} annonce${filtered.length !== 1 ? 's' : ''} disponible${filtered.length !== 1 ? 's' : ''}`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            {/* View toggle */}
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 10, overflow: 'hidden' }}>
              {[['grid', GridIcon], ['list', ListIcon]].map(([v, Icon]) => (
                <button key={v} onClick={() => setView(v)}
                  style={{ background: view === v ? 'rgba(46,196,182,0.2)' : 'transparent', border: 'none', color: view === v ? '#2EC4B6' : '#6B7280', padding: '8px 12px', cursor: 'pointer', transition: 'all .15s' }}>
                  <Icon />
                </button>
              ))}
            </div>
            <button onClick={() => navigate('/home')}
              style={{ background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', border: 'none', color: 'white', borderRadius: 10, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
              + Publier une annonce
            </button>
          </div>
        }
      />

      <div style={{ padding: '24px 30px', flex: 1 }}>

        {/* Search + Filters */}
        <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, padding: '18px 20px', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
              <svg style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#6B7280' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Rechercher titre, ville, description..."
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: '11px 14px 11px 38px', fontSize: 13, color: '#fff', outline: 'none' }}
                onFocus={e => e.target.style.borderColor = '#2EC4B6'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'}
              />
            </div>
            <FilterSelect value={ville} onChange={setVille} options={VILLES} />
            <FilterSelect value={budget} onChange={setBudget} options={BUDGETS} />
            <FilterSelect value={type} onChange={setType} options={TYPES} />
          </div>

          {/* Active filters */}
          {(ville !== 'Toutes' || budget !== 'Tous' || type !== 'Tous' || search) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
              <span style={{ fontSize: 11, color: '#6B7280' }}>Filtres actifs :</span>
              {ville !== 'Toutes' && <FilterChip label={ville} onRemove={() => setVille('Toutes')} />}
              {budget !== 'Tous' && <FilterChip label={budget} onRemove={() => setBudget('Tous')} />}
              {type !== 'Tous' && <FilterChip label={type} onRemove={() => setType('Tous')} />}
              {search && <FilterChip label={`"${search}"`} onRemove={() => setSearch('')} />}
              <button onClick={() => { setVille('Toutes'); setBudget('Tous'); setType('Tous'); setSearch(''); }}
                style={{ background: 'none', border: 'none', color: '#EF4444', fontSize: 11, cursor: 'pointer', marginLeft: 4 }}>
                Tout effacer
              </button>
            </div>
          )}
        </div>

        {/* Stats bar */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Annonces', val: filtered.length, color: '#2EC4B6' },
            { label: 'Disponibles', val: filtered.filter(p => p.disponible).length, color: '#10B981' },
            { label: 'Villes', val: [...new Set(filtered.map(p => p.ville))].length, color: '#F59E0B' },
          ].map(s => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.val}</span>
              <span style={{ fontSize: 12, color: '#6B7280' }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Listings */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><Spinner size={44} /></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#6B7280' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🏠</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#9CA3AF', marginBottom: 8 }}>Aucune annonce trouvée</div>
            <div style={{ fontSize: 13 }}>Essayez de modifier vos filtres</div>
          </div>
        ) : view === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {filtered.map(p => <ColocCard key={p.id} post={p} onClick={() => setSelected(p)} />)}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(p => <ListCard key={p.id} post={p} onClick={() => setSelected(p)} />)}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17,25,35,0.88)', backdropFilter: 'blur(10px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
          onClick={() => setSelected(null)}>
          <div style={{ background: '#1E2A38', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 24, padding: '32px', maxWidth: 560, width: '100%', maxHeight: '85vh', overflow: 'auto', animation: 'fadeUp .25s ease both' }}
            onClick={e => e.stopPropagation()}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900, fontFamily: "'Playfair Display',serif", marginBottom: 8 }}>{selected.titre}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Badge label={selected.ville} />
                  <Badge label={`${selected.loyer || '?'} DT/mois`} color="#F59E0B" />
                  {selected.disponible && <Badge label="Disponible" color="#10B981" />}
                </div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#9CA3AF', width: 32, height: 32, cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
            </div>

            <p style={{ fontSize: 14, color: '#9CA3AF', lineHeight: 1.7, marginBottom: 22 }}>{selected.description}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 22 }}>
              {[['Colocataires', selected.nombreColoc || '?'], ['Type', selected.typeChambre || '?'], ['Superficie', `${selected.superficie || '?'} m²`], ['Propriétaire', selected.proprietaire?.firstName || '?']].map(([k, v]) => (
                <div key={k} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 10, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{k}</div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <Btn full size="lg" onClick={() => { colocAPI.apply(selected.id); setSelected(null); }}>
                Envoyer une demande
              </Btn>
              <Btn variant="ghost" onClick={() => setSelected(null)}>Fermer</Btn>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function FilterSelect({ value, onChange, options }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: '11px 14px', fontSize: 13, color: '#fff', outline: 'none', cursor: 'pointer', appearance: 'none', minWidth: 130 }}>
      {options.map(v => <option key={v} value={v}>{v}</option>)}
    </select>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(46,196,182,0.1)', border: '1px solid rgba(46,196,182,0.22)', borderRadius: 20, padding: '3px 10px', fontSize: 11, color: '#2EC4B6' }}>
      {label}
      <span onClick={onRemove} style={{ cursor: 'pointer', color: '#2EC4B6', fontSize: 14, lineHeight: 1, marginLeft: 2 }}>×</span>
    </div>
  );
}

function ListCard({ post, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', background: hov ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, cursor: 'pointer', transition: 'all .18s' }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg,rgba(46,196,182,0.2),rgba(46,196,182,0.05))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 22 }}>🏠</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{post.titre}</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: '#6B7280' }}>📍 {post.ville}</span>
          <span style={{ fontSize: 11, color: '#6B7280' }}>👥 {post.nombreColoc} pers.</span>
          <span style={{ fontSize: 11, color: '#6B7280' }}>📐 {post.superficie} m²</span>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#F59E0B' }}>{post.loyer} DT</div>
        <div style={{ fontSize: 10, color: '#6B7280' }}>/mois</div>
      </div>
      {post.disponible && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', flexShrink: 0 }} />}
    </div>
  );
}

function GridIcon() { return <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>; }
function ListIcon() { return <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>; }

const MOCK_POSTS = [
  { id: '1', titre: 'Studio moderne Lac 1', description: 'Beau studio dans un quartier calme, proche des universités. Cuisine équipée, internet inclus. Idéal pour étudiant sérieux.', ville: 'Tunis', loyer: 450, nombreColoc: 2, typeChambre: 'Studio', proprietaire: { firstName: 'Amira' }, disponible: true, superficie: 65 },
  { id: '2', titre: 'Appartement Centre Sousse', description: 'Grand appartement T3, colocation de 3 personnes max. Très bien situé, proche mer et faculté. Charges comprises.', ville: 'Sousse', loyer: 380, nombreColoc: 3, typeChambre: 'Chambre', proprietaire: { firstName: 'Yassine' }, disponible: true, superficie: 90 },
  { id: '3', titre: 'Chambre meublée Sfax Médina', description: 'Chambre individuelle meublée dans appartement partagé. Ambiance studieuse, quartier sécurisé, parking disponible.', ville: 'Sfax', loyer: 280, nombreColoc: 2, typeChambre: 'Chambre', proprietaire: { firstName: 'Sarra' }, disponible: true, superficie: 18 },
  { id: '4', titre: "Coloc Ariana Sup'Com 4 chambres", description: "Appartement 4 chambres idéalement situé entre Sup'Com et INSAT. WiFi fibre, cuisine moderne, terrasse.", ville: 'Ariana', loyer: 320, nombreColoc: 4, typeChambre: 'Chambre', proprietaire: { firstName: 'Mohamed' }, disponible: true, superficie: 120 },
  { id: '5', titre: 'Duplex La Marsa vue mer', description: 'Duplex spacieux avec vue partielle sur mer. Colocation 3 personnes, quartier résidentiel calme. Piscine commune.', ville: 'La Marsa', loyer: 700, nombreColoc: 3, typeChambre: 'Chambre', proprietaire: { firstName: 'Leila' }, disponible: true, superficie: 140 },
  { id: '6', titre: 'Studio Monastir Centre', description: 'Studio T1 bien équipé à deux pas de la faculté et du centre-ville. Tout inclus, accès facile transports.', ville: 'Monastir', loyer: 350, nombreColoc: 1, typeChambre: 'Studio', proprietaire: { firstName: 'Khaled' }, disponible: true, superficie: 45 },
];
