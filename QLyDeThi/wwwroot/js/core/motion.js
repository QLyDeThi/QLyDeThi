/* core/motion.js - hiệu ứng chuyển động nhẹ (ripple nút bấm, skeleton tải trang, vào ứng dụng mượt) */
const REDUCED = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const RIPPLE_SEL = '.primary-btn, .btn-orange, .btn-ok, .btn-no, .tile';

/* Hiệu ứng gợn sóng khi nhấn nút chính / ô chức năng */
export function bindRipples() {
  document.addEventListener('pointerdown', e => {
    if (e.button !== 0 || REDUCED()) return;
    const btn = e.target.closest(RIPPLE_SEL);
    if (!btn || btn.disabled) return;

    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 1.4;
    const wave = document.createElement('span');
    wave.className = 'ripple-wave';
    wave.style.width = wave.style.height = size + 'px';
    wave.style.left = (e.clientX - r.left - size / 2) + 'px';
    wave.style.top = (e.clientY - r.top - size / 2) + 'px';
    btn.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove(), { once: true });
    setTimeout(() => wave.remove(), 650);
  });
}

/* Chạy hoạt ảnh vào khung ứng dụng một lần khi đăng nhập thành công (tránh nháy lại mỗi lần đổi tab) */
export function playAppEnter(appEl) {
  if (!appEl || REDUCED()) return;
  appEl.classList.remove('app-enter');
  void appEl.offsetWidth;
  appEl.classList.add('app-enter');
  setTimeout(() => appEl.classList.remove('app-enter'), 900);
}

/* Khung xương tải dữ liệu (skeleton) khớp bố cục từng loại trang */
export function skeletonHtml(page) {
  if (page === 'home' || page === 'stats') {
    const cards = Array.from({ length: 4 }, (_, i) =>
      `<div class="stat-card sk-card" style="--i:${i}">
        <div class="sk sk-ico"></div>
        <div class="sk sk-line w50"></div>
        <div class="sk sk-num"></div>
        <div class="sk sk-line w70"></div>
      </div>`).join('');
    const panel = `<div class="panel sk-panel">
      <div class="sk sk-line w40"></div>
      <div class="sk sk-line w80"></div>
      <div class="sk sk-block"></div>
    </div>`;
    return `<div class="page">
      <div class="stats-grid">${cards}</div>
      <div class="two-col">${panel}${panel}</div>
    </div>`;
  }
  const rows = Array.from({ length: 5 }, (_, i) =>
    `<div class="sk-row" style="--i:${i}">
      <div class="sk sk-line w20"></div>
      <div class="sk sk-line w45"></div>
      <div class="sk sk-line w20"></div>
    </div>`).join('');
  return `<div class="page">
    <div class="sk-head">
      <div class="sk sk-title"></div>
      <div class="sk sk-btn"></div>
    </div>
    <div class="table-card sk-table">${rows}</div>
  </div>`;
}
