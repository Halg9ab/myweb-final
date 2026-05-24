import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLang } from '../context/LangContext';
import { CAT_COLORS, CAT_EMOJI, today } from '../constants';
import Modal from '../components/Modal';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const blank = () => ({ amount:'', desc:'', cat:'food', date:today(), notes:'' });

export default function Finance() {
  const { state, dispatch } = useApp();
  const { t } = useLang();
  const { expenses } = state;
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank());
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('');

  const totalSpent = expenses.reduce((s,e)=>s+e.amount,0);
  const now = new Date();
  const thisMonth = expenses.filter(e=>{
    const d=new Date(e.date);
    return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();
  }).reduce((s,e)=>s+e.amount,0);

  const pieData = useMemo(() => {
    const tt = {};
    expenses.forEach(e=>{ tt[e.cat]=(tt[e.cat]||0)+e.amount; });
    return Object.entries(tt).map(([k,v])=>({ name:k, value:Math.round(v*100)/100, color:CAT_COLORS[k]||'#888' })).sort((a,b)=>b.value-a.value);
  }, [expenses]);

  const filtered = useMemo(() => {
    const n = new Date();
    return [...expenses].filter(e => {
      const ms = !search || e.desc.toLowerCase().includes(search.toLowerCase()) || e.cat.includes(search);
      const mc = !filterCat || e.cat === filterCat;
      let mp = true;
      if (filterPeriod) {
        const d = new Date(e.date);
        if (filterPeriod==='week')  mp = (n-d)<=7*86400000;
        if (filterPeriod==='month') mp = d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear();
        if (filterPeriod==='year')  mp = d.getFullYear()===n.getFullYear();
      }
      return ms && mc && mp;
    }).sort((a,b)=>b.date.localeCompare(a.date));
  }, [expenses, search, filterCat, filterPeriod]);

  function save() {
    const amount = parseFloat(form.amount);
    if (!amount || amount<=0) { alert('Enter a valid amount'); return; }
    if (!form.desc.trim()) { alert('Enter a description'); return; }
    dispatch({ type:'ADD_EXPENSE', payload:{ ...form, amount, id:state.nextId+1 } });
    setModal(false);
    setForm(blank());
  }

  return (
    <div className="page">
      <div className="sh">
        <div>
          <h1>{t('f_title')}</h1>
          <p>{expenses.length} {t('f_transactions').toLowerCase()} · BHD{totalSpent.toFixed(2)} total</p>
        </div>
        <button className="btn btn-p" onClick={()=>{ setForm(blank()); setModal(true); }}>{t('f_add')}</button>
      </div>

      <div className="g4" style={{ marginBottom:22 }}>
        <div className="stat r"><div style={{fontSize:20,marginBottom:6}}>💸</div><div className="stat-val" style={{color:'var(--red)'}}>{'BHD'+totalSpent.toFixed(0)}</div><div className="stat-lbl">{t('f_all_time_lbl')}</div></div>
        <div className="stat o"><div style={{fontSize:20,marginBottom:6}}>📆</div><div className="stat-val" style={{color:'var(--orange)'}}>{'BHD'+thisMonth.toFixed(0)}</div><div className="stat-lbl">{t('f_this_month_lbl')}</div></div>
        <div className="stat b"><div style={{fontSize:20,marginBottom:6}}>📊</div><div className="stat-val" style={{color:'var(--blue)'}}>{expenses.length}</div><div className="stat-lbl">{t('f_transactions')}</div></div>
        <div className="stat c"><div style={{fontSize:20,marginBottom:6}}>⚡</div><div className="stat-val" style={{color:'var(--cyan)'}}>{'BHD'+(expenses.length?totalSpent/expenses.length:0).toFixed(0)}</div><div className="stat-lbl">{t('f_avg')}</div></div>
      </div>

      <div className="g2" style={{ marginBottom:22 }}>
        {/* Pie chart */}
        <div className="card">
          <div className="card-title">🍕 {t('f_pie_title')}</div>
          {pieData.length > 0 ? (
            <div style={{ display:'flex', gap:16, alignItems:'center' }}>
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                    {pieData.map((entry,i)=><Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background:'#0e1424', border:'1px solid rgba(255,255,255,.1)', borderRadius:8, fontSize:12 }}
                    formatter={(v)=>['BHD'+v.toFixed(2)]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex:1 }}>
                {pieData.slice(0,6).map(item=>(
                  <div key={item.name} style={{ display:'flex', alignItems:'center', gap:7, marginBottom:7 }}>
                    <div style={{ width:9, height:9, borderRadius:3, background:item.color, flexShrink:0 }} />
                    <span style={{ fontSize:12, color:'var(--muted)', flex:1, textTransform:'capitalize' }}>{item.name}</span>
                    <span style={{ fontFamily:'monospace', fontSize:12, color:item.color }}>BHD{item.value.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty"><div className="empty-icon">💰</div><p>{t('d_no_expenses')}</p></div>
          )}
        </div>

        {/* Progress bars */}
        <div className="card">
          <div className="card-title">📈 {t('f_bar_title')}</div>
          {pieData.length > 0 ? pieData.map(item=>(
            <div key={item.name} style={{ marginBottom:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:4 }}>
                <span>{CAT_EMOJI[item.name]||'📦'} <span style={{ textTransform:'capitalize' }}>{item.name}</span></span>
                <span style={{ fontFamily:'monospace', color:item.color, fontWeight:700 }}>BHD{item.value.toFixed(2)}</span>
              </div>
              <div className="prog">
                <div className="prog-fill" style={{ width:(item.value/(pieData[0].value||1)*100)+'%', background:item.color }} />
              </div>
            </div>
          )) : <div className="empty"><p>{t('f_no_data')}</p></div>}
        </div>
      </div>

      {/* Expense list */}
      <div className="card">
        <div className="card-title">🧾 {t('f_history')}</div>
        <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap' }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={'🔍 '+t('f_search_ph')} style={{ maxWidth:220 }} />
          <select value={filterCat} onChange={e=>setFilterCat(e.target.value)} style={{ width:'auto', minWidth:160 }}>
            <option value="">{t('f_all_cats')}</option>
            {Object.entries(CAT_EMOJI).map(([k,v])=><option key={k} value={k}>{v} {k}</option>)}
          </select>
          <select value={filterPeriod} onChange={e=>setFilterPeriod(e.target.value)} style={{ width:'auto', minWidth:140 }}>
            <option value="">{t('f_all_time_lbl')}</option>
            <option value="week">{t('f_week')}</option>
            <option value="month">{t('f_this_month_lbl')}</option>
            <option value="year">{t('f_year')}</option>
          </select>
        </div>
        {filtered.length===0 ? (
          <div className="empty"><div className="empty-icon">💸</div><p>{t('f_no_expenses')}</p></div>
        ) : filtered.map(e=>(
          <div key={e.id} className="item">
            <div style={{ width:34,height:34,borderRadius:9,background:(CAT_COLORS[e.cat]||'#888')+'18',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,flexShrink:0 }}>{CAT_EMOJI[e.cat]||'📦'}</div>
            <div className="item-body">
              <div className="item-title">{e.desc}</div>
              <div className="item-sub"><span style={{ color:CAT_COLORS[e.cat],textTransform:'capitalize' }}>{e.cat}</span> · {e.date}{e.notes?' · '+e.notes:''}</div>
            </div>
            <div style={{ fontFamily:'monospace',fontWeight:700,color:'var(--red)',flexShrink:0 }}>-BHD{parseFloat(e.amount).toFixed(2)}</div>
            <button className="icon-btn" onClick={()=>{ if(window.confirm('Delete?')) dispatch({ type:'DELETE_EXPENSE', payload:e.id }); }}>🗑️</button>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={t('f_modal')} onClose={()=>setModal(false)}>
          <div className="fg"><label>{t('f_lbl_amount')} *</label><input type="number" step="0.01" min="0" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00" /></div>
          <div className="fg"><label>{t('f_lbl_desc')} *</label><input value={form.desc} onChange={e=>setForm({...form,desc:e.target.value})} placeholder={t('f_ph_desc')} /></div>
          <div className="frow">
            <div className="fg">
              <label>{t('f_lbl_category')}</label>
              <select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>
                {Object.entries(CAT_EMOJI).map(([k,v])=><option key={k} value={k}>{v} {k}</option>)}
              </select>
            </div>
            <div className="fg"><label>{t('f_lbl_date')}</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} /></div>
          </div>
          <div className="fg"><label>{t('f_lbl_notes')}</label><input value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder={t('f_ph_optional')} /></div>
          <div style={{ display:'flex', gap:10, marginTop:6 }}>
            <button className="btn btn-p" style={{ flex:1 }} onClick={save}>{t('f_add_btn')}</button>
            <button className="btn btn-g" onClick={()=>setModal(false)}>{t('f_cancel')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
