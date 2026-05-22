import React, { createContext, useContext, useReducer, useEffect } from 'react';

const Ctx = createContext();

const INIT = {
  page: 'dashboard',
  tasks: [
    { id:1, title:'Review lecture notes', cat:'university', priority:'high', done:false, deadline:'2025-06-20', notes:'' },
    { id:2, title:'Morning workout', cat:'fitness', priority:'medium', done:true, deadline:'', notes:'' },
    { id:3, title:'Submit CS101 assignment', cat:'university', priority:'high', done:false, deadline:'2025-06-15', notes:'Upload to portal' },
  ],
  expenses: [
    { id:1, amount:45.50, cat:'food', desc:'Weekly groceries', date:'2025-06-01', notes:'' },
    { id:2, amount:12.99, cat:'subscriptions', desc:'Spotify Premium', date:'2025-06-02', notes:'Monthly' },
    { id:3, amount:89.00, cat:'clothes', desc:'New shirt', date:'2025-06-03', notes:'' },
    { id:4, amount:35.00, cat:'transport', desc:'Taxi rides', date:'2025-06-04', notes:'' },
    { id:5, amount:150.00, cat:'bills', desc:'Electric bill', date:'2025-05-15', notes:'' },
  ],
  events: [
    { id:1, title:'Final Exam – CS101', date:'2025-06-20', time:'09:00', cat:'university', done:false, notes:'Room 204' },
    { id:2, title:'Team standup', date:'2025-06-11', time:'10:00', cat:'work', done:false, notes:'Zoom' },
    { id:3, title:'Gym session', date:'2025-06-10', time:'07:00', cat:'fitness', done:false, notes:'' },
  ],
  goals: [
    { id:1, title:'Trip to Japan', target:5000, saved:1850, deadline:'2025-12-01', emoji:'✈️', color:'#00d4ff' },
    { id:2, title:'New Laptop', target:2000, saved:900, deadline:'2025-09-01', emoji:'💻', color:'#8b5cf6' },
    { id:3, title:'Emergency Fund', target:3000, saved:2100, deadline:'2025-08-01', emoji:'🛡️', color:'#10b981' },
  ],
  nextId: 100,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PAGE': return { ...state, page: action.payload };
    case 'ADD_TASK': return { ...state, tasks: [...state.tasks, action.payload], nextId: state.nextId + 1 };
    case 'UPDATE_TASK': return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TASK': return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) };
    case 'TOGGLE_TASK': return { ...state, tasks: state.tasks.map(t => t.id === action.payload ? { ...t, done: !t.done } : t) };
    case 'ADD_EXPENSE': return { ...state, expenses: [...state.expenses, action.payload], nextId: state.nextId + 1 };
    case 'DELETE_EXPENSE': return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload) };
    case 'ADD_EVENT': return { ...state, events: [...state.events, action.payload], nextId: state.nextId + 1 };
    case 'UPDATE_EVENT': return { ...state, events: state.events.map(e => e.id === action.payload.id ? action.payload : e) };
    case 'DELETE_EVENT': return { ...state, events: state.events.filter(e => e.id !== action.payload) };
    case 'DONE_EVENT': return { ...state, events: state.events.map(e => e.id === action.payload ? { ...e, done: true } : e) };
    case 'ADD_GOAL': return { ...state, goals: [...state.goals, action.payload], nextId: state.nextId + 1 };
    case 'UPDATE_GOAL': return { ...state, goals: state.goals.map(g => g.id === action.payload.id ? action.payload : g) };
    case 'DELETE_GOAL': return { ...state, goals: state.goals.filter(g => g.id !== action.payload) };
    case 'DEPOSIT': return { ...state, goals: state.goals.map(g => g.id === action.payload.id ? { ...g, saved: Math.min(g.target, g.saved + action.payload.amount) } : g) };
    case 'LOAD': return { ...action.payload, page: state.page };
    default: return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INIT, (init) => {
    try {
      const saved = localStorage.getItem('myweb_data');
      if (saved) return { ...init, ...JSON.parse(saved) };
    } catch (e) {}
    return init;
  });

  useEffect(() => {
    const { page, ...toSave } = state;
    localStorage.setItem('myweb_data', JSON.stringify(toSave));
  }, [state]);

  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export function useApp() { return useContext(Ctx); }
