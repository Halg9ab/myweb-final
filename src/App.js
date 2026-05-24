import React, { useState } from 'react';
import './index.css';
import { AppProvider, useApp } from './context/AppContext';
import { LangProvider } from './context/LangContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Finance from './pages/Finance';
import Calendar from './pages/Calendar';
import Goals from './pages/Goals';

function AppInner() {
  const { state } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pages = { dashboard:<Dashboard/>, tasks:<Tasks/>, finance:<Finance/>, calendar:<Calendar/>, goals:<Goals/> };

  function closeSidebar() { setSidebarOpen(false); }

  return (
    <div className="app">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      {sidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar} />}
      <div className="main">
        <div className="mobile-topbar">
          <button className="hamburger" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle menu">
            <span /><span /><span />
          </button>
          <div className="mobile-topbar-logo">⚡ MyWeb</div>
        </div>
        {pages[state.page] || <Dashboard />}
      </div>
    </div>
  );
}

export default function App() {
  return <LangProvider><AppProvider><AppInner /></AppProvider></LangProvider>;
}
