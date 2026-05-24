import React, { createContext, useContext, useState, useEffect } from 'react';

// All translatable UI strings (English = default)
export const UI = {
  // Sidebar / Nav
  nav_dashboard: 'Dashboard',
  nav_tasks: 'Tasks',
  nav_finance: 'Finance',
  nav_calendar: 'Calendar',
  nav_goals: 'Goals',
  nav_status: 'All systems go',
  nav_language: 'Language',
  nav_translating: 'Translating…',

  // Dashboard
  d_trend: 'Spending trend',
  d_by_cat: 'Spending by category',
  d_pending: 'Pending tasks',
  d_events: 'Upcoming events',
  d_goals: 'Goals overview',
  d_total_spent: 'Total spent',
  d_tasks_done: 'Tasks done',
  d_total_saved: 'Total saved',
  d_upcoming: 'Upcoming events',
  d_all_caught_up: 'All caught up!',
  d_no_expenses: 'No expenses yet',
  d_no_events: 'No upcoming events',

  // Tasks
  t_title: 'Tasks',
  t_add: '+ Add Task',
  t_complete: 'complete',
  t_completed_lbl: 'Completed',
  t_high_prio: 'High priority',
  t_overdue: 'Overdue',
  t_remaining: 'Remaining',
  t_no_tasks: 'No tasks here',
  t_sort_priority: 'Sort: Priority',
  t_sort_deadline: 'Sort: Deadline',
  t_sort_status: 'Sort: Status',
  t_modal_add: 'Add Task',
  t_modal_edit: 'Edit Task',
  t_lbl_title: 'Title',
  t_lbl_notes: 'Notes',
  t_lbl_category: 'Category',
  t_lbl_priority: 'Priority',
  t_lbl_deadline: 'Deadline',
  t_ph_title: 'Task title',
  t_ph_notes: 'Optional',
  t_save: 'Save',
  t_cancel: 'Cancel',
  t_prio_high: 'High',
  t_prio_medium: 'Medium',
  t_prio_low: 'Low',

  // Finance
  f_title: 'Finance',
  f_add: '+ Log Expense',
  f_all_time_lbl: 'All time',
  f_this_month_lbl: 'This month',
  f_transactions: 'Transactions',
  f_avg: 'Avg per item',
  f_pie_title: 'Spending by category',
  f_bar_title: 'Category breakdown',
  f_history: 'Expense history',
  f_search_ph: 'Search…',
  f_all_cats: 'All categories',
  f_week: 'This week',
  f_year: 'This year',
  f_no_data: 'No data',
  f_no_expenses: 'No expenses found',
  f_lbl_amount: 'Amount',
  f_lbl_desc: 'Description',
  f_lbl_category: 'Category',
  f_lbl_date: 'Date',
  f_lbl_notes: 'Notes',
  f_ph_desc: 'What did you spend on?',
  f_ph_optional: 'Optional',
  f_add_btn: 'Add Expense',
  f_cancel: 'Cancel',
  f_modal: 'Log Expense',

  // Calendar
  c_add: '+ Add Event',
  c_upcoming_title: 'All upcoming events',
  c_no_events: 'No upcoming events',
  c_done_btn: 'Done',
  c_modal_add: 'Add Event',
  c_modal_edit: 'Edit Event',
  c_lbl_title: 'Title',
  c_lbl_date: 'Date',
  c_lbl_time: 'Time',
  c_lbl_category: 'Category',
  c_lbl_notes: 'Notes',
  c_ph_title: 'Event name',
  c_ph_notes: 'Optional',
  c_save: 'Save Event',
  c_cancel: 'Cancel',
  c_cat_university: 'University',
  c_cat_work: 'Work',
  c_cat_personal: 'Personal',
  c_cat_fitness: 'Fitness',
  c_cat_social: 'Social',
  c_cat_other: 'Other',

  // Goals
  g_title: 'Goals & Savings',
  g_add: '+ New Goal',
  g_total_saved: 'Total saved',
  g_total_target: 'Total target',
  g_still_needed: 'Still needed',
  g_achieved: 'Achieved',
  g_overall: 'Overall savings progress',
  g_saved_word: 'saved',
  g_to_go: 'to go',
  g_overdue: 'overdue',
  g_due_today: 'Due today',
  g_days_left: 'days left',
  g_pct_complete: 'complete',
  g_goal_reached: 'Goal reached!',
  g_goal_achieved: '🎉 Goal achieved!',
  g_add_savings: '+ Add to savings',
  g_create_new: 'Create new goal',
  g_modal_edit: 'Edit Goal',
  g_modal_new: 'New Goal',
  g_choose_icon: 'Choose icon',
  g_lbl_name: 'Goal name',
  g_lbl_target: 'Target amount',
  g_lbl_saved: 'Already saved',
  g_lbl_deadline: 'Deadline',
  g_save: 'Save Goal',
  g_cancel: 'Cancel',
  g_deposit_title: 'Add to savings',
  g_deposit_adding: 'Adding to',
  g_deposit_lbl: 'Amount',
  g_deposit_confirm: 'Confirm Deposit',
  g_deposit_cancel: 'Cancel',
};

export const LANGUAGES = {
  'English':               'en',
  'Spanish':               'es',
  'Russian':               'ru',
  'German':                'de',
  'French':                'fr',
  'Japanese':              'ja',
  'Portuguese':            'pt',
  'Italian':               'it',
  'Dutch':                 'nl',
  'Turkish':               'tr',
  'Persian':               'fa',
  'Chinese (Simplified)':  'zh',
  'Chinese (Traditional)': 'zh-TW',
  'Arabic':                'ar',
  'Polish':                'pl',
  'Korean':                'ko',
  'Vietnamese':            'vi',
  'Indonesian':            'id',
  'Hindi':                 'hi',
};

const RTL_LANGS = new Set(['Arabic', 'Persian']);

async function translateAll(targetCode) {
  const entries = Object.entries(UI);
  const result = {};

  // Chunk by ~400 chars to stay within MyMemory limit
  const chunks = [];
  let chunk = [];
  let len = 0;
  for (const [key, val] of entries) {
    if (len + val.length + 1 > 400 && chunk.length > 0) {
      chunks.push(chunk);
      chunk = [];
      len = 0;
    }
    chunk.push([key, val]);
    len += val.length + 1;
  }
  if (chunk.length) chunks.push(chunk);

  for (const ch of chunks) {
    const query = ch.map(([, v]) => v).join('\n');
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=en|${targetCode}`
      );
      const data = await res.json();
      if (data.responseStatus === 200) {
        const lines = data.responseData.translatedText.split('\n');
        ch.forEach(([key, val], i) => {
          result[key] = lines[i]?.trim() || val;
        });
      } else {
        ch.forEach(([key, val]) => { result[key] = val; });
      }
    } catch {
      ch.forEach(([key, val]) => { result[key] = val; });
    }
    // Brief pause between chunks to be polite to the free API
    await new Promise(r => setTimeout(r, 120));
  }

  return result;
}

const LangContext = createContext();

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('myweb_lang') || 'English');
  const [strings, setStrings] = useState(() => {
    const saved = localStorage.getItem('myweb_lang') || 'English';
    if (saved === 'English') return UI;
    const cached = localStorage.getItem(`myweb_tr_${saved}`);
    return cached ? JSON.parse(cached) : UI;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.documentElement.dir = RTL_LANGS.has(lang) ? 'rtl' : 'ltr';
  }, [lang]);

  async function changeLang(newLang) {
    localStorage.setItem('myweb_lang', newLang);
    setLang(newLang);

    if (newLang === 'English') {
      setStrings(UI);
      return;
    }

    const cacheKey = `myweb_tr_${newLang}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      setStrings(JSON.parse(cached));
      return;
    }

    setLoading(true);
    const code = LANGUAGES[newLang];
    const translated = await translateAll(code);
    localStorage.setItem(cacheKey, JSON.stringify(translated));
    setStrings(translated);
    setLoading(false);
  }

  const t = (key) => strings[key] ?? UI[key] ?? key;

  return (
    <LangContext.Provider value={{ lang, t, loading, changeLang, LANGUAGES }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() { return useContext(LangContext); }
