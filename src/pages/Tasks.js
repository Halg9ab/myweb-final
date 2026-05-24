import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLang } from '../context/LangContext';
import { EVT_COLORS, TASK_CATS } from '../constants';
import Modal from '../components/Modal';

const blank = () => ({ title:'', cat:'personal', priority:'medium', deadline:'', notes:'', done:false });

export default function Tasks() {
  const { state, dispatch } = useApp();
  const { t } = useLang();
  const { tasks } = state;
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank());
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('priority');

  const done    = tasks.filter(tk => tk.done).length;
  const taskPct = tasks.length ? Math.round(done/tasks.length*100) : 0;

  const filtered = (() => {
    let list = filter === 'all' ? [...tasks] : tasks.filter(tk => tk.cat === filter);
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
  function openEdit(tk) { setForm({ ...tk }); setEditId(tk.id); setModal(true); }

  function save() {
    if (!form.title.trim()) { alert('Enter a title'); return; }
    if (editId) {
      dispatch({ type:'UPDATE_TASK', payload:{ ...form, id:editId } });
    } else {
      dispatch({ type:'ADD_TASK', payload:{ ...form, id: state.nextId + 1 } });
    }
    setModal(false);
  }

  const overdue = (tk) => tk.deadline && !tk.done && new Date(tk.deadline) < new Date();

  return (
    <div className="page">
      <div className="sh">
        <div>
          <h1>{t('t_title')}</h1>
          <p>{done}/{tasks.length} {t('t_complete')} · {taskPct}%</p>
        </div>
        <button className="btn btn-p" onClick={openAdd}>{t('t_add')}</button>
      </div>

      {/* Stats */}
      <div className="g4" style={{ marginBottom:22 }}>
        <div className="stat g"><div className="stat-val" style={{ color:'var(--green)' }}>{done}/{tasks.length}</div><div className="stat-lbl">{t('t_completed_lbl')}</div></div>
        <div className="stat r"><div className="stat-val" style={{ color:'var(--red)' }}>{tasks.filter(tk=>tk.priority==='high'&&!tk.done).length}</div><div className="stat-lbl">{t('t_high_prio')}</div></div>
        <div className="stat o"><div className="stat-val" style={{ color:'var(--orange)' }}>{tasks.filter(tk=>overdue(tk)).length}</div><div className="stat-lbl">{t('t_overdue')}</div></div>
        <div className="stat c"><div className="stat-val" style={{ color:'var(--cyan)' }}>{tasks.filter(tk=>!tk.done).length}</div><div className="stat-lbl">{t('t_remaining')}</div></div>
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
            <option value="priority">{t('t_sort_priority')}</option>
            <option value="deadline">{t('t_sort_deadline')}</option>
            <option value="status">{t('t_sort_status')}</option>
          </select>
        </div>
        {filtered.length === 0 ? (
          <div className="empty"><div className="empty-icon">✅</div><p>{t('t_no_tasks')}</p></div>
        ) : filtered.map(tk => (
          <div key={tk.id} className={'item' + (tk.done?' done':'')}>
            <div className={'cb'+(tk.done?' on':'')} onClick={() => dispatch({ type:'TOGGLE_TASK', payload:tk.id })} style={{ cursor:'pointer' }}>
              {tk.done ? '✓' : ''}
            </div>
            <div className="item-body">
              <div className="item-title">{tk.title}</div>
              <div className="item-sub">
                <span style={{ color:EVT_COLORS[tk.cat]||'var(--muted)', textTransform:'capitalize' }}>{tk.cat}</span>
                {tk.deadline && <span style={{ color:overdue(tk)?'var(--red)':'var(--muted)' }}> · {tk.deadline}{overdue(tk)?' ⚠':''}</span>}
                {tk.notes && <span> · {tk.notes}</span>}
              </div>
            </div>
            <div className={'prio '+tk.priority} />
            <button className="icon-btn" onClick={() => openEdit(tk)}>✏️</button>
            <button className="icon-btn" onClick={() => { if(window.confirm('Delete?')) dispatch({ type:'DELETE_TASK', payload:tk.id }); }}>🗑️</button>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editId ? t('t_modal_edit') : t('t_modal_add')} onClose={() => setModal(false)}>
          <div className="fg"><label>{t('t_lbl_title')} *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder={t('t_ph_title')} /></div>
          <div className="fg"><label>{t('t_lbl_notes')}</label><textarea rows={2} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder={t('t_ph_notes')} /></div>
          <div className="frow">
            <div className="fg">
              <label>{t('t_lbl_category')}</label>
              <select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>
                <option value="university">🎓 {t('t_cat_university') || 'University'}</option>
                <option value="work">💼 {t('t_cat_work') || 'Work'}</option>
                <option value="personal">✨ {t('t_cat_personal') || 'Personal'}</option>
                <option value="fitness">💪 {t('t_cat_fitness') || 'Fitness'}</option>
                <option value="other">📌 {t('t_cat_other') || 'Other'}</option>
              </select>
            </div>
            <div className="fg">
              <label>{t('t_lbl_priority')}</label>
              <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                <option value="high">🔴 {t('t_prio_high')}</option>
                <option value="medium">🟡 {t('t_prio_medium')}</option>
                <option value="low">🟢 {t('t_prio_low')}</option>
              </select>
            </div>
          </div>
          <div className="fg"><label>{t('t_lbl_deadline')}</label><input type="date" value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})} /></div>
          <div style={{ display:'flex', gap:10, marginTop:6 }}>
            <button className="btn btn-p" style={{ flex:1 }} onClick={save}>{t('t_save')}</button>
            <button className="btn btn-g" onClick={() => setModal(false)}>{t('t_cancel')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
