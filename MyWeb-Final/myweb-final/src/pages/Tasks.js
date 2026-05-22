import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { EVT_COLORS, TASK_CATS } from '../constants';
import Modal from '../components/Modal';

const blank = () => ({ title:'', cat:'personal', priority:'medium', deadline:'', notes:'', done:false });

export default function Tasks() {
  const { state, dispatch } = useApp();
  const { tasks } = state;
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank());
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('priority');

  const done  = tasks.filter(t => t.done).length;
  const taskPct = tasks.length ? Math.round(done/tasks.length*100) : 0;

  const filtered = (() => {
    let list = filter === 'all' ? [...tasks] : tasks.filter(t => t.cat === filter);
    if (sort === 'priority') {
      const o = { high:0, medium:1, low:2 };
      list.sort((a,b) => (a.done - b.done) || (o[a.priority] - o[b.priority]));
    } else if (sort === 'deadline') {
      list.sort((a,b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      });
    } else {
      list.sort((a,b) => a.done - b.done);
    }
    return list;
  })();

  function openAdd() { setForm(blank()); setEditId(null); setModal(true); }
  function openEdit(t) { setForm({ ...t }); setEditId(t.id); setModal(true); }

  function save() {
    if (!form.title.trim()) { alert('Enter a title'); return; }
    if (editId) {
      dispatch({ type:'UPDATE_TASK', payload:{ ...form, id:editId } });
    } else {
      dispatch({ type:'ADD_TASK', payload:{ ...form, id: state.nextId + 1 } });
    }
    setModal(false);
  }

  const overdue = (t) => t.deadline && !t.done && new Date(t.deadline) < new Date();

  return (
    <div className="page">
      <div className="sh">
        <div><h1>Tasks</h1><p>{done}/{tasks.length} complete · {taskPct}%</p></div>
        <button className="btn btn-p" onClick={openAdd}>+ Add Task</button>
      </div>

      {/* Stats */}
      <div className="g4" style={{ marginBottom:22 }}>
        <div className="stat g"><div className="stat-val" style={{ color:'var(--green)' }}>{done}/{tasks.length}</div><div className="stat-lbl">Completed</div></div>
        <div className="stat r"><div className="stat-val" style={{ color:'var(--red)' }}>{tasks.filter(t=>t.priority==='high'&&!t.done).length}</div><div className="stat-lbl">High priority</div></div>
        <div className="stat o"><div className="stat-val" style={{ color:'var(--orange)' }}>{tasks.filter(t=>overdue(t)).length}</div><div className="stat-lbl">Overdue</div></div>
        <div className="stat c"><div className="stat-val" style={{ color:'var(--cyan)' }}>{tasks.filter(t=>!t.done).length}</div><div className="stat-lbl">Remaining</div></div>
      </div>

      {/* Filter tabs */}
      <div className="tabs">
        {['all', ...TASK_CATS].map(c => (
          <button key={c} className={'tab' + (filter===c?' on':'')} onClick={() => setFilter(c)}>{c}</button>
        ))}
      </div>

      {/* List */}
      <div className="card">
        <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14 }}>
          <select value={sort} onChange={e=>setSort(e.target.value)} style={{ width:'auto', minWidth:160 }}>
            <option value="priority">Sort: Priority</option>
            <option value="deadline">Sort: Deadline</option>
            <option value="status">Sort: Status</option>
          </select>
        </div>
        {filtered.length === 0 ? (
          <div className="empty"><div className="empty-icon">✅</div><p>No tasks here</p></div>
        ) : filtered.map(t => (
          <div key={t.id} className={'item' + (t.done?' done':'')}>
            <div className={'cb'+(t.done?' on':'')} onClick={() => dispatch({ type:'TOGGLE_TASK', payload:t.id })} style={{ cursor:'pointer' }}>
              {t.done ? '✓' : ''}
            </div>
            <div className="item-body">
              <div className="item-title">{t.title}</div>
              <div className="item-sub">
                <span style={{ color:EVT_COLORS[t.cat]||'var(--muted)', textTransform:'capitalize' }}>{t.cat}</span>
                {t.deadline && <span style={{ color:overdue(t)?'var(--red)':'var(--muted)' }}> · {t.deadline}{overdue(t)?' ⚠':''}</span>}
                {t.notes && <span> · {t.notes}</span>}
              </div>
            </div>
            <div className={'prio '+t.priority} />
            <button className="icon-btn" onClick={() => openEdit(t)}>✏️</button>
            <button className="icon-btn" onClick={() => { if(window.confirm('Delete?')) dispatch({ type:'DELETE_TASK', payload:t.id }); }}>🗑️</button>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editId ? 'Edit Task' : 'Add Task'} onClose={() => setModal(false)}>
          <div className="fg"><label>Title *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Task title" /></div>
          <div className="fg"><label>Notes</label><textarea rows={2} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Optional" /></div>
          <div className="frow">
            <div className="fg">
              <label>Category</label>
              <select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>
                <option value="university">🎓 University</option>
                <option value="work">💼 Work</option>
                <option value="personal">✨ Personal</option>
                <option value="fitness">💪 Fitness</option>
                <option value="other">📌 Other</option>
              </select>
            </div>
            <div className="fg">
              <label>Priority</label>
              <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
          </div>
          <div className="fg"><label>Deadline</label><input type="date" value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})} /></div>
          <div style={{ display:'flex', gap:10, marginTop:6 }}>
            <button className="btn btn-p" style={{ flex:1 }} onClick={save}>Save</button>
            <button className="btn btn-g" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
