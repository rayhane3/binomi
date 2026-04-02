import React, { useState, useEffect } from 'react';
import AppLayout, { Topbar } from '../../components/layout/AppLayout';
import { Spinner } from '../../components/common/UI';
import { taskAPI, userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

// Each user uses their own userId as the houseId so roommates
// sharing the same "house code" see the same tasks.
// Pass ?houseId=<shared_id> in the URL, or fall back to user id.
function useHouseId() {
  const { user } = useAuth();
  const params = new URLSearchParams(window.location.search);
  return params.get('houseId') || user?.id || 'default';
}

const COLORS = ['#1D9E75','#D4537E','#378ADD','#BA7517','#D85A30','#7F77DD'];

export default function TasksPage() {
  const { user } = useAuth();
  const houseId = useHouseId();

  const [tasks,   setTasks]   = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(null); // null | { mode:'add'|'edit', task? }
  const [form,    setForm]    = useState({ title:'', dueDate:'', assignedToId:'all', assignedToColor:'#888780' });
  const [filter,  setFilter]  = useState('all'); // all | pending | done

  useEffect(() => {
    loadAll();
    userAPI.getAll().then(r => setMembers(r.data)).catch(() => {});
  }, [houseId]);

  const loadAll = () => {
    setLoading(true);
    taskAPI.getAll(houseId)
      .then(r => setTasks(r.data))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  };

  const openAdd = () => {
    setForm({ title:'', dueDate:'', assignedToId:'all', assignedToColor:'#888780' });
    setModal({ mode: 'add' });
  };

  const openEdit = (task) => {
    setForm({
      title:           task.title,
      dueDate:         task.dueDate || '',
      assignedToId:    task.assignedToId || 'all',
      assignedToColor: task.assignedToColor || '#888780',
    });
    setModal({ mode: 'edit', task });
  };

  const save = async (e) => {
    e.preventDefault();
    const payload = { ...form, houseId };
    if (modal.mode === 'add') {
      const r = await taskAPI.create(payload);
      setTasks(t => [r.data, ...t]);
    } else {
      const r = await taskAPI.update(modal.task.id, payload);
      setTasks(t => t.map(x => x.id === modal.task.id ? r.data : x));
    }
    setModal(null);
  };

  const toggle = async (id) => {
    const r = await taskAPI.toggle(id);
    setTasks(t => t.map(x => x.id === id ? r.data : x));
  };

  const remove = async (id) => {
    await taskAPI.delete(id);
    setTasks(t => t.filter(x => x.id !== id));
    if (modal) setModal(null);
  };

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const filtered = tasks.filter(t =>
    filter === 'all'     ? true :
    filter === 'pending' ? !t.done :
    t.done
  );

  const pending = tasks.filter(t => !t.done).length;
  const done    = tasks.filter(t =>  t.done).length;

  return (
    <AppLayout>
      <Topbar
        title="Tâches"
        subtitle={`${pending} en attente · ${done} terminées`}
        actions={
          <button onClick={openAdd} style={btnStyle}>
            + Nouvelle tâche
          </button>
        }
      />

      <div style={{ padding: '24px 30px', flex: 1 }}>

        {/* Filter tabs */}
        <div style={{ display:'flex', gap:8, marginBottom:22 }}>
          {[['all','Toutes'],['pending','En attente'],['done','Terminées']].map(([k,label]) => (
            <button key={k} onClick={() => setFilter(k)}
              style={{ background: filter===k ? 'rgba(46,196,182,0.15)':'rgba(255,255,255,0.04)', border:`1px solid ${filter===k ? 'rgba(46,196,182,0.4)':'rgba(255,255,255,0.08)'}`, color: filter===k ? '#2EC4B6':'#9CA3AF', borderRadius:10, padding:'7px 16px', fontSize:12, fontWeight: filter===k ? 700:400, cursor:'pointer', transition:'all .18s' }}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', paddingTop:60 }}><Spinner size={40}/></div>
        ) : filtered.length === 0 ? (
          <EmptyState onAdd={openAdd} filter={filter}/>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {filtered.map(task => (
              <TaskRow key={task.id} task={task} onToggle={toggle} onEdit={openEdit} onDelete={remove}/>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <ModalOverlay onClose={() => setModal(null)}>
          <div style={modalCard}>
            <div style={modalTitle}>{modal.mode==='add' ? 'Nouvelle tâche' : 'Modifier la tâche'}</div>

            <form onSubmit={save}>
              <FieldGroup label="Titre">
                <input value={form.title} onChange={e=>setField('title',e.target.value)}
                  placeholder="Ex: Faire le ménage, Sortir les poubelles..."
                  required style={inputStyle}/>
              </FieldGroup>

              <FieldGroup label="Assigné à">
                <select value={form.assignedToId} onChange={e=>{
                  const v = e.target.value;
                  const m = members.find(x=>x.id===v);
                  setField('assignedToId', v);
                  setField('assignedToColor', v==='all'?'#888780': (m?.color||'#1D9E75'));
                }} style={inputStyle}>
                  <option value="all">Toute la maison</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                  ))}
                </select>
              </FieldGroup>

              <FieldGroup label="Couleur du membre">
                <div style={{ display:'flex', gap:8, marginTop:4 }}>
                  {COLORS.map(c => (
                    <div key={c} onClick={() => setField('assignedToColor', c)}
                      style={{ width:24, height:24, borderRadius:'50%', background:c, cursor:'pointer',
                        border:`2px solid ${form.assignedToColor===c ? '#fff':'transparent'}`,
                        transition:'border .15s' }}/>
                  ))}
                </div>
              </FieldGroup>

              <FieldGroup label="Date limite (optionnel)">
                <input type="date" value={form.dueDate} onChange={e=>setField('dueDate',e.target.value)} style={inputStyle}/>
              </FieldGroup>

              <div style={{ display:'flex', gap:8, marginTop:20, justifyContent:'flex-end' }}>
                {modal.mode==='edit' && (
                  <button type="button" onClick={() => remove(modal.task.id)}
                    style={{ ...cancelBtn, border:'1px solid rgba(239,68,68,0.4)', color:'#EF4444' }}>
                    Supprimer
                  </button>
                )}
                <button type="button" onClick={() => setModal(null)} style={cancelBtn}>Annuler</button>
                <button type="submit" style={saveBtn}>Enregistrer</button>
              </div>
            </form>
          </div>
        </ModalOverlay>
      )}
    </AppLayout>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────

function TaskRow({ task, onToggle, onEdit, onDelete }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 18px',
        background: hov ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.025)',
        border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, transition:'all .18s' }}>

      {/* Checkbox */}
      <div onClick={() => onToggle(task.id)}
        style={{ width:20, height:20, borderRadius:6, border:`1.5px solid ${task.done ? '#2EC4B6':'rgba(255,255,255,0.25)'}`,
          background: task.done ? '#2EC4B6':'transparent', display:'flex', alignItems:'center', justifyContent:'center',
          cursor:'pointer', flexShrink:0, transition:'all .15s' }}>
        {task.done && <svg width="11" height="11" viewBox="0 0 11 11"><path d="M2 5.5l2.5 2.5 5-5" stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>

      {/* Title */}
      <div style={{ flex:1 }}>
        <div style={{ fontSize:14, fontWeight:500, color: task.done ? '#6B7280':'#fff',
          textDecoration: task.done ? 'line-through':'none', transition:'color .15s' }}>
          {task.title}
        </div>
        {task.dueDate && (
          <div style={{ fontSize:11, color:'#6B7280', marginTop:2 }}>Échéance : {task.dueDate}</div>
        )}
      </div>

      {/* Assignee badge */}
      {task.assignedToName && (
        <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(255,255,255,0.05)', borderRadius:20, padding:'4px 10px 4px 5px' }}>
          <div style={{ width:18, height:18, borderRadius:'50%', background:task.assignedToColor||'#888',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, fontWeight:700, color:'white' }}>
            {(task.assignedToName||'').slice(0,2).toUpperCase()}
          </div>
          <span style={{ fontSize:11, color:'#9CA3AF' }}>{task.assignedToName}</span>
        </div>
      )}

      {/* Actions */}
      {hov && (
        <div style={{ display:'flex', gap:6 }}>
          <IconBtn title="Modifier" onClick={() => onEdit(task)}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </IconBtn>
          <IconBtn title="Supprimer" onClick={() => onDelete(task.id)} danger>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
          </IconBtn>
        </div>
      )}
    </div>
  );
}

function EmptyState({ onAdd, filter }) {
  return (
    <div style={{ textAlign:'center', padding:'60px 0', color:'#6B7280' }}>
      <div style={{ fontSize:40, marginBottom:12 }}>
        {filter==='done' ? '🎉' : '📋'}
      </div>
      <div style={{ fontSize:16, fontWeight:600, marginBottom:6, color:'#9CA3AF' }}>
        {filter==='done' ? 'Aucune tâche terminée pour l\'instant' :
         filter==='pending' ? 'Aucune tâche en attente' :
         'Aucune tâche pour l\'instant'}
      </div>
      {filter !== 'done' && (
        <button onClick={onAdd} style={{ ...saveBtn, marginTop:16 }}>+ Ajouter une tâche</button>
      )}
    </div>
  );
}

function ModalOverlay({ children, onClose }) {
  return (
    <div onClick={onClose}
      style={{ position:'fixed', inset:0, background:'rgba(17,25,35,0.85)', backdropFilter:'blur(8px)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div onClick={e=>e.stopPropagation()}>{children}</div>
    </div>
  );
}

function FieldGroup({ label, children }) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:'block', fontSize:11, fontWeight:600, color:'#9CA3AF', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:6 }}>{label}</label>
      {children}
    </div>
  );
}

function IconBtn({ children, onClick, danger, title }) {
  const [hov, setHov] = useState(false);
  return (
    <button title={title} onClick={onClick}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ background: hov ? (danger?'rgba(239,68,68,0.15)':'rgba(255,255,255,0.08)'):'transparent',
        border:'none', color: danger && hov ?'#EF4444':'#6B7280', borderRadius:8, padding:'5px 7px', cursor:'pointer', transition:'all .15s' }}>
      {children}
    </button>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────
const btnStyle = { background:'linear-gradient(135deg,#2EC4B6,#22A99D)', border:'none', color:'white', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:700, cursor:'pointer' };
const inputStyle = { width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'10px 13px', fontSize:13, color:'#fff', outline:'none' };
const saveBtn = { background:'linear-gradient(135deg,#2EC4B6,#22A99D)', border:'none', color:'white', borderRadius:10, padding:'9px 18px', fontSize:13, fontWeight:700, cursor:'pointer' };
const cancelBtn = { background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#9CA3AF', borderRadius:10, padding:'9px 18px', fontSize:13, cursor:'pointer' };
const modalCard = { background:'#1E2A38', border:'1px solid rgba(255,255,255,0.1)', borderRadius:20, padding:'28px', width:420, maxWidth:'95vw' };
const modalTitle = { fontSize:18, fontWeight:900, fontFamily:"'Playfair Display',serif", marginBottom:22, color:'#fff' };
