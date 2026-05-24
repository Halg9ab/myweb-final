import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLang } from '../context/LangContext';
import { GOAL_COLORS, EMOJIS, pct, daysLeft } from '../constants';
import Modal from '../components/Modal';

const blank = () => ({ title:'', target:'', saved:'', deadline:'', emoji:'🎯' });

export default function Goals() {
  const { state, dispatch } = useApp();
  const { t } = useLang();
  const { goals } = state;
  const [modal,    setModal]    = useState(false);
  const [deposit,  setDeposit]  = useState(null);
  const [depAmt,   setDepAmt]   = useState('');
  const [form,     setForm]     = useState(blank());
  const [editId,   setEditId]   = useState(null);
  const [selEmoji, setSelEmoji] = useState('🎯');

  const totalSaved  = goals.reduce((s,g)=>s+g.saved,0);
  const totalTarget = goals.reduce((s,g)=>s+g.target,0);
  const overall     = pct(totalSaved, totalTarget);

  function openNew() { setForm(blank()); setEditId(null); setSelEmoji('🎯'); setModal(true); }
  function openEdit(g) { setForm({...g, target:String(g.target), saved:String(g.saved)}); setEditId(g.id); setSelEmoji(g.emoji); setModal(true); }

  function save() {
    const target = parseFloat(form.target);
    const saved  = parseFloat(form.saved) || 0;
    if (!form.title.trim()) { alert('Enter a name'); return; }
    if (!target || target<=0) { alert('Enter a valid target'); return; }
    const payload = { ...form, target, saved, emoji:selEmoji };
    if (editId) {
      dispatch({ type:'UPDATE_GOAL', payload:{ ...payload, id:editId, color: goals.find(g=>g.id===editId)?.color || GOAL_COLORS[0] } });
    } else {
      dispatch({ type:'ADD_GOAL', payload:{ ...payload, id:state.nextId+1, color:GOAL_COLORS[goals.length%GOAL_COLORS.length] } });
    }
    setModal(false);
  }

  function doDeposit() {
    const amt = parseFloat(depAmt);
    if (!amt || amt<=0) { alert('Enter a valid amount'); return; }
    dispatch({ type:'DEPOSIT', payload:{ id:deposit, amount:amt } });
    setDeposit(null);
    setDepAmt('');
  }

  return (
    <div className="page">
      <div className="sh">
        <div>
          <h1>{t('g_title')}</h1>
          <p>BHD{totalSaved.toLocaleString()} {t('g_saved_word')} · BHD{totalTarget.toLocaleString()} {t('g_lbl_target').toLowerCase()}</p>
        </div>
        <button className="btn btn-p" onClick={openNew}>{t('g_add')}</button>
      </div>

      {/* Stats */}
      <div className="g4" style={{ marginBottom:22 }}>
        <div className="stat c"><div style={{fontSize:20,marginBottom:6}}>💰</div><div className="stat-val" style={{color:'var(--cyan)'}}>{'BHD'+totalSaved.toLocaleString()}</div><div className="stat-lbl">{t('g_total_saved')}</div></div>
        <div className="stat p"><div style={{fontSize:20,marginBottom:6}}>🎯</div><div className="stat-val" style={{color:'var(--purple)'}}>{'BHD'+totalTarget.toLocaleString()}</div><div className="stat-lbl">{t('g_total_target')}</div></div>
        <div className="stat o"><div style={{fontSize:20,marginBottom:6}}>⏳</div><div className="stat-val" style={{color:'var(--orange)'}}>{'BHD'+(totalTarget-totalSaved).toLocaleString()}</div><div className="stat-lbl">{t('g_still_needed')}</div></div>
        <div className="stat g"><div style={{fontSize:20,marginBottom:6}}>🏆</div><div className="stat-val" style={{color:'var(--green)'}}>{goals.filter(g=>g.saved>=g.target).length}/{goals.length}</div><div className="stat-lbl">{t('g_achieved')}</div></div>
      </div>

      {/* Overall progress */}
      <div className="card" style={{ marginBottom:22 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <span style={{ fontWeight:600 }}>{t('g_overall')}</span>
          <span style={{ fontFamily:'monospace', fontSize:18, fontWeight:700, color:'var(--cyan)' }}>{overall}%</span>
        </div>
        <div className="prog" style={{ height:10 }}>
          <div className="prog-fill" style={{ width:overall+'%', background:'linear-gradient(90deg,var(--cyan),var(--blue))' }} />
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--muted)', marginTop:7 }}>
          <span>BHD{totalSaved.toLocaleString()} {t('g_saved_word')}</span>
          <span>BHD{(totalTarget-totalSaved).toLocaleString()} {t('g_to_go')}</span>
        </div>
      </div>

      {/* Goals grid */}
      <div className="g2">
        {goals.map(g => {
          const p        = pct(g.saved, g.target);
          const achieved = g.saved >= g.target;
          const days     = daysLeft(g.deadline);
          const daysStr  = days === null ? '' : days < 0
            ? <span style={{color:'var(--red)'}}>{Math.abs(days)}d {t('g_overdue')}</span>
            : days === 0
            ? <span style={{color:'var(--orange)'}}>{t('g_due_today')}</span>
            : <span style={{color:days<30?'var(--orange)':'var(--muted)'}}>{days}d {t('g_days_left')}</span>;

          return (
            <div key={g.id} className="goal-card">
              <div className="goal-accent" style={{ background:g.color }} />
              <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:14 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ fontSize:30 }}>{g.emoji}</div>
                  <div>
                    <div style={{ fontWeight:600, fontSize:16 }}>{g.title}</div>
                    <div style={{ fontSize:12, marginTop:2 }}>{daysStr}</div>
                  </div>
                </div>
                <div style={{ display:'flex', gap:4 }}>
                  <button className="icon-btn" onClick={()=>openEdit(g)}>✏️</button>
                  <button className="icon-btn" onClick={()=>{ if(window.confirm('Delete?')) dispatch({ type:'DELETE_GOAL', payload:g.id }); }}>🗑️</button>
                </div>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:8 }}>
                <div style={{ fontSize:22, fontWeight:700, fontFamily:'monospace', color:g.color }}>BHD{g.saved.toLocaleString()}</div>
                <div style={{ fontSize:13, color:'var(--muted)' }}>of BHD{g.target.toLocaleString()}</div>
              </div>
              <div className="prog" style={{ height:9, marginBottom:8 }}>
                <div className="prog-fill" style={{ width:p+'%', background:achieved?'var(--green)':g.color }} />
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--muted)', marginBottom:14 }}>
                <span>{p}% {t('g_pct_complete')}</span>
                <span>{achieved ? t('g_goal_reached') : 'BHD'+(g.target-g.saved).toLocaleString()+' '+t('g_to_go')}</span>
              </div>
              {achieved ? (
                <div style={{ textAlign:'center', padding:9, background:'rgba(16,185,129,.1)', border:'1px solid rgba(16,185,129,.2)', borderRadius:8, fontSize:13, color:'var(--green)' }}>
                  {t('g_goal_achieved')}
                </div>
              ) : (
                <button className="btn btn-g" style={{ width:'100%', justifyContent:'center' }} onClick={()=>{ setDeposit(g.id); setDepAmt(''); }}>
                  {t('g_add_savings')}
                </button>
              )}
            </div>
          );
        })}

        <button className="goal-new" onClick={openNew}>
          <span style={{ fontSize:28 }}>＋</span>
          <span>{t('g_create_new')}</span>
        </button>
      </div>

      {/* Add/Edit goal modal */}
      {modal && (
        <Modal title={editId ? t('g_modal_edit') : t('g_modal_new')} onClose={()=>setModal(false)}>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:12, color:'var(--muted)', display:'block', marginBottom:7 }}>{t('g_choose_icon')}</label>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {EMOJIS.map(e=>(
                <button key={e} onClick={()=>setSelEmoji(e)}
                  style={{ width:34,height:34,borderRadius:7,border:`1px solid ${selEmoji===e?'var(--cyan)':'var(--border)'}`,background:selEmoji===e?'rgba(0,212,255,.1)':'rgba(255,255,255,.03)',cursor:'pointer',fontSize:18 }}>
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="fg"><label>{t('g_lbl_name')} *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Japan trip" /></div>
          <div className="frow">
            <div className="fg"><label>{t('g_lbl_target')} *</label><input type="number" min="1" value={form.target} onChange={e=>setForm({...form,target:e.target.value})} placeholder="0" /></div>
            <div className="fg"><label>{t('g_lbl_saved')}</label><input type="number" min="0" value={form.saved} onChange={e=>setForm({...form,saved:e.target.value})} placeholder="0" /></div>
          </div>
          <div className="fg"><label>{t('g_lbl_deadline')}</label><input type="date" value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})} /></div>
          <div style={{ display:'flex', gap:10, marginTop:6 }}>
            <button className="btn btn-p" style={{ flex:1 }} onClick={save}>{t('g_save')}</button>
            <button className="btn btn-g" onClick={()=>setModal(false)}>{t('g_cancel')}</button>
          </div>
        </Modal>
      )}

      {/* Deposit modal */}
      {deposit && (
        <Modal title={t('g_deposit_title')} onClose={()=>setDeposit(null)}>
          <p style={{ fontSize:13, color:'var(--muted)', marginBottom:14 }}>
            {t('g_deposit_adding')}: {goals.find(g=>g.id===deposit)?.emoji} {goals.find(g=>g.id===deposit)?.title}
          </p>
          <div className="fg"><label>{t('g_deposit_lbl')}</label><input type="number" min="0.01" step="0.01" value={depAmt} onChange={e=>setDepAmt(e.target.value)} placeholder="0.00" autoFocus /></div>
          <div style={{ display:'flex', gap:10, marginTop:6 }}>
            <button className="btn btn-p" style={{ flex:1 }} onClick={doDeposit}>{t('g_deposit_confirm')}</button>
            <button className="btn btn-g" onClick={()=>setDeposit(null)}>{t('g_deposit_cancel')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
