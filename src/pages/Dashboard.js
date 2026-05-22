import React from 'react';
import { useApp } from '../context/AppContext';
import { CAT_COLORS, CAT_EMOJI, EVT_COLORS, pct } from '../constants';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

const QUOTES = [
  "Discipline is choosing what you want most over what you want now.",
  "Track it, improve it, own it.",
  "Small consistent steps compound into massive results.",
  "Every dollar you track is a dollar you control.",
  "Focus on progress, not perfection.",
];

function StatCard({ color, emoji, value, label, valueColor }) {
  return (
    <div className={'stat ' + color}>
      <div style={{ fontSize:22, marginBottom:8 }}>{emoji}</div>
      <div className="stat-val" style={{ color: valueColor }}>{value}</div>
      <div className="stat-lbl">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const { state, dispatch } = useApp();
  const { tasks, expenses, goals, events } = state;

  const totalSpent  = expenses.reduce((s, e) => s + e.amount, 0);
  const doneTasks   = tasks.filter(t => t.done).length;
  const taskPct     = pct(doneTasks, tasks.length);
  const totalSaved  = goals.reduce((s, g) => s + g.saved, 0);
  const upcomingEvt = events.filter(e => !e.done).length;

  // spending by category for chart
  const catTotals = {};
  expenses.forEach(e => { catTotals[e.cat] = (catTotals[e.cat] || 0) + e.amount; });
  const barData = Object.entries(catTotals).sort((a,b) => b[1]-a[1]).slice(0,6);
  const maxBar  = Math.max(...barData.map(([,v]) => v), 1);

  // area chart mock data
  const areaData = ['Jan','Feb','Mar','Apr','May','Jun'].map((m, i) => ({
    month: m,
    spent: Math.round(300 + i * 45 + Math.random() * 100),
  }));

  const pendingTasks  = tasks.filter(t => !t.done).slice(0, 5);
  const upcomingEvts  = events.filter(e => !e.done).sort((a,b) => a.date.localeCompare(b.date)).slice(0, 4);
  const quote = QUOTES[new Date().getDay() % QUOTES.length];

  return (
    <div className="page">
      {/* Quote */}
      <div style={{ background:'rgba(0,212,255,.06)', border:'1px solid rgba(0,212,255,.12)', borderRadius:12, padding:'12px 18px', marginBottom:22, display:'flex', alignItems:'center', gap:10 }}>
        <span style={{ fontSize:16 }}>💡</span>
        <span style={{ fontSize:13, color:'var(--muted)', fontStyle:'italic' }}>{quote}</span>
      </div>

      {/* Stats */}
      <div className="g4" style={{ marginBottom:22 }}>
        <StatCard color="c" emoji="💰" value={'BHD'+totalSpent.toFixed(0)} label="Total spent"         valueColor="var(--cyan)"   />
        <StatCard color="g" emoji="✅" value={doneTasks+'/'+tasks.length} label={'Tasks done · '+taskPct+'%'} valueColor="var(--green)"  />
        <StatCard color="p" emoji="🎯" value={'BHD'+totalSaved.toLocaleString()} label="Total saved"   valueColor="var(--purple)" />
        <StatCard color="o" emoji="📅" value={upcomingEvt} label="Upcoming events"                   valueColor="var(--orange)" />
      </div>

      {/* Charts row */}
      <div className="g2" style={{ marginBottom:22 }}>
        {/* Area chart */}
        <div className="card">
          <div className="card-title">📈 Spending trend</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={areaData}>
              <defs>
                <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill:'#7a87a8', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background:'#0e1424', border:'1px solid rgba(0,212,255,.2)', borderRadius:8, fontSize:12 }}
                labelStyle={{ color:'#7a87a8' }}
                itemStyle={{ color:'#00d4ff' }}
              />
              <Area type="monotone" dataKey="spent" stroke="#00d4ff" strokeWidth={2} fill="url(#cg)" name="Spent $" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Bar chart */}
        <div className="card">
          <div className="card-title">📊 Spending by category</div>
          {barData.length > 0 ? (
            <div className="bars">
              {barData.map(([cat, amt]) => (
                <div key={cat} className="bar-col">
                  <div className="bar-val">${amt.toFixed(0)}</div>
                  <div className="bar-rect" style={{ height: Math.max(4, amt/maxBar*100) + 'px', background: CAT_COLORS[cat] || '#888' }} />
                  <div className="bar-lbl">{CAT_EMOJI[cat] || '📦'}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty"><div className="empty-icon">📊</div><p>No expenses yet</p></div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="g3">
        {/* Tasks */}
        <div className="card">
          <div className="card-title">⏳ Pending tasks</div>
          {pendingTasks.length > 0 ? pendingTasks.map(t => (
            <div key={t.id} className="item">
              <div className={'cb' + (t.done ? ' on' : '')} onClick={() => dispatch({ type:'TOGGLE_TASK', payload:t.id })} style={{ cursor:'pointer' }}>
                {t.done ? '✓' : ''}
              </div>
              <div className="item-body">
                <div className="item-title">{t.title}</div>
                <div className="item-sub" style={{ textTransform:'capitalize' }}>{t.cat}{t.deadline ? ' · ' + t.deadline : ''}</div>
              </div>
              <div className={'prio ' + t.priority} />
            </div>
          )) : (
            <div className="empty"><div className="empty-icon">🎉</div><p>All caught up!</p></div>
          )}
        </div>

        {/* Events */}
        <div className="card">
          <div className="card-title">📅 Upcoming events</div>
          {upcomingEvts.length > 0 ? upcomingEvts.map(e => (
            <div key={e.id} className="item" style={{ borderLeft:`3px solid ${EVT_COLORS[e.cat] || 'var(--blue)'}` }}>
              <div className="item-body">
                <div className="item-title">{e.title}</div>
                <div className="item-sub">{e.date} · {e.time}</div>
              </div>
            </div>
          )) : (
            <div className="empty"><div className="empty-icon">📅</div><p>No upcoming events</p></div>
          )}
        </div>

        {/* Goals */}
        <div className="card">
          <div className="card-title">🎯 Goals overview</div>
          {goals.map(g => {
            const p = pct(g.saved, g.target);
            return (
              <div key={g.id} style={{ marginBottom:14 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:5 }}>
                  <span>{g.emoji} {g.title}</span>
                  <span style={{ color:g.color, fontFamily:'monospace', fontWeight:700 }}>{p}%</span>
                </div>
                <div className="prog">
                  <div className="prog-fill" style={{ width:p+'%', background:g.color }} />
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--muted)', marginTop:3 }}>
                  <span>${g.saved.toLocaleString()}</span>
                  <span>${g.target.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
