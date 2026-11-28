/* components/table.js - bảng dữ liệu. cols = [tiêu đề], rows = [[ô HTML, ...]].
   Giá trị từ server trong ô phải qua esc() trước khi đưa vào. */
export const table = (cols, rows) =>
  `<div class="table-card"><div class="table-scroll"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((r, i) => `<tr style="--i:${i}">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
