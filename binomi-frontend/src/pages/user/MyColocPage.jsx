import React, { useState, useEffect } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Spinner, Badge, Btn } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';

const MEMBER_COLORS = ['#2EC4B6', '#F59E0B', '#EF4444', '#8B5CF6', '#10B981', '#3B82F6'];

export default function MyColocPage() {
  const { user } = useAuth();
  const [tab, setTab]           = useState('membres'); // membres | regles | infos
  const [members, setMembers]   = useState(MOCK_MEMBERS);
  const [rules, setRules]       = useState(MOCK_RULES);
  const [newRule, setNewRule]   = useState('');
  const [editInfo, setEditInfo] = useState(false);
  const [info, setInfo]         = useState(MOCK_INFO);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  const addRule = () => {
    if (!newRule.trim()) return;
    setRules(r => [...r, { id: Date.now(), text: newRule.trim(), votes: 0 }]);
    setNewRule('');
  };

  const voteRule = (id) => {
    setRules(r => r.map(x => x.id === id ? { ...x, votes: x.votes + 1 } : x));
  };

  const removeRule = (id) => {
    setRules(r => r.filter(x => x.id !== id));
  };

  const tabs = [
    { key: 'membres', label: 'Membres', count: members.length },
    { key: 'regles', label: 'Règles', count: rules.length },
    { key: 'infos', label: 'Infos logement' },
  ];

  return (
    <AppLayout>
      <Topbar
        title="Ma Colocation"
        subtitle={info.nom || 'Gérez votre espace partagé'}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setInviteOpen(true)}
              style={{ background: 'rgba(46,196,182,0.1)', border: '1px solid rgba(46,196,182,0.22)', color: '#2EC4B6', borderRadius: 10, padding: '9px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
              + Inviter
            </button>
          </div>
        }
      />

      <div style={{ padding: '24px 30px', flex: 1 }}>

        {/* Coloc header card */}
        <div style={{ background: 'linear-gradient(135deg,rgba(46,196,182,0.12),rgba(46,196,182,0.03))', border: '1px solid rgba(46,196,182,0.2)', borderRadius: 20, padding: '24px 28px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: '0 8px 24px rgba(46,196,182,.35)' }}>🏠</div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 900, fontFamily: "'Playfair Display',serif", marginBottom: 4 }}>{info.nom}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Badge label={`📍 ${info.ville}`} />
                <Badge label={`👥 ${members.length} colocataires`} color="#10B981" />
                <Badge label={`💰 ${info.loyer} DT/mois`} color="#F59E0B" />
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}>Membre depuis</div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Mars 2025</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: 4, width: 'fit-content' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{ background: tab === t.key ? '#2EC4B6' : 'transparent', border: 'none', color: tab === t.key ? '#111923' : '#9CA3AF', borderRadius: 10, padding: '9px 20px', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all .18s', display: 'flex', alignItems: 'center', gap: 6 }}>
              {t.label}
              {t.count !== undefined && (
                <span style={{ background: tab === t.key ? 'rgba(17,25,35,0.25)' : 'rgba(255,255,255,0.08)', borderRadius: 20, padding: '1px 7px', fontSize: 11 }}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* MEMBRES */}
        {tab === 'membres' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
              {members.map((m, i) => (
                <MemberCard key={m.id} member={m} color={MEMBER_COLORS[i % MEMBER_COLORS.length]} isMe={m.email === user?.email} />
              ))}
              {/* Invite slot */}
              <div onClick={() => setInviteOpen(true)}
                style={{ border: '2px dashed rgba(255,255,255,0.1)', borderRadius: 18, padding: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all .2s', minHeight: 160 }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(46,196,182,0.4)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(46,196,182,0.1)', border: '2px dashed rgba(46,196,182,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: '#2EC4B6', marginBottom: 10 }}>+</div>
                <div style={{ fontSize: 13, color: '#6B7280' }}>Inviter un colocataire</div>
              </div>
            </div>
          </div>
        )}

        {/* RÈGLES */}
        {tab === 'regles' && (
          <div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              <input value={newRule} onChange={e => setNewRule(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addRule()}
                placeholder="Ajouter une nouvelle règle de la maison..."
                style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#fff', outline: 'none' }}
                onFocus={e => e.target.style.borderColor = '#2EC4B6'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'}
              />
              <button onClick={addRule}
                style={{ background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', border: 'none', color: 'white', borderRadius: 12, padding: '12px 20px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                Ajouter
              </button>
            </div>

            {rules.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: '#6B7280' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📜</div>
                <div style={{ fontSize: 14 }}>Aucune règle définie. Commencez par en ajouter une !</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {rules.map((rule, i) => <RuleCard key={rule.id} rule={rule} index={i + 1} onVote={voteRule} onRemove={removeRule} />)}
              </div>
            )}
          </div>
        )}

        {/* INFOS */}
        {tab === 'infos' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <button onClick={() => setEditInfo(e => !e)}
                style={{ background: editInfo ? 'linear-gradient(135deg,#2EC4B6,#22A99D)' : 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: editInfo ? '#111923' : '#9CA3AF', borderRadius: 10, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                {editInfo ? '💾 Enregistrer' : '✏️ Modifier'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { label: 'Nom de la coloc', key: 'nom' },
                { label: 'Ville', key: 'ville' },
                { label: 'Adresse', key: 'adresse' },
                { label: 'Loyer total (DT)', key: 'loyer' },
                { label: 'Superficie (m²)', key: 'superficie' },
                { label: 'Nombre de chambres', key: 'chambres' },
              ].map(field => (
                <div key={field.key} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '16px 18px' }}>
                  <div style={{ fontSize: 10, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>{field.label}</div>
                  {editInfo ? (
                    <input value={info[field.key] || ''} onChange={e => setInfo(x => ({ ...x, [field.key]: e.target.value }))}
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(46,196,182,0.3)', borderRadius: 8, padding: '8px 12px', fontSize: 14, color: '#fff', outline: 'none', width: '100%' }} />
                  ) : (
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{info[field.key] || '—'}</div>
                  )}
                </div>
              ))}
            </div>

            {/* Equipements */}
            <div style={{ marginTop: 16, background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '18px 20px' }}>
              <div style={{ fontSize: 10, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Équipements</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['WiFi fibre', 'Cuisine équipée', 'Parking', 'Terrasse', 'Climatisation', 'Lave-linge'].map(eq => (
                  <div key={eq} style={{ background: 'rgba(46,196,182,0.1)', border: '1px solid rgba(46,196,182,0.2)', borderRadius: 20, padding: '5px 14px', fontSize: 12, color: '#2EC4B6' }}>{eq}</div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      {inviteOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17,25,35,0.88)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setInviteOpen(false)}>
          <div style={{ background: '#1E2A38', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: '28px', width: 420, maxWidth: '95vw' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 18, fontWeight: 900, fontFamily: "'Playfair Display',serif", marginBottom: 20 }}>Inviter un colocataire</div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 14 }}>Entrez l'adresse email de votre futur colocataire pour lui envoyer une invitation.</div>
            <input value={inviteEmail} onChange={e => setInviteEmail(e.target.value)}
              placeholder="email@exemple.com"
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '12px 14px', fontSize: 13, color: '#fff', outline: 'none', marginBottom: 16 }}
            />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setInviteOpen(false)} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#9CA3AF', borderRadius: 10, padding: '9px 18px', fontSize: 13, cursor: 'pointer' }}>Annuler</button>
              <button onClick={() => { alert(`Invitation envoyée à ${inviteEmail} !`); setInviteOpen(false); setInviteEmail(''); }}
                style={{ background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', border: 'none', color: 'white', borderRadius: 10, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                Envoyer l'invitation
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function MemberCard({ member, color, isMe }) {
  const initials = `${member.firstName?.[0] || ''}${member.lastName?.[0] || ''}`.toUpperCase();
  return (
    <div style={{ background: 'rgba(255,255,255,0.025)', border: `1px solid ${isMe ? 'rgba(46,196,182,0.3)' : 'rgba(255,255,255,0.07)'}`, borderRadius: 18, padding: '20px', transition: 'all .2s', position: 'relative' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
      onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.025)'}>
      {isMe && <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(46,196,182,0.15)', border: '1px solid rgba(46,196,182,0.3)', borderRadius: 20, padding: '2px 10px', fontSize: 10, color: '#2EC4B6', fontWeight: 700 }}>Vous</div>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <div style={{ width: 50, height: 50, borderRadius: '50%', background: `${color}22`, border: `2px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color, flexShrink: 0 }}>{initials}</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{member.firstName} {member.lastName}</div>
          <div style={{ fontSize: 11, color: '#6B7280' }}>{member.role === 'STUDENT' ? '🎓 Étudiant' : '💼 Travailleur'}</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <InfoRow icon="✉️" label={member.email} />
        <InfoRow icon="📞" label={member.phone || '+216 — — — — — —'} />
        <InfoRow icon="📍" label={member.ville || 'Tunis'} />
      </div>
    </div>
  );
}

function InfoRow({ icon, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#9CA3AF' }}>
      <span style={{ fontSize: 13 }}>{icon}</span>
      {label}
    </div>
  );
}

function RuleCard({ rule, index, onVote, onRemove }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', background: hov ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, transition: 'all .18s' }}>
      <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(46,196,182,0.12)', border: '1px solid rgba(46,196,182,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#2EC4B6', flexShrink: 0 }}>#{index}</div>
      <div style={{ flex: 1, fontSize: 14 }}>{rule.text}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={() => onVote(rule.id)}
          style={{ background: 'rgba(46,196,182,0.1)', border: '1px solid rgba(46,196,182,0.2)', color: '#2EC4B6', borderRadius: 8, padding: '4px 10px', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          👍 {rule.votes}
        </button>
        {hov && (
          <button onClick={() => onRemove(rule.id)}
            style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: '#EF4444', borderRadius: 8, padding: '4px 8px', fontSize: 12, cursor: 'pointer' }}>✕</button>
        )}
      </div>
    </div>
  );
}

const MOCK_MEMBERS = [
  { id: '1', firstName: 'Amira', lastName: 'Belhaj', email: 'amira@example.com', role: 'STUDENT', ville: 'Tunis', phone: '+216 71 234 567' },
  { id: '2', firstName: 'Yassine', lastName: 'Trabelsi', email: 'yassine@example.com', role: 'WORKER', ville: 'Ariana', phone: '+216 55 678 901' },
  { id: '3', firstName: 'Sarra', lastName: 'Mansour', email: 'sarra@example.com', role: 'STUDENT', ville: 'Tunis', phone: '+216 98 345 678' },
];

const MOCK_RULES = [
  { id: 1, text: 'Pas de bruit après 23h en semaine', votes: 4 },
  { id: 2, text: 'Faire la vaisselle dans les 24h', votes: 3 },
  { id: 3, text: 'Partager les frais de ménage équitablement', votes: 5 },
  { id: 4, text: 'Prévenir 48h avant une visite', votes: 2 },
];

const MOCK_INFO = {
  nom: 'Coloc Ariana Sup\'Com',
  ville: 'Ariana',
  adresse: '12 Rue de la Liberté, Ariana 2080',
  loyer: 960,
  superficie: 120,
  chambres: 4,
};
