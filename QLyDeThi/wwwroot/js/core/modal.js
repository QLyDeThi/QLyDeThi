/* core/modal.js - hộp thoại, hộp xác nhận, báo lỗi trên ô nhập */
import { $, $$, esc } from './dom.js';

export function modal(html) {
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeModal(ov); });
  /* Gõ lại vào ô đang báo lỗi thì xóa lỗi */
  ov.addEventListener('input', e => {
    const f = e.target.closest('.field.invalid');
    if (f) { f.classList.remove('invalid'); const er = f.querySelector('.err'); if (er) er.remove(); }
  });
  $('#modalRoot').appendChild(ov);
  const first = $('input,select,textarea', ov);
  if (first) first.focus();
  return ov;
}

export function closeModal(ov) {
  if (!ov) return;
  ov.classList.add('closing');
  setTimeout(() => ov.remove(), 200);
}

export function closeTop() {
  const all = $$('.overlay');
  closeModal(all[all.length - 1]);
}

export function confirmBox(msg, onOk, label = 'Xác nhận') {
  const ov = modal(`<h2>Xác nhận</h2><p>${esc(msg)}</p>
    <div class="modal-foot"><button class="btn-ghost" data-close>Hủy</button><button class="btn-orange sm" id="ok">${esc(label)}</button></div>`);
  $('[data-close]', ov).onclick = () => closeModal(ov);
  $('#ok', ov).onclick = () => { closeModal(ov); onOk(); };
}

/* Đánh dấu một .field là sai và hiện dòng báo lỗi bên dưới */
export function invalid(field, msg) {
  field.classList.remove('invalid');
  void field.offsetWidth;
  field.classList.add('invalid');
  let e = $('.err', field);
  if (!e) { e = document.createElement('div'); e.className = 'err'; field.appendChild(e); }
  e.textContent = msg;
}
