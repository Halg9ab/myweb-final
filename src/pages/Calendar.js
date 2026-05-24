import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLang } from '../context/LangContext';
import { EVT_COLORS, today } from '../constants';
import Modal from '../components/Modal';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const blank  = () => ({ title:'', date:today(), time:'09:00', cat:'personal', notes:'', done:false });

export default function Calendar() {
  const { state, dispatch } = useApp();
  const { t } = useLang();
  const { events } = state;
  const now   = new Date();
  const [yr,  setYr]  = useState(now.getFullYear());
  const [mo,  setMo]  = useState(now.getMonth());
  const [modal,  setModal]  = useState(false);
  const [form,   setForm]   = useState(blank());
  const [editId, setEditId] = useState(null);

  function changeMonth(d) {
    let m = mo + d, y = yr;
    if (m > 11) { m = 0; y++; }
    if (m < 0)  { m = 11; y--; }
    setMo(m); setYr(y);
  }

  function dayClick(dateStr) {
    setForm({ ...blank(), date:dateStr });
    setEditId(null);
    setModal(true);
  }

  function openEdit(e) {
    setForm({ ...e });
    setEditId(e.id);
    setModal(true);
  }

  function save() {
    if (!form.title.trim()) { alert('Enter a title'); return; }
    if (!form.date) { alert('Select a date'); return; }
    if (editId) {
      dispatch({ type:'UPDATE_EVENT', payload:{ ...form, id:editId } });
    } else {
      dispatch({ type:'ADD_EVENT', payload:{ ...form, id:state.nextId+1 } });
    }
    setModal(false);
  }

  // build calendar grid
  const firstDay    = new Date(yr, mo, 1).getDay();
  const daysInMonth = new Date(yr, mo+1, 0).getDate();
  const prevDays    = new Date(yr, mo, 0).getDate();
  const cells       = [];

  for (let i = firstDay-1; i >= 0; i--) cells.push({ day:prevDays-i, cur:false });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day:d, cur:true });
  const rem = (7 - cells.length%7) % 7;
  for (let d = 1; d <= rem; d++) cells.push({ day:d, cur:false });

  const upcoming = events.filter(e=>!e.done).sort((a,b)=>a.date.localeCompare(b.date));

  return (
    <div className="page">
      <div className="sh">
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <button className="btn btn-g btn-s" onClick={()=>changeMonth(-1)}>‹</button>
          <h1 style={{ minWidth:180, textAlign:'center' }}>{MONTHS[mo]} {yr}</h1>
          <button className="btn btn-g btn-s" onClick={()=>changeMonth(1)}>›</button>
        </div>
        <button className="btn btn-p" onClick={()=>{ setForm(blank()); setEditId(null); setModal(true); }}>{t('c_add')}</button>
      </div>

      {/* Legend */}
      <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:16 }}>
        {Object.entries(EVT_COLORS).map(([cat,color])=>(
          <div key={cat} style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, color:'var(--muted)' }}>
            <div style={{ width:9, height:9, borderRadius:2, background:color }} />
            <span style={{ textTransform:'capitalize' }}>{cat}</span>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="card" style={{ marginBottom:20 }}>
        <div className="cal-grid" style={{ marginBottom:4 }}>
          {DAYS.map(d=><div key={d} className="cal-dn">{d}</div>)}
        </div>
        <div className="cal-grid">
          {cells.map((cell, i) => {
            if (!cell.cur) return <div key={i} className="cal-cell faded"><div className="cal-num">{cell.day}</div></div>;
            const dateStr = `${yr}-${String(mo+1).padStart(2,'0')}-${String(cell.day).padStart(2,'0')}`;
            const isToday = now.getDate()===cell.day && now.getMonth()===mo && now.getFullYear()===yr;
            const dayEvts = events.filter(e=>e.date===dateStr);
            return (
              <div key={i} className={'cal-cell'+(isToday?' today':'')} onClick={()=>dayClick(dateStr)}>
                <div className="cal-num">{cell.day}</div>
                {dayEvts.slice(0,2).map(e=>(
                  <div key={e.id} className="cal-evt"
                    style={{ background:(EVT_COLORS[e.cat]||'#555')+'22', color:EVT_COLORS[e.cat]||'#aaa' }}
                    onClick={ev=>{ ev.stopPropagation(); openEdit(e); }}>
                    {e.title}
                  </div>
                ))}
                {dayEvts.length>2 && <div style={{ fontSize:10, color:'var(--muted)' }}>+{dayEvts.length-2}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming list */}
      <div className="card">
        <div className="card-title">📋 {t('c_upcoming_title')} ({upcoming.length})</div>
        {upcoming.length===0 ? (
          <div className="empty"><div className="empty-icon">📅</div><p>{t('c_no_events')}</p></div>
        ) : upcoming.map(e=>(
          <div key={e.id} className="item" style={{ borderLeft:`3px solid ${EVT_COLORS[e.cat]||'var(--blue)'}` }}>
            <div className="item-body">
              <div className="item-title">{e.title}</div>
              <div className="item-sub">
                <span style={{ color:EVT_COLORS[e.cat], textTransform:'capitalize' }}>{e.cat}</span>
                {' · '}{e.date}{' · '}{e.time}{e.notes?' · '+e.notes:''}
              </div>
            </div>
            <button className="btn btn-g btn-s" onClick={()=>dispatch({ type:'DONE_EVENT', payload:e.id })}>✓ {t('c_done_btn')}</button>
            <button className="icon-btn" onClick={()=>openEdit(e)}>✏️</button>
            <button className="icon-btn" onClick={()=>{ if(window.confirm('Delete?')) dispatch({ type:'DELETE_EVENT', payload:e.id }); }}>🗑️</button>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editId ? t('c_modal_edit') : t('c_modal_add')} onClose={()=>setModal(false)}>
          <div className="fg"><label>{t('c_lbl_title')} *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder={t('c_ph_title')} /></div>
          <div className="frow">
            <div className="fg"><label>{t('c_lbl_date')} *</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} /></div>
            <div className="fg"><label>{t('c_lbl_time')}</label><input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} /></div>
          </div>
          <div className="fg">
            <label>{t('c_lbl_category')}</label>
            <select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>
              <option value="university">🎓 {t('c_cat_university')}</option>
              <option value="work">💼 {t('c_cat_work')}</option>
              <option value="personal">✨ {t('c_cat_personal')}</option>
              <option value="fitness">💪 {t('c_cat_fitness')}</option>
              <option value="social">🤝 {t('c_cat_social')}</option>
              <option value="other">📌 {t('c_cat_other')}</option>
            </select>
          </div>
          <div className="fg"><label>{t('c_lbl_notes')}</label><input value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder={t('c_ph_notes')} /></div>
          <div style={{ display:'flex', gap:10, marginTop:6 }}>
            <button className="btn btn-p" style={{ flex:1 }} onClick={save}>{t('c_save')}</button>
            <button className="btn btn-g" onClick={()=>setModal(false)}>{t('c_cancel')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
