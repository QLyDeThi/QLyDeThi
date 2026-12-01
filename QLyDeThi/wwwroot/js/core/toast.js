/* core/toast.js - thông báo nổi dùng thư viện FuiToast. type: '' | 'success' | 'warn' | 'error' | 'info' | 'loading' */
import { esc } from './dom.js';

const TYPE_MAP = {
  error: 'error',
  warn: 'warning',
  warning: 'warning',
  info: 'info',
  loading: 'loading'
};

function ensureContainer() {
  if (!document.getElementById('fui-toast') && document.body) {
    const el = document.createElement('div');
    el.id = 'fui-toast';
    document.body.appendChild(el);
  }
}

export function toast(msg, type = '', opts = {}) {
  if (!msg) return null;
  const api = window.FuiToast;
  if (!api) return null;
  ensureContainer();
  const method = TYPE_MAP[type] || 'success';
  return api[method](esc(msg), { isClose: false, duration: 3000, ...opts });
}
