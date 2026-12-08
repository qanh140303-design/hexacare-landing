/* Chọn chai, giá và thanh mua dính. Bàn xoay 3D ở hero.js báo chai đang đứng trước qua sự kiện "chai" */
(() => {
  const D = window.HX4, $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)], tien = (n) => n.toLocaleString('vi-VN') + '₫';
  let chon = 0, sl = 1, tuMua = false;
  const nhom = (g, i) => $$('button', g).forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
  function hienTruoc(i) {           // màn đầu và thanh dính theo chai đang đứng trước
    const c = D.chai[i]; nhom($('#bang [data-nhom]'), i); $$('[data-ten]').forEach((e) => { e.textContent = c.ten; }); $('[data-ph]').textContent = 'pH ' + c.ph; $('[data-dung]').textContent = c.dung; $('[data-xem]').href = '#' + c.ma;
    $('#tu-van form').dataset.sp = c.ma === 'be' ? 67 : 66; $$('[data-mua]').forEach((a) => { a.href = c.link; a.textContent = a.closest('#dinh') ? 'Mua' : 'Mua ' + tien(c.gia); a.setAttribute('aria-label', `Mua chai ${c.ten}, ${tien(c.gia)}`); }); if (!tuMua) hienMua(i);
  }
  function hienMua(i) {
    chon = i; $('#tu-van form').dataset.sp = D.chai[i].ma === 'be' ? 67 : 66; const c = D.chai[i], t = c.gia * sl, con = D.freeshipTu - t; nhom($('#mua [data-nhom]'), i); $('[data-sl]').textContent = sl; $('[data-tong]').textContent = tien(t);
    $('[data-giao]').textContent = con <= 0 ? 'Đơn này được miễn phí giao.' : `Phí giao ${tien(D.phiGiao)}. Từ ${tien(D.freeshipTu)} được miễn phí giao.`;
    const a = $('[data-mua-to]'); a.href = c.link; a.textContent = `Mua chai ${c.goi} tại Polome`;
  }
  addEventListener('chai', (e) => hienTruoc(e.detail));
  $$('[data-nhom]').forEach((g) => {
    const mua = !!g.closest('#mua'), lam = (i) => { if (mua) { tuMua = true; hienMua(i); } else { tuMua = false; if (D.toi) D.toi(i); else hienTruoc(i); } };
    g.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) lam(+b.dataset.i); });
    g.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); const L = $$('button', g), n = (L.indexOf(document.activeElement) + k + L.length) % L.length; L[n].focus(); lam(n); });
  });
  $$('[data-luong]').forEach((b) => b.addEventListener('click', () => { sl = Math.min(20, Math.max(1, sl + +b.dataset.luong)); hienMua(chon); }));
  hienTruoc(0);

  /* thanh mua dính: theo chai đang đọc, ẩn khi đã thấy nút mua khác */
  const dinh = $('#dinh'), thay = new Map(), q = new IntersectionObserver((L) => { L.forEach((x) => thay.set(x.target, x.isIntersecting)); dinh.classList.toggle('len', ![...thay.values()].some(Boolean)); }); [$('#san'), $('#mua'), $('#tu-van'), $('.chan')].forEach((e) => q.observe(e));
  const doc = new IntersectionObserver((L) => L.forEach((x) => { if (!x.isIntersecting) return; const i = D.chai.findIndex((c) => c.ma === x.target.id), c = D.chai[i]; $('[data-ten]', dinh).textContent = c.ten; const a = $('.nut', dinh); a.href = c.link; a.setAttribute('aria-label', `Mua chai ${c.ten}, ${tien(c.gia)}`); if (!tuMua) hienMua(i); }), { rootMargin: '-45% 0px -45% 0px' }); $$('.ct').forEach((e) => doc.observe(e));
})();
