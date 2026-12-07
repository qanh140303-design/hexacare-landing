(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], TAU = Math.PI * 2, HX = window.HX;
  const tinh = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kep = (v, a, b) => Math.min(b, Math.max(a, v));
  const so = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  /* ---------- Chai xoay: thân trơn + hình in uốn quanh trụ + vòi ---------- */
  const tai = (u) => { const i = new Image(); i.src = u; return i; };
  const than = tai('img/than.webp'), nhan = tai('img/nhan.webp'), voi = tai('img/voi.webp'), lop = [than, nhan, voi];
  const san = () => lop.every((i) => i.complete && i.naturalWidth);
  /* bản nhãn thu nhỏ từng nấc cho gương: thu thẳng từ ảnh lớn thì chữ bị vỡ */
  let nho = null;
  function nhanNho(W) {
    if (nho && nho.W === W) return nho.c;
    let c = nhan, w = nhan.naturalWidth, h = nhan.naturalHeight; const dich = W * 1.15;
    while (w > dich) { const n = Math.max(dich, w / 2), t = document.createElement('canvas'); t.width = Math.round(n); t.height = Math.round(h * n / w); const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, t.width, t.height); c = t; h = t.height; w = n; if (n === dich) break; }
    nho = { W, c }; return c;
  }
  /* guong = true: hình trong gương phía sau. Gương giữ nguyên trái phải, chỉ đảo trước sau, nên thấy mặt lưng chai và chữ bị ngược */
  function veChai(cv, r, guong) {
    const W = cv.width, H = cv.height; if (!W || !H || !san()) return;
    const hinh = guong ? nhanNho(W) : nhan, g = cv.getContext('2d'), k = (hinh.naturalWidth || hinh.width) / W, cx = W * 0.503, R = W * 0.397, mx = W * 0.4935, c = Math.cos(r);
    g.clearRect(0, 0, W, H); g.drawImage(than, 0, 0, W, H);
    for (let x = Math.ceil(cx - R); x < cx + R; x++) {
      const u = (x + 0.5 - cx) / R; if (Math.abs(u) >= 0.995) continue;
      const q = ((((guong ? Math.PI - Math.asin(u) : Math.asin(u)) - r) % TAU) + TAU + Math.PI * 3) % TAU - Math.PI; if (Math.abs(q) > 1.25) continue;
      g.globalAlpha = kep((1 - Math.abs(u)) * 9, 0, 1);
      g.drawImage(hinh, (cx + R * Math.sin(q)) * k, 0, Math.max(0.6, k * Math.cos(q) / Math.max(0.15, Math.sqrt(1 - u * u))), hinh.naturalHeight || hinh.height, x, 0, 1.35, H);
    }
    g.globalAlpha = 1; g.save(); g.translate(mx, 0); g.scale((c < 0 ? -1 : 1) * Math.max(0.34, Math.abs(c)), 1); g.drawImage(voi, -mx, 0, W, H); g.restore();
    if (guong) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(74, 34, 38, .3)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }   // gương cũ: tối và đục hơn
  }

  /* ---------- Hộp nhạc ---------- */
  const hop = $('#hop'), tam = $('#tam'), chai = $('#chai'), bong = $('#bong'), chai2 = $('#chai2'), quay = $('#quay'), loi = $('#loi');
  const dinh = $('#dinh'), mua = $('#mua'), anh = $('.nhip__anh img');
  const LOI = ['Dung dịch vệ sinh cho bé gái 3–12 tuổi, sản xuất tại Pháp', 'Chai riêng của con, không dùng chung với mẹ', 'pH 4.5 và chiết xuất lá xô thơm, ghi trên nhãn', 'Có phiếu công bố mỹ phẩm tại Việt Nam'];
  /* chủ đề Hồ thiên nga, Tchaikovsky (1876), đã thuộc sở hữu chung */
  const NHAC = [78, 71, 73, 74, 76, 78, 74, 78, 74, 78, 71, 74, 71, 67, 74, 71, 71, 76, 74, 73, 71, 73, 74, 76, 78];
  let rot = 0, vt = 0, tong = 0, moc = 0, not = 0, keo = null, tuQuay = !tinh, ac = null, kl = 0, thay = true;
  function dat() {
    const W = hop.clientWidth, H = hop.clientHeight, u = W >= 860 ? H * 1.14 / 1935 : Math.max(W / 1080, H / 1935), w = 1080 * u, h = 1935 * u, d = Math.min(2, devicePixelRatio || 1);
    Object.assign(tam.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H - h) * 0.5 + 'px' });
    const ch = h * 0.4578, cw = ch * 460 / 1260; chai.width = Math.round(cw * d); chai.height = Math.round(ch * d);
    Object.assign(chai.style, { width: cw + 'px', height: ch + 'px', left: '50.13%', top: '77.76%' });
    const db = Math.min(1.7, d); bong.width = Math.round(cw * 0.68 * db); bong.height = Math.round(ch * 0.68 * db);   // nhỏ hơn màn hình một chút: mềm nét như nhìn qua gương
    chai2.width = Math.round(chai2.clientWidth * d); chai2.height = Math.round(chai2.clientHeight * d); ve(); cuon();
  }
  function ve() {
    veChai(chai, rot); veChai(bong, rot, true); $('i', quay).style.transform = `rotate(${rot}rad)`; quay.setAttribute('aria-valuenow', Math.round(((rot % TAU + TAU) % TAU) * 360 / TAU));
    const k = Math.floor(Math.abs(rot) / TAU + 0.12) % LOI.length;
    if (k !== kl) { kl = k; loi.classList.add('an'); setTimeout(() => { loi.textContent = LOI[kl]; loi.classList.remove('an'); }, 180); }
  }
  function moTieng() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { /* máy không có âm thanh: bỏ qua */ } }
  function ting(n) {
    if (!ac) return; const t = ac.currentTime, f = 440 * 2 ** ((n - 57) / 12);
    for (const [m, a, d] of [[1, 0.2, 1.7], [2, 0.065, 0.9], [4.02, 0.04, 0.35]]) {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
    }
  }
  function xoay(d, coTieng) {
    rot += d; tong += Math.abs(d);
    if (coTieng && tong - moc > TAU / 9) {
      moc = tong; ting(NHAC[not++ % NHAC.length]);
      if (!tinh) { const n = document.createElement('span'); n.className = 'not'; n.textContent = not % 2 ? '♪' : '♫'; n.style.cssText = `left:calc(50% + ${Math.random() * 130 - 75}px);top:46%;--x:${Math.random() * 120 - 60}px`; hop.append(n); setTimeout(() => n.remove(), 1500); }
    }
    ve();
  }
  const goc = (e) => { const r = quay.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  quay.addEventListener('pointerdown', (e) => { quay.setPointerCapture(e.pointerId); keo = goc(e); tuQuay = false; vt = 0; moc = tong; moTieng(); quay.classList.add('da'); });
  quay.addEventListener('pointermove', (e) => { if (keo === null) return; const g = goc(e); let d = g - keo; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; keo = g; vt = kep(d, -0.3, 0.3); xoay(d, true); });
  for (const t of ['pointerup', 'pointercancel']) quay.addEventListener(t, () => { keo = null; });
  quay.addEventListener('keydown', (e) => { const d = { ArrowRight: 0.35, ArrowUp: 0.35, ArrowLeft: -0.35, ArrowDown: -0.35 }[e.key]; if (d) { e.preventDefault(); tuQuay = false; moTieng(); quay.classList.add('da'); xoay(d, true); } });
  let truoc = 0;
  function khung(t) {
    const dt = Math.min(50, t - truoc) / 16.7; truoc = t;
    if (thay && !document.hidden) { if (tuQuay) xoay(0.011 * dt, false); else if (keo === null && Math.abs(vt) > 0.002) { vt *= 0.965 ** dt; xoay(vt * dt, true); } }
    requestAnimationFrame(khung);
  }
  new IntersectionObserver((e) => { thay = e[0].isIntersecting; }).observe(hop);

  /* ---------- Cuộn: thanh mua, ảnh máy nhạc, chai cuối trang ---------- */
  function cuon() {
    const H = innerHeight, m = mua.getBoundingClientRect(), a = anh.parentNode.getBoundingClientRect();
    dinh.classList.toggle('on', hop.getBoundingClientRect().bottom < H * 0.35 && m.top > H * 0.55);
    if (m.top < H && m.bottom > 0) veChai(chai2, tinh ? 0 : kep((m.top - H * 0.1) / H, 0, 1) * 3.4);
    if (!tinh && a.top < H && a.bottom > 0) anh.style.transform = `translateY(${-kep((H - a.top) / (H + a.height), 0, 1) * 22}%)`;
  }
  let cho = false; addEventListener('scroll', () => { if (!cho) { cho = true; requestAnimationFrame(() => { cho = false; cuon(); }); } }, { passive: true });

  /* ---------- Nhận xét, số đã bán, giá, nút mua ---------- */
  const the = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; e.textContent = x; return e; };
  for (const n of HX.nhanXet) {
    const li = document.createElement('li'), s = the('p', 's', '★'.repeat(n.sao)); s.setAttribute('aria-label', n.sao + ' sao');
    li.append(s, the('q', '', n.loi), the('em', '', n.goc), the('p', '', `${n.ten}, ${n.noi}. Đã mua hàng, ${n.ngay}`)); $('#nx').append(li);
  }
  if (HX.daBan > 0) { $('#dong-ban').hidden = false; $('#dong-ban dd').textContent = so(HX.daBan) + ' chai tại Polome'; }
  $$('.chon button').forEach((b) => b.addEventListener('click', () => { $$('.chon button').forEach((x) => x.setAttribute('aria-pressed', x === b)); tinhGia(+b.dataset.n); }));
  function tinhGia(n) {
    const hang = HX.gia * n, phi = hang >= HX.freeshipTu ? 0 : HX.phiGiao;
    $('#gia').textContent = so(hang) + 'đ'; $('#tong').textContent = phi ? `Phí giao ${so(phi)}đ, tổng ${so(hang + phi)}đ` : `Miễn phí giao, tổng ${so(hang)}đ`;
  }
  tinhGia(1);
  $('#di-mua').href = HX.linkMua;
  $$('[data-mua]').forEach((b) => b.addEventListener('click', () => mua.scrollIntoView({ behavior: tinh ? 'auto' : 'smooth' })));

  /* ---------- Người đã mua: thỉnh thoảng hiện, chỉ dùng dữ liệu thật ---------- */
  const moi = $('#moi'); let tat = false; try { tat = sessionStorage.getItem('hx-moi') === '0'; } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ }
  const tre = (ms) => new Promise((r) => setTimeout(r, ms));
  function danhSach() {
    const nay = Date.now();
    const don = HX.donThat.map((d) => ({ ...d, gio: (nay - new Date(d.luc)) / 36e5 })).filter((d) => d.gio >= 0 && d.gio < 72)
      .map((d) => [`${d.ten}, ${d.noi}`, `Đã mua ${d.soChai} chai`, d.gio < 1 ? 'Trong giờ vừa qua' : d.gio < 24 ? `${Math.floor(d.gio)} giờ trước` : `${Math.floor(d.gio / 24)} ngày trước`]);
    return don.concat(HX.nhanXet.map((n) => [`${n.ten}, ${n.noi}`, `“${n.loi}”`, `Đã mua trên Amazon, ${n.ngay}`])).map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }
  /* chỉ hiện khi đã rời hộp nhạc, không che phần đánh giá và phần mua */
  const trong = (e) => { const r = e.getBoundingClientRect(), H = innerHeight; return r.top < H * 0.7 && r.bottom > H * 0.3; };
  const duoc = () => !document.hidden && ![hop, $('#danh-gia'), mua].some(trong);
  async function chay() {
    await tre(3000);
    while (!tat) {
      for (const x of danhSach()) {
        while (!duoc()) { if (tat) return; await tre(700); }
        $('.moi__ai').textContent = x[0]; $('.moi__loi').textContent = x[1]; $('.moi__ng').textContent = x[2];
        moi.hidden = false; moi.getBoundingClientRect(); moi.classList.add('on');
        for (let t = 0; t < 6000 && !tat && duoc(); t += 300) await tre(300);
        moi.classList.remove('on'); await tre(450); moi.hidden = true; if (tat) return;
        await tre(11000 + Math.random() * 10000);
      }
    }
  }
  $('button', moi).addEventListener('click', () => { tat = true; try { sessionStorage.setItem('hx-moi', '0'); } catch (e) { /* bỏ qua */ } });

  lop.forEach((i) => i.addEventListener('load', () => { if (san()) dat(); })); addEventListener('resize', dat); dat(); requestAnimationFrame(khung); chay();
})();
