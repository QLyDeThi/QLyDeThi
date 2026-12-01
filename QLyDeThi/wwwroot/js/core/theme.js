/* core/theme.js - giao diện Able Pro (Sáng/Tối) và 4 bộ màu preset-1..4 */
import { $, $$ } from './dom.js';
import { toast } from './toast.js';

export const PRESETS = [
  { id: 'preset-1', name: 'Xanh dương', color: '#4680ff' },
  { id: 'preset-2', name: 'Chàm (Indigo)', color: '#6610f2' },
  { id: 'preset-3', name: 'Tím (Purple)', color: '#673ab7' },
  { id: 'preset-4', name: 'Hồng (Pink)', color: '#e83e8c' }
];

export function applyTheme(t) {
  const mode = t === 'dark' || t === 'space' ? 'dark' : 'light';
  document.documentElement.dataset.theme = mode;
  $('#themeBtn').innerHTML = `<i class="ph ph-${mode === 'light' ? 'moon' : 'sun'}" aria-hidden="true"></i>`;
  try { localStorage.setItem('theme', mode); } catch (_) { }
}

export function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  toast(next === 'light' ? 'Đã chuyển sang giao diện sáng' : 'Đã chuyển sang giao diện tối', 'info');
}

export function currentPreset() {
  return document.documentElement.dataset.preset || 'auto';
}

export function applyPreset(id) {
  if (!id || id === 'auto') {
    delete document.documentElement.dataset.preset;
    try { localStorage.removeItem('preset'); } catch (_) { }
  } else {
    document.documentElement.dataset.preset = id;
    try { localStorage.setItem('preset', id); } catch (_) { }
  }
  $$('.preset-dot').forEach(b => b.classList.toggle('on', b.dataset.preset === (id || 'auto')));
}

export function initTheme() {
  try {
    const t = localStorage.getItem('theme');
    applyTheme(t === 'dark' || t === 'space' ? 'dark' : 'light');
    const p = localStorage.getItem('preset');
    if (p && PRESETS.some(x => x.id === p)) applyPreset(p);
  } catch (_) {
    applyTheme('light');
  }
}
