/* components/panel.js - khung nội dung: panel có tiêu đề, tiêu đề mục, trạng thái rỗng */
import { ph } from '../core/dom.js';

/* title/sub/head là HTML tin cậy do code truyền vào; dữ liệu từ server phải qua esc() trước khi đưa vào body */
export const panel = (title, sub, body, head = '') =>
  `<div class="panel"><div class="panel-head"><div><h3>${title}</h3><p>${sub}</p></div>${head}</div>${body}</div>`;

export const section = (title, sub, btn = '') =>
  `<div class="section-heading"><div><h2>${title}</h2><p>${sub}</p></div>${btn}</div>`;

export const empty = (text, icon = 'tray') => `<div class="empty">${ph(icon)}<p>${text}</p></div>`;
