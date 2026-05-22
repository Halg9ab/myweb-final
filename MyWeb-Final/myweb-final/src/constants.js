export const CAT_COLORS = {
  food:'#f59e0b', transport:'#06b6d4', entertainment:'#f97316',
  clothes:'#ec4899', tech:'#3b82f6', subscriptions:'#8b5cf6',
  education:'#10b981', bills:'#ef4444', personal:'#a78bfa',
  savings:'#34d399', misc:'#94a3b8',
};
export const CAT_EMOJI = {
  food:'🍔', transport:'🚗', entertainment:'🎬', clothes:'👗',
  tech:'💻', subscriptions:'📱', education:'📚', bills:'🧾',
  personal:'✨', savings:'💰', misc:'📦',
};
export const EVT_COLORS = {
  university:'#3b82f6', work:'#10b981', personal:'#ec4899',
  fitness:'#f59e0b', social:'#8b5cf6', other:'#94a3b8',
};
export const GOAL_COLORS = ['#00d4ff','#8b5cf6','#10b981','#f59e0b','#ec4899','#3b82f6'];
export const TASK_CATS   = ['university','work','personal','fitness','other'];
export const EXPENSE_CATS = Object.keys(CAT_COLORS);
export const EVENT_CATS  = Object.keys(EVT_COLORS);
export const EMOJIS = ['🎯','✈️','💻','🛡️','🏠','🎓','🚗','📱','⌚','🎮','🏖️','💰','🌍','🏋️','📸'];

export function today() { return new Date().toISOString().split('T')[0]; }
export function daysLeft(d) {
  if (!d) return null;
  return Math.ceil((new Date(d) - new Date()) / 86400000);
}
export function pct(a, b) { return b ? Math.min(100, Math.round(a / b * 100)) : 0; }
