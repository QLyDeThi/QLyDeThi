/* core/toast.js - thông báo nhỏ góc phải dưới. type: '' | 'warn' | 'error' */
import { $ } from './dom.js';

export function toast(msg, type) {
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' ' + type : '');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2800);
}
