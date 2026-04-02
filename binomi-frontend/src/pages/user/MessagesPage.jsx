import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { useAuth } from '../../context/AuthContext';

const MOCK_CONVERSATIONS = [
  {
    id: '1', type: 'group', name: 'Coloc Ariana 🏠', avatar: '🏠', unread: 3,
    lastMessage: 'Yassine: quelqu\'un peut faire les courses ce soir ?', lastTime: '14:32',
    members: ['Amira', 'Yassine', 'Sarra'],
    messages: [
      { id: 1, from: 'Amira B.', fromId: '1', text: 'Bonjour tout le monde ! 👋', time: '09:10', mine: false },
      { id: 2, from: 'Yassine T.', fromId: '2', text: 'Salut ! Comment ça va ?', time: '09:15', mine: false },
      { id: 3, fromId: 'me', text: 'Ça va bien merci !', time: '09:20', mine: true },
      { id: 4, from: 'Sarra M.', fromId: '3', text: 'Rappel : on doit payer le loyer avant le 5 avril', time: '10:00', mine: false },
      { id: 5, fromId: 'me', text: 'Je l\'ai déjà fait 👍', time: '10:05', mine: true },
      { id: 6, from: 'Yassine T.', fromId: '2', text: 'quelqu\'un peut faire les courses ce soir ?', time: '14:32', mine: false },
    ],
  },
  {
    id: '2', type: 'direct', name: 'Amira Belhaj', avatar: '🧑', unread: 0,
    lastMessage: 'D\'accord, à ce soir !', lastTime: '11:20',
    messages: [
      { id: 1, from: 'Amira B.', fromId: '1', text: 'Salut, tu peux m\'envoyer le code wifi ?', time: '11:10', mine: false },
      { id: 2, fromId: 'me', text: 'Bien sûr ! C\'est : Binomi2024#', time: '11:15', mine: true },
      { id: 3, from: 'Amira B.', fromId: '1', text: 'D\'accord, à ce soir !', time: '11:20', mine: false },
    ],
  },
  {
    id: '3', type: 'direct', name: 'Yassine Trabelsi', avatar: '👨', unread: 1,
    lastMessage: 'Tu peux ouvrir la porte ?', lastTime: 'Hier',
    messages: [
      { id: 1, from: 'Yassine T.', fromId: '2', text: 'Salut, je suis en bas...', time: 'Hier 19:30', mine: false },
      { id: 2, from: 'Yassine T.', fromId: '2', text: 'Tu peux ouvrir la porte ?', time: 'Hier 19:31', mine: false },
    ],
  },
];

const MEMBER_COLORS = { '1': '#2EC4B6', '2': '#F59E0B', '3': '#EF4444', me: '#8B5CF6' };

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState(MOCK_CONVERSATIONS);
  const [active, setActive] = useState(MOCK_CONVERSATIONS[0]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [active?.messages?.length]);

  const send = () => {
    if (!text.trim()) return;
    const msg = { id: Date.now(), fromId: 'me', text: text.trim(), time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), mine: true };
    const updated = conversations.map(c =>
      c.id === active.id
        ? { ...c, messages: [...c.messages, msg], lastMessage: text.trim(), lastTime: msg.time }
        : c
    );
    setConversations(updated);
    setActive(updated.find(c => c.id === active.id));
    setText('');
  };

  const filteredConvs = conversations.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectConv = (conv) => {
    // Mark as read
    const updated = conversations.map(c => c.id === conv.id ? { ...c, unread: 0 } : c);
    setConversations(updated);
    setActive({ ...conv, unread: 0 });
  };

  return (
    <AppLayout>
      <div style={{ display: 'flex', flex: 1, height: 'calc(100vh - 0px)', overflow: 'hidden' }}>

        {/* Sidebar: conversations list */}
        <div style={{ width: 300, borderRight: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          {/* Header */}
          <div style={{ padding: '20px 18px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <div style={{ fontSize: 17, fontWeight: 900, fontFamily: "'Playfair Display',serif", marginBottom: 12 }}>Messages</div>
            <div style={{ position: 'relative' }}>
              <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#6B7280' }} width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..."
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '8px 12px 8px 30px', fontSize: 12, color: '#fff', outline: 'none' }} />
            </div>
          </div>

          {/* Conversation list */}
          <div style={{ flex: 1, overflow: 'auto' }}>
            {filteredConvs.map(conv => (
              <ConvItem key={conv.id} conv={conv} active={active?.id === conv.id} onClick={() => selectConv(conv)} />
            ))}
          </div>
        </div>

        {/* Main: chat window */}
        {active ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Chat header */}
            <div style={{ padding: '14px 22px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(17,25,35,0.5)', backdropFilter: 'blur(10px)' }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(46,196,182,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{active.avatar}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{active.name}</div>
                {active.type === 'group' && (
                  <div style={{ fontSize: 11, color: '#6B7280' }}>{active.members.join(', ')}</div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <IconButton title="Appel">
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.09 6.09l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </IconButton>
                <IconButton title="Info">
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                </IconButton>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflow: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {active.messages.map((msg, i) => {
                const prevMsg = active.messages[i - 1];
                const showName = !msg.mine && active.type === 'group' && prevMsg?.fromId !== msg.fromId;
                return (
                  <MessageBubble key={msg.id} msg={msg} showName={showName} color={MEMBER_COLORS[msg.fromId] || '#888'} />
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '14px 22px', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(17,25,35,0.3)' }}>
              <input
                value={text} onChange={e => setText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
                placeholder="Écrire un message..."
                style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 12, padding: '11px 16px', fontSize: 13, color: '#fff', outline: 'none', resize: 'none' }}
                onFocus={e => e.target.style.borderColor = '#2EC4B6'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'}
              />
              <button onClick={send} disabled={!text.trim()}
                style={{ width: 42, height: 42, borderRadius: 12, background: text.trim() ? 'linear-gradient(135deg,#2EC4B6,#22A99D)' : 'rgba(255,255,255,0.06)', border: 'none', cursor: text.trim() ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all .15s' }}>
                <svg width="16" height="16" fill="none" stroke={text.trim() ? '#111923' : '#6B7280'} strokeWidth="2.5" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              </button>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#6B7280' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>💬</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>Sélectionnez une conversation</div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function ConvItem({ conv, active, onClick }) {
  return (
    <div onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 18px', background: active ? 'rgba(46,196,182,0.08)' : 'transparent', borderLeft: `3px solid ${active ? '#2EC4B6' : 'transparent'}`, cursor: 'pointer', transition: 'all .15s' }}
      onMouseEnter={e => !active && (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
      onMouseLeave={e => !active && (e.currentTarget.style.background = 'transparent')}>
      <div style={{ width: 42, height: 42, borderRadius: 12, background: active ? 'rgba(46,196,182,0.15)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, position: 'relative' }}>
        {conv.avatar}
        {conv.type === 'group' && <div style={{ position: 'absolute', bottom: -2, right: -2, width: 14, height: 14, borderRadius: '50%', background: '#10B981', border: '2px solid #111923', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 7, color: 'white', fontWeight: 800 }}>G</div>}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
          <span style={{ fontSize: 13, fontWeight: conv.unread > 0 ? 800 : 600, color: conv.unread > 0 ? '#fff' : '#9CA3AF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{conv.name}</span>
          <span style={{ fontSize: 10, color: '#6B7280', flexShrink: 0, marginLeft: 4 }}>{conv.lastTime}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 11, color: '#6B7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>{conv.lastMessage}</div>
          {conv.unread > 0 && (
            <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#2EC4B6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: '#111923', flexShrink: 0, marginLeft: 6 }}>{conv.unread}</div>
          )}
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ msg, showName, color }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: msg.mine ? 'flex-end' : 'flex-start', marginBottom: 2 }}>
      {showName && (
        <div style={{ fontSize: 10, fontWeight: 700, color, marginBottom: 4, marginLeft: 4 }}>{msg.from}</div>
      )}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, flexDirection: msg.mine ? 'row-reverse' : 'row' }}>
        {!msg.mine && (
          <div style={{ width: 26, height: 26, borderRadius: '50%', background: `${color}22`, border: `1.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color, flexShrink: 0, marginBottom: 2 }}>
            {(msg.from || '?').slice(0, 2).toUpperCase()}
          </div>
        )}
        <div style={{
          maxWidth: '65%', padding: '9px 14px', borderRadius: msg.mine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          background: msg.mine ? 'linear-gradient(135deg,#2EC4B6,#22A99D)' : 'rgba(255,255,255,0.07)',
          color: msg.mine ? '#111923' : '#fff', fontSize: 13, lineHeight: 1.5, wordBreak: 'break-word',
        }}>
          {msg.text}
        </div>
      </div>
      <div style={{ fontSize: 10, color: '#4B5563', marginTop: 3, marginLeft: msg.mine ? 0 : 34, marginRight: msg.mine ? 4 : 0 }}>{msg.time}</div>
    </div>
  );
}

function IconButton({ children, title }) {
  const [hov, setHov] = useState(false);
  return (
    <button title={title} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: hov ? 'rgba(255,255,255,0.08)' : 'transparent', border: 'none', color: hov ? '#fff' : '#6B7280', borderRadius: 8, padding: '7px', cursor: 'pointer', transition: 'all .15s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </button>
  );
}
