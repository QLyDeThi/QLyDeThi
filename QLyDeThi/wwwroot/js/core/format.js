/* core/format.js - định dạng chữ, ngày, danh sách tên dùng chung */
import { S } from './state.js';

export function greet() {
  const h = new Date().getHours();
  const part = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  return part + ', ' + S.user.fullName + ' 👋';
}

/* "2026-11-26T09:30:00" -> "26/11/2026" */
export const fmtDate = iso => (iso ? new Date(iso).toLocaleDateString('vi-VN') : '');

/* Điểm / số thập phân từ server: 10 -> "10", 7.5 -> "7,5" */
export const fmtNum = n => String(+Number(n).toFixed(2)).replace('.', ',');

/* ["An", "Bình", "Chi", "Dung"] -> "An, Bình, Chi và 1 mục khác" */
export function listNames(names, max = 3) {
  if (names.length <= max) return names.join(', ');
  return names.slice(0, max).join(', ') + ' và ' + (names.length - max) + ' mục khác';
}

/* Sắp xếp theo ngày giảm dần (mới nhất trước) */
export const newestFirst = (list, key) => [...list].sort((a, b) => new Date(b[key] || 0) - new Date(a[key] || 0));
