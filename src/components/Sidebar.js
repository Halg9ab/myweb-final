import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const NAV = [
  { id:'dashboard', label:'Dashboard', icon:'🏠' },
  { id:'tasks',     label:'Tasks',     icon:'✅' },
  { id:'finance',   label:'Finance',   icon:'💰' },
  { id:'calendar',  label:'Calendar',  icon:'📅' },
  { id:'goals',     label:'Goals',     icon:'🎯' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { state, dispatch } = useApp();
  const [clock, setClock] = useState('');

  useEffect(() => {
    function tick() {
      const n = new Date();
      const h = String(n.getHours()).padStart(2,'0');
      const m = String(n.getMinutes()).padStart(2,'0');
      const s = String(n.getSeconds()).padStart(2,'0');
      setClock(h + ':' + m + ':' + s);
    }
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  function navigate(id) {
    dispatch({ type:'SET_PAGE', payload: id });
    onClose();
  }

  return (
    <div className={'sidebar' + (isOpen ? ' open' : '')}>
      <div className="sidebar-logo">
        <div className="logo-icon">⚡</div>
        <div>
          <div className="logo-name">MyWeb</div>
          <div className="logo-sub">Personal OS</div>
        </div>
      </div>

      <nav className="nav">
        {NAV.map(n => (
          <button
            key={n.id}
            className={'nav-btn' + (state.page === n.id ? ' active' : '')}
            onClick={() => navigate(n.id)}
          >
            <span className="nav-icon">{n.icon}</span>
            <span>{n.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ fontFamily:'monospace', fontSize:15, color:'var(--cyan)', fontWeight:700, textAlign:'center', marginBottom:8 }}>
          {clock}
        </div>
        <div className="status-pill">
          <div className="pulse" />
          All systems go
        </div>
      </div>
    </div>
  );
}
