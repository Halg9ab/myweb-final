import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useLang } from '../context/LangContext';

const NAV = [
  { id:'dashboard', key:'nav_dashboard', icon:'🏠' },
  { id:'tasks',     key:'nav_tasks',     icon:'✅' },
  { id:'finance',   key:'nav_finance',   icon:'💰' },
  { id:'calendar',  key:'nav_calendar',  icon:'📅' },
  { id:'goals',     key:'nav_goals',     icon:'🎯' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { state, dispatch } = useApp();
  const { t, lang, loading, changeLang, LANGUAGES } = useLang();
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
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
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
            <span>{t(n.key)}</span>
          </button>
        ))}
      </nav>

      {/* Language selector */}
      <div className="lang-section">
        <div className="lang-header">🌐 {t('nav_language')}</div>
        <select
          className="lang-select"
          value={lang}
          onChange={e => changeLang(e.target.value)}
          disabled={loading}
        >
          {Object.keys(LANGUAGES).map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        {loading && <div className="lang-loading">{t('nav_translating')}</div>}
      </div>

      <div className="sidebar-footer">
        <div style={{ fontFamily:'monospace', fontSize:15, color:'var(--cyan)', fontWeight:700, textAlign:'center', marginBottom:8 }}>
          {clock}
        </div>
        <div className="status-pill">
          <div className="pulse" />
          {t('nav_status')}
        </div>
      </div>
    </div>
  );
}
