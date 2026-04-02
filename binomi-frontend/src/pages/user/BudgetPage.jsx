import React, { useState } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['Loyer', 'Électricité', 'Internet', 'Eau', 'Courses', 'Ménage', 'Autre'];
const MEMBER_COLORS = ['#2EC4B6', '#F59E0B', '#EF4444', '#8B5CF6', '#10B981'];

const MOCK_MEMBERS = [
  { id: '1', name: 'Amira B.', color: '#2EC4B6' },
  { id: '2', name: 'Yassine T.', color: '#F59E0B' },
  { id: '3', name: 'Sarra M.', color: '#EF4444' },
];

const MOCK_EXPENSES = [
  { id: 1, label: 'Loyer Avril', amount: 960, category: 'Loyer', paidBy: '1', date: '2025-04-01', splitAmong: ['1', '2', '3'] },
  { id: 2, label: 'Facture STEG', amount: 87, category: 'Électricité', paidBy: '2', date: '2025-04-05', splitAmong: ['1', '2', '3'] },
  { id: 3, label: 'Courses Carrefour', amount: 145, category: 'Courses', paidBy: '1', date: '2025-04-08', splitAmong: ['1', '2', '3'] },
  { id: 4, label: 'Internet Topnet', amount: 55, category: 'Internet', paidBy: '3', date: '2025-04-10', splitAmong: ['1', '2', '3'] },
  { id: 5, label: 'Produits ménage', amount: 38, category: 'Ménage', paidBy: '2', date: '2025-04-12', splitAmong: ['1', '2', '3'] },
];

export default function BudgetPage() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState(MOCK_EXPENSES);
  const [members] = useState(MOCK_MEMBERS);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ label: '', amount: '', category: 'Loyer', paidBy: '1', splitAmong: ['1', '2', '3'] });
  const [activeMonth, setActiveMonth] = useState('Avril 2025');
  const [filterCat, setFilterCat] = useState('Toutes');

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = CATEGORIES.map(c => ({
    cat: c,
    total: expenses.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0),
  })).filter(x => x.total > 0);

  // Calcul des soldes
  const balances = members.map(m => {
    const paid = expenses.filter(e => e.paidBy === m.id).reduce((s, e) => s + e.amount, 0);
    const owed = expenses.reduce((s, e) => {
      if (e.splitAmong.includes(m.id)) return s + e.amount / e.splitAmong.length;
      return s;
    }, 0);
    return { ...m, paid, owed, balance: paid - owed };
  });

  const addExpense = () => {
    if (!form.label || !form.amount) return;
    setExpenses(e => [...e, { ...form, id: Date.now(), amount: parseFloat(form.amount), date: new Date().toISOString().slice(0, 10) }]);
    setModal(false);
    setForm({ label: '', amount: '', category: 'Loyer', paidBy: '1', splitAmong: ['1', '2', '3'] });
  };

  const filtered = filterCat === 'Toutes' ? expenses : expenses.filter(e => e.category === filterCat);

  const memberName = (id) => members.find(m => m.id === id)?.name || '?';
  const memberColor = (id) => members.find(m => m.id === id)?.color || '#888';

  return (
    <AppLayout>
      <Topbar
        title="Budget"
        subtitle={`Gestion des dépenses · ${activeMonth}`}
        actions={
          <button onClick={() => setModal(true)}
            style={{ background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', border: 'none', color: 'white', borderRadius: 10, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            + Ajouter une dépense
          </button>
        }
      />

      <div style={{ padding: '24px 30px', flex: 1 }}>

        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
          <SummaryCard label="Total ce mois" value={`${total} DT`} icon="💰" color="#2EC4B6" />
          <SummaryCard label="Par personne" value={`${Math.round(total / members.length)} DT`} icon="👤" color="#F59E0B" />
          <SummaryCard label="Dépenses" value={expenses.length} icon="🧾" color="#8B5CF6" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 18 }}>

          {/* Left: Expense list */}
          <div>
            {/* Filter */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              {['Toutes', ...CATEGORIES].map(c => (
                <button key={c} onClick={() => setFilterCat(c)}
                  style={{ background: filterCat === c ? 'rgba(46,196,182,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${filterCat === c ? 'rgba(46,196,182,0.4)' : 'rgba(255,255,255,0.08)'}`, color: filterCat === c ? '#2EC4B6' : '#9CA3AF', borderRadius: 20, padding: '5px 14px', fontSize: 11, fontWeight: filterCat === c ? 700 : 400, cursor: 'pointer', transition: 'all .15s' }}>
                  {c}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: '#6B7280' }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🧾</div>
                  <div style={{ fontSize: 14 }}>Aucune dépense pour cette catégorie</div>
                </div>
              ) : filtered.map(exp => (
                <ExpenseRow key={exp.id} exp={exp} memberName={memberName} memberColor={memberColor} />
              ))}
            </div>
          </div>

          {/* Right: Balances + breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Balances */}
            <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, padding: '18px 20px' }}>
              <div style={{ fontSize: 14, fontWeight: 800, fontFamily: "'Playfair Display',serif", marginBottom: 14 }}>Soldes</div>
              {balances.map(b => (
                <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${b.color}22`, border: `2px solid ${b.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: b.color, flexShrink: 0 }}>
                    {b.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{b.name}</div>
                    <div style={{ fontSize: 10, color: '#6B7280' }}>Payé {b.paid} DT · Doit {Math.round(b.owed)} DT</div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: b.balance >= 0 ? '#10B981' : '#EF4444' }}>
                    {b.balance >= 0 ? '+' : ''}{Math.round(b.balance)} DT
                  </div>
                </div>
              ))}
            </div>

            {/* Category breakdown */}
            <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, padding: '18px 20px' }}>
              <div style={{ fontSize: 14, fontWeight: 800, fontFamily: "'Playfair Display',serif", marginBottom: 14 }}>Répartition</div>
              {byCategory.map(({ cat, total: catTotal }) => (
                <div key={cat} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: '#9CA3AF' }}>{cat}</span>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{catTotal} DT</span>
                  </div>
                  <div style={{ height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(catTotal / total) * 100}%`, background: 'linear-gradient(90deg,#2EC4B6,#22A99D)', borderRadius: 4, transition: 'width .5s' }} />
                  </div>
                  <div style={{ fontSize: 10, color: '#6B7280', marginTop: 3 }}>{Math.round((catTotal / total) * 100)}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Expense Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17,25,35,0.88)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setModal(false)}>
          <div style={{ background: '#1E2A38', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, padding: '28px', width: 440, maxWidth: '95vw' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 18, fontWeight: 900, fontFamily: "'Playfair Display',serif", marginBottom: 22 }}>Nouvelle dépense</div>

            {[
              { label: 'Description', key: 'label', type: 'text', placeholder: 'Ex: Facture STEG Avril...' },
              { label: 'Montant (DT)', key: 'amount', type: 'number', placeholder: '0.00' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{f.label}</label>
                <input type={f.type} value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 13px', fontSize: 13, color: '#fff', outline: 'none' }} />
              </div>
            ))}

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Catégorie</label>
              <select value={form.category} onChange={e => setForm(x => ({ ...x, category: e.target.value }))}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 13px', fontSize: 13, color: '#fff', outline: 'none' }}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Payé par</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {members.map(m => (
                  <button key={m.id} onClick={() => setForm(x => ({ ...x, paidBy: m.id }))}
                    style={{ flex: 1, background: form.paidBy === m.id ? `${m.color}22` : 'rgba(255,255,255,0.04)', border: `1px solid ${form.paidBy === m.id ? m.color : 'rgba(255,255,255,0.1)'}`, color: form.paidBy === m.id ? m.color : '#9CA3AF', borderRadius: 10, padding: '8px', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all .15s' }}>
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => setModal(false)} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#9CA3AF', borderRadius: 10, padding: '9px 18px', fontSize: 13, cursor: 'pointer' }}>Annuler</button>
              <button onClick={addExpense} style={{ background: 'linear-gradient(135deg,#2EC4B6,#22A99D)', border: 'none', color: 'white', borderRadius: 10, padding: '9px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

function SummaryCard({ label, value, icon, color }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 46, height: 46, borderRadius: 14, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 900, color }}>{value}</div>
        <div style={{ fontSize: 12, color: '#6B7280' }}>{label}</div>
      </div>
    </div>
  );
}

const CAT_ICONS = { Loyer: '🏠', Électricité: '⚡', Internet: '📡', Eau: '💧', Courses: '🛒', Ménage: '🧹', Autre: '📦' };

function ExpenseRow({ exp, memberName, memberColor }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', background: hov ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, transition: 'all .15s' }}>
      <div style={{ width: 38, height: 38, borderRadius: 11, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
        {CAT_ICONS[exp.category] || '📦'}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{exp.label}</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#6B7280' }}>{exp.date}</span>
          <span style={{ fontSize: 10, background: 'rgba(255,255,255,0.05)', borderRadius: 6, padding: '1px 7px', color: '#9CA3AF' }}>{exp.category}</span>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#fff' }}>{exp.amount} DT</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end', marginTop: 3 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: memberColor(exp.paidBy), flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: '#6B7280' }}>{memberName(exp.paidBy)}</span>
        </div>
      </div>
    </div>
  );
}
