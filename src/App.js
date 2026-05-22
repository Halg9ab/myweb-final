import React from 'react';
import './index.css';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Finance from './pages/Finance';
import Calendar from './pages/Calendar';
import Goals from './pages/Goals';

function AppInner() {
  const { state } = useApp();
  const pages = { dashboard:<Dashboard/>, tasks:<Tasks/>, finance:<Finance/>, calendar:<Calendar/>, goals:<Goals/> };
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        {pages[state.page] || <Dashboard />}
      </div>
    </div>
  );
}

export default function App() {
  return <AppProvider><AppInner /></AppProvider>;
}
