import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../common/UI';

const NAV_USER = [
  { key: '/home',         icon: 'grid',     label: 'Accueil' },
  { key: '/colocs',       icon: 'home',     label: 'Logements' },
  { key: '/my-coloc',     icon: 'users',    label: 'Ma Coloc' },
  { key: '/tasks',        icon: 'check',    label: 'Tâches' },
  { key: '/calendar',     icon: 'calendar', label: 'Calendrier' },
  { key: '/budget',       icon: 'wallet',   label: 'Budget' },
  { key: '/messages',     icon: 'chat',     label: 'Messages' },
];

const NAV_ADMIN = [
  { key: '/admin',         icon: 'grid',   label: 'Dashboard' },
  { key: '/admin/users',   icon: 'users',  label: 'Utilisateurs' },
  { key: '/admin/posts',   icon: 'home',   label: 'Annonces' },
];

const ICONS = {
  grid:     <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  home:     <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M3 12L12 3l9 9"/><path d="M9 21V12h6v9"/><path d="M5 10v11h14V10"/></svg>,
  users:    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.85"/></svg>,
  check:    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  calendar: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  wallet:   <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 13a1 1 0 1 0 2 0 1 1 0 0 0-2 0"/><path d="M2 10h20"/></svg>,
  chat:     <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  bot:      <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><path d="M8 15v2"/><path d="M16 15v2"/></svg>,
  logout:   <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
};

export default function Sidebar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const [hov, setHov] = useState(null);

  const navItems = isAdmin ? NAV_ADMIN : NAV_USER;
  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() : 'U';

  const NavItem = ({ item }) => {
    const active = location.pathname === item.key || location.pathname.startsWith(item.key + '/');
    return (
      <div
        onClick={() => navigate(item.key)}
        onMouseEnter={() => setHov(item.key)}
        onMouseLeave={() => setHov(null)}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '11px 20px', cursor: 'pointer', fontSize: 13,
          fontWeight: active ? 700 : 400,
          color: active ? '#fff' : hov === item.key ? '#fff' : '#6B7280',
          background: active ? 'rgba(46,196,182,0.1)' : hov === item.key ? 'rgba(255,255,255,0.04)' : 'transparent',
          borderLeft: `3px solid ${active ? '#2EC4B6' : 'transparent'}`,
          transition: 'all .18s',
        }}
      >
        <span style={{ flexShrink: 0 }}>{ICONS[item.icon]}</span>
        {item.label}
      </div>
    );
  };

  return (
    <div style={{
      width: 228, background: '#1E2A38',
      borderRight: '1px solid rgba(255,255,255,0.055)',
      display: 'flex', flexDirection: 'column',
      padding: '22px 0', flexShrink: 0, minHeight: '100vh',
    }}>
      <div style={{ padding: '0 20px', marginBottom: 28 }}>
        <Logo size={32} />
      </div>

      {/* Coloc badge */}
      <div style={{ margin: '0 12px 22px', background: 'rgba(46,196,182,0.07)', border: '1px solid rgba(46,196,182,0.18)', borderRadius: 13, padding: '11px 13px' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', marginBottom: 3 }}>
          {isAdmin ? 'Administration' : (user?.currentColoc?.nom || 'Sans colocation')}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', animation: 'pulse 2s ease-in-out infinite' }} />
          <span style={{ fontSize: 10, color: '#9CA3AF' }}>
            {isAdmin ? 'Espace admin' : (user?.ville || 'Tunisie')}
          </span>
        </div>
      </div>

      {/* Nav */}
      <div style={{ flex: 1 }}>
        {navItems.map(item => <NavItem key={item.key} item={item} />)}
      </div>

      {/* Profile btn */}
      {!isAdmin && (
        <div style={{ padding: '0 12px', marginBottom: 10 }}>
          <div
            onClick={() => navigate('/chatbot')}
            style={{ background: 'linear-gradient(135deg,rgba(46,196,182,0.14),rgba(46,196,182,0.05))', border: '1px solid rgba(46,196,182,0.22)', borderRadius: 13, padding: '12px 13px', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{ color: '#2EC4B6' }}>{ICONS.bot}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#2EC4B6' }}>Compléter ton profil</span>
            </div>
            <div style={{ height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${user?.profileComplete || 40}%`, background: 'linear-gradient(90deg,#2EC4B6,#22A99D)', borderRadius: 4 }} />
            </div>
            <div style={{ fontSize: 10, color: '#6B7280', marginTop: 4 }}>{user?.profileComplete || 40}% · Améliore ton matching</div>
          </div>
        </div>
      )}

      {/* User card */}
      <div style={{ padding: '0 12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 13px', borderRadius: 13, background: 'rgba(255,255,255,0.04)', cursor: 'pointer' }}>
          <div style={{ width: 33, height: 33, borderRadius: '50%', background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.firstName} {user?.lastName}
            </div>
            <div style={{ fontSize: 10, color: '#6B7280' }}>{user?.role === 'STUDENT' ? 'Étudiant' : 'Travailleur'}</div>
          </div>
          <span onClick={logout} style={{ fontSize: 12, color: '#6B7280', cursor: 'pointer' }} title="Déconnexion">
            {ICONS.logout}
          </span>
        </div>
      </div>
    </div>
  );
}
