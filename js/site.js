(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], TAU = Math.PI * 2, HX = window.HX;
  const tinh = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kep = (v, a, b) => Math.min(b, Math.max(a, v));
  const so = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  /* ---------- Chai xoay: thân trơn + hình in uốn quanh trụ + vòi ---------- */
  const tai = (u) => { const i = new Image(); i.src = u; return i; };
  const than = tai('img/than.webp'), nhan = tai('img/nhan.webp'), voi = tai('img/voi.webp'), lop = [than, nhan, voi];
  const san = () => lop.every((i) => i.complete && i.naturalWidth);
  /* Mỗi lớp được thu nhỏ từng nấc về đúng cỡ đang vẽ rồi giữ lại, để chữ không vỡ. Giữ ở dạng ImageBitmap: vẽ từ canvas sang canvas nặng gấp đôi (đo 2026-12-07) */
  const kho = new Map();
  function vua(im, W, H) {
    const k = im.src + W; if (kho.has(k)) return kho.get(k);
    let c = im, w = im.naturalWidth, h = im.naturalHeight;
    do { w = Math.max(W, Math.round(w / 2)); h = Math.max(H, Math.round(h / 2)); const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); c = t; } while (w > W || h > H);
    kho.set(k, c); if (window.createImageBitmap) createImageBitmap(c).then((m) => { if (kho.get(k) === c) kho.set(k, m); }, () => {});
    return c;
  }
  /* guong = true: hình trong gương phía sau. Gương giữ nguyên trái phải, chỉ đảo trước sau, nên thấy mặt lưng chai và chữ bị ngược.
     Hình đó đúng bằng chai quay thêm nửa vòng rồi lật ngang. Nhãn được dán thành các dải hẹp uốn quanh thân */
  function veChai(cv, r, guong) {
    const W = cv.width, H = cv.height; if (!W || !H || !san()) return;
    const g = cv.getContext('2d'), hinh = vua(nhan, W, H), cx = W * 0.503, R = W * 0.397, y0 = Math.floor(H * 0.37), h = Math.ceil(H * 0.53), q0 = guong ? r - Math.PI : r;
    g.clearRect(0, 0, W, H); g.drawImage(vua(than, W, H), 0, 0);
    g.save(); if (guong) { g.translate(cx * 2, 0); g.scale(-1, 1); }
    const b = Math.max(2, W / 100), goc = (x) => Math.asin(kep((x - cx) / R, -1, 1)) - q0, lech = Math.round((goc(cx)) / TAU) * TAU;
    for (let x = cx - R * 0.995; x < cx + R * 0.99; x += b) {
      const t = goc(x) - lech, p = goc(x + b) - lech; let k = 0; if ((t + p) / 2 > Math.PI) k = -TAU; else if ((t + p) / 2 < -Math.PI) k = TAU;
      const q1 = t + k, q2 = p + k; if (q1 > 0.95 || q2 < -0.95) continue;   // hình in chỉ phủ khoảng 54 độ mỗi bên
      const x1 = cx + R * Math.sin(Math.max(q1, -1.3)), x2 = cx + R * Math.sin(Math.min(q2, 1.3)), m = kep((1 - Math.abs((x + b / 2 - cx) / R)) * 9, 0, 1);
      if (x2 - x1 < 0.05) continue; if (g.globalAlpha !== m) g.globalAlpha = m;
      g.drawImage(hinh, x1, y0, x2 - x1, h, x, y0, b + 0.3, h);
    }
    g.restore(); veVoi(g, W, H, r, guong);
    if (guong) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(74, 34, 38, .3)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }   // gương cũ: tối và đục hơn
  }
  /* Vòi gồm lõi (không đổi khi quay), mỏ và đuôi (ngắn dần về 0 khi chĩa thẳng vào người xem, rồi dài ra phía bên kia). Số đo theo ảnh gốc rộng 460 */
  function veVoi(g, W, H, r, guong) {
    const im = vua(voi, W, H), k = W / 460, c = Math.cos(r), n = Math.abs(c), h = 130 * k, mx = 227 * k;
    g.save(); g.translate(mx, 0); if (c < 0) g.scale(-1, 1);
    if (n > 0.01) { g.drawImage(im, 272 * k, 0, 148 * k, h, 45 * k, 0, 148 * k * n, h); g.drawImage(im, 155 * k, 0, 27 * k, h, -45 * k - 27 * k * n, 0, 27 * k * n, h); }
    g.drawImage(im, 181 * k, 0, 92 * k, h, -46 * k, 0, 92 * k, h);
    const truoc = (guong ? 1 : -1) * Math.sin(r);   // > 0: mỏ vòi đang hướng về phía người xem
    if (truoc > 0.08) {
      const x = (45 + 143 * n) * k, rx = (3 + 11 * truoc) * k * (n > 0.5 ? 0.7 : 1), y = 84 * k, x1 = n < 0.25 ? x * n * 4 : x;
      g.globalAlpha = kep(truoc * 2.5, 0, 1); g.fillStyle = '#EFE8E4'; g.beginPath(); g.ellipse(x1, y, rx, 13 * k, 0, 0, TAU); g.fill();
      g.fillStyle = '#B5A39F'; g.beginPath(); g.ellipse(x1, y + 3 * k, rx * 0.5, 5 * k, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    }
    g.restore();
  }

  /* ---------- Hộp nhạc ---------- */
  const hop = $('#hop'), tam = $('#tam'), chai = $('#chai'), bong = $('#bong'), chai2 = $('#chai2'), quay = $('#quay'), loi = $('#loi');
  const dinh = $('#dinh'), mua = $('#mua'), anh = $('.nhip__anh img');
  const LOI = ['Dung dịch vệ sinh cho bé gái 3–12 tuổi, sản xuất tại Pháp', 'Chai riêng của con, không dùng chung với mẹ', 'pH 4.5 và chiết xuất lá xô thơm, ghi trên nhãn', 'Có phiếu công bố mỹ phẩm tại Việt Nam'];
  /* chủ đề Hồ thiên nga, Tchaikovsky (1876), đã thuộc sở hữu chung */
  const NHAC = [78, 71, 73, 74, 76, 78, 74, 78, 74, 78, 71, 74, 71, 67, 74, 71, 71, 76, 74, 73, 71, 73, 74, 76, 78];
  let rot = 0, vt = 0, tong = 0, moc = 0, not = 0, keo = null, tuQuay = !tinh, ac = null, kl = 0, thay = true;
  let coCu = '';
  function dat() {
    const W = hop.clientWidth, H = hop.clientHeight, co = `${W}x${H}x${devicePixelRatio}x${san()}`; if (co === coCu) return; coCu = co; kho.clear();
    const u = W >= 860 ? H * 1.14 / 1935 : Math.max(W / 1080, H / 1935), w = 1080 * u, h = 1935 * u, d = Math.min(2, devicePixelRatio || 1);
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
  /* Safari trên iPhone, iPad chỉ cho phát tiếng khi âm thanh được tạo và bật ngay trong lúc chạm, nên không được tạo sẵn.
     Máy khác thì tạo sẵn lúc mở trang, vì bước này có thể làm đứng hình nửa giây nếu để tới lúc chạm */
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function taoTieng() { try { if (!ac || ac.state === 'closed') ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* máy không có âm thanh: bỏ qua */ } }
  function moTieng() {
    taoTieng(); if (!ac || ac.state === 'running') return;
    try { const q = ac.resume(); if (q) q.catch(() => {}); const n = ac.createBufferSource(); n.buffer = ac.createBuffer(1, 1, 22050); n.connect(ac.destination); n.start(0); } catch (e) { /* chưa được phép phát: lần chạm sau thử lại */ }
  }
  function ting(n) {
    if (!ac || ac.state !== 'running') return; const t = ac.currentTime, f = 440 * 2 ** ((n - 57) / 12);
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
  /* Chạm vào tay quay là chỉ quay, không cuộn trang. Đã thử cho vuốt dọc cuộn trang: đang quay mà trang bị nhảy, người dùng yêu cầu bỏ (2026-12-07) */
  quay.addEventListener('pointerdown', (e) => { quay.setPointerCapture(e.pointerId); keo = goc(e); tuQuay = false; vt = 0; moc = tong; moTieng(); quay.classList.add('da'); });
  quay.addEventListener('pointermove', (e) => { if (keo === null) return; const g = goc(e); let d = g - keo; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; keo = g; vt = kep(d, -0.3, 0.3); xoay(d, true); });
  for (const t of ['pointerup', 'pointercancel']) quay.addEventListener(t, () => { keo = null; });
  for (const t of ['touchstart', 'touchend', 'pointerup', 'click']) quay.addEventListener(t, moTieng, { passive: true });   // mỗi đời Safari nhận một sự kiện khác nhau là "người dùng đã chạm"
  quay.addEventListener('keydown', (e) => { const d = { ArrowRight: 0.35, ArrowUp: 0.35, ArrowLeft: -0.35, ArrowDown: -0.35 }[e.key]; if (d) { e.preventDefault(); tuQuay = false; moTieng(); quay.classList.add('da'); xoay(d, true); } });
  let truoc = 0;
  function khung(t) {
    const dt = Math.min(50, t - truoc) / 16.7; truoc = t;
    if (thay && !document.hidden) { if (tuQuay) xoay(0.011 * dt, false); else if (keo === null && Math.abs(vt) > 0.002) { vt *= 0.965 ** dt; xoay(vt * dt, true); } }
    requestAnimationFrame(khung);
  }
  new IntersectionObserver((e) => { thay = e[e.length - 1].intersectionRatio > 0.4; }, { threshold: [0, 0.4, 0.41, 1] }).observe(hop);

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

  lop.forEach((i) => i.addEventListener('load', () => { if (san()) dat(); })); addEventListener('resize', dat); dat(); chay();
  /* vẽ xong màn đầu mới tạo âm thanh, rồi mới cho chai tự quay: lúc máy bận thì chưa có gì đang chuyển động để thấy khựng */
  requestAnimationFrame(() => setTimeout(() => { if (!apple) taoTieng(); requestAnimationFrame(khung); }, 0));
  /* các ảnh bên dưới: tải và giải mã sẵn từng ảnh khi trang đã xong màn đầu, để lúc vuốt tới không phải chờ */
  addEventListener('load', () => setTimeout(async () => {
    for (const i of $$('img[loading=lazy]')) { i.loading = 'eager'; try { await i.decode(); } catch (e) { /* ảnh lỗi: bỏ qua */ } await new Promise((r) => setTimeout(r, 120)); }
  }, 600));
})();
