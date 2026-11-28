/* components/password-field.js - ô nhập mật khẩu có nút Hiện/Ẩn, dùng ở cả 3 màn hình xác thực */
import { esc } from '../core/dom.js';

export function passwordField({ id, label, autocomplete, hint = '' }) {
  return `<div class="field"><label for="${id}">${esc(label)}</label>
    <div class="pw-wrap"><input id="${id}" type="password" autocomplete="${autocomplete}" required>
      <button type="button" class="pw-toggle" data-toggle="${id}" aria-label="Hiện mật khẩu">Hiện</button></div>
    ${hint ? `<div class="pw-rule">${esc(hint)}</div>` : ''}</div>`;
}

/* Gắn sự kiện cho các nút Hiện/Ẩn trong root (gọi sau khi vẽ) */
export function bindPasswordToggles(root) {
  root.querySelectorAll('.pw-toggle').forEach(btn => btn.addEventListener('click', () => {
    const input = root.querySelector('#' + btn.dataset.toggle);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Ẩn' : 'Hiện';
    btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  }));
}
