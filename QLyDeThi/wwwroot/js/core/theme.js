/* core/theme.js - đổi giao diện sáng / tím vũ trụ, nhớ lựa chọn trong localStorage */
import { $ } from './dom.js';

export function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $('#themeBtn').textContent = t === 'light' ? '🌙' : '☀️';
  try { localStorage.setItem('theme', t); } catch (_) { }
}

export function toggleTheme() {
  applyTheme(document.documentElement.dataset.theme === 'light' ? 'space' : 'light');
}

export function initTheme() {
  try { if (localStorage.getItem('theme') === 'light') applyTheme('light'); } catch (_) { }
}
