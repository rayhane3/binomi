import React from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../common/UI';

export default function AppLayout({ children }) {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111923' }}>
        <Spinner size={44} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#111923' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {children}
      </main>
    </div>
  );
}

export function Topbar({ title, subtitle, actions }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 30px', borderBottom: '1px solid rgba(255,255,255,0.055)',
      background: 'rgba(17,25,35,0.85)', backdropFilter: 'blur(14px)',
      position: 'sticky', top: 0, zIndex: 20,
    }}>
      <div>
        <div style={{ fontSize: 19, fontWeight: 900, letterSpacing: '-0.5px', fontFamily: "'Playfair Display',serif" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>{subtitle}</div>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10 }}>{actions}</div>}
    </div>
  );
}
