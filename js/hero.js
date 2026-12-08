/* Bàn xoay 3D bốn chai. Vuốt ngang: bàn xoay theo tay. Để yên: tự quay sang chai kế. */
import * as T from './three-gon.js';

const D = window.HX4, $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), tron = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, N = D.chai.length;
const it = matchMedia('(prefers-reduced-motion: reduce)').matches, san = $('#san'), cv = $('#san-3d'), chuNen = $$('.chu-nen span'), nen = $$('.nen > div');
const gt = (x) => ((x % N) + N) % N, xa = (i, p) => { const d = gt(i - p); return d > N / 2 ? d - N : d; };

/* ---------- Trạng thái: p là chai đang ở trước, số lẻ khi đang xoay ---------- */
let p = 0, dich = 0, v = 0, keo = null, dang = -1, W = 1, H = 1, thay = true, ngung = it, tamNghi = 0, dongHo = 0, chuot = 0, chuotM = 0;
const CHO = 4600, nutNgung = $('#ngung');
const bao = (i) => { if (i === dang) return; dang = i; document.body.dataset.chai = D.chai[i].ma; dispatchEvent(new CustomEvent('chai', { detail: i })); };
const toi = (i, tuTay) => { let d = gt(i - Math.round(dich)); if (d > N / 2) d -= N; dich = Math.round(dich) + d; if (tuTay) nghi(9000); dongHo = 0; if (it) { p = dich; v = 0; } };
const nghi = (ms) => { tamNghi = performance.now() + ms; dongHo = 0; };
window.HX4.toi = (i) => toi(i, true);
const datNgung = (x) => { ngung = x; nutNgung.setAttribute('aria-pressed', x); nutNgung.setAttribute('aria-label', x ? 'Cho các chai tự quay' : 'Dừng tự quay'); dongHo = 0; tamNghi = 0; };
nutNgung.addEventListener('click', () => datNgung(!ngung)); datNgung(ngung);

san.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('a, button') || keo) return; keo = { id: e.pointerId, x: e.clientX, y: e.clientY, p, g: false, vt: [] }; });
san.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') chuot = (e.clientX / innerWidth - .5) * 2; if (!keo || e.pointerId !== keo.id) return; const dx = e.clientX - keo.x;
  if (!keo.g) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - keo.y)) return; keo.g = true; keo.x = e.clientX; keo.p = p; v = 0; san.setPointerCapture(e.pointerId); san.classList.add('keo'); $('#goi-vuot').hidden = true; return; }
  keo.vt.push([performance.now(), e.clientX]); if (keo.vt.length > 5) keo.vt.shift(); p = keo.p - dx / Math.min(420, W * .82);
});
const tha = (e) => {
  if (!keo || e.pointerId !== keo.id) return; const k = keo; keo = null; san.classList.remove('keo'); if (!k.g) return; const a = k.vt[0], b = k.vt[k.vt.length - 1], vx = a && b && b[0] > a[0] && performance.now() - b[0] < 90 ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
  v = -vx * 1000 / Math.min(420, W * .82); dich = kep(Math.round(p + v * .2), Math.round(k.p) - 2, Math.round(k.p) + 2); nghi(9000); if (it) { p = dich; v = 0; }
};
san.addEventListener('pointerup', tha); san.addEventListener('pointercancel', tha);
san.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k && !e.target.closest('[role=radiogroup]')) toi(gt(Math.round(dich) + k), true); });

/* ---------- Cảnh 3D ---------- */
let ve3 = null;
function dungCanh() {
  const R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); R.setClearColor(0, 0); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NoToneMapping;
  const C = new T.Scene(), cam = new T.PerspectiveCamera(33, 1, .1, 60), mau = D.chai.map((c) => ({ n: new T.Color(c.nen), d: new T.Color(c.dam), s: new T.Color(c.san) })), tam = new T.Color();

  /* ánh sáng phòng chụp: hộp sáng lớn bên trái, dải sáng bên phải, trần sáng */
  const ph = new T.Scene(), hop = (w, h, x, y, z, k, mm = 0xffffff) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(mm).multiplyScalar(k), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); ph.add(o); };
  ph.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: 0x4f484d, side: T.BackSide }))); hop(7, 11, -9, 4, 5, 7); hop(1.6, 12, 9, 2, 3, 9); hop(12, 12, 0, 12, 0, 2.6); hop(20, 5, 0, -9, 4, .9);
  const pm = new T.PMREMGenerator(R); C.environment = pm.fromScene(ph, .035).texture; pm.dispose();
  const nangC = new T.DirectionalLight(0xfff4ea, .95); nangC.position.set(-6, 6, 4.5); C.add(nangC, new T.HemisphereLight(0xffffff, 0xd9c6d2, .42));

  const quan = new T.LoadingManager(), nap = new T.TextureLoader(quan), napSau = new T.TextureLoader(), anh = (u, sau) => { const t = (sau ? napSau : nap).load(u, () => { R.initTexture(t); t.userData.luc = performance.now(); }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

  /* Khối chai: dáng đo từ ảnh thật, mặt trước dán ảnh thật, mặt sau là thân trơn (nửa phải của ảnh) */
  function khoiChai(c) {
    const g = c.dang, hang = g.r.length, M = 48, P = [], U = [], I = [], tl = g.cao;
    for (let s = 0; s < 2; s++) for (let y = 0; y < hang; y++) for (let k = 0; k <= M / 2; k++) {
      const a = (s ? Math.PI : 0) + Math.PI * k / (M / 2), r = g.r[y], x = Math.cos(a), z = Math.sin(a), t = g.y0 + (1 - g.y0) * kep((y - 1) / (hang - 3));
      P.push(x * r, (1 - t) * tl, z * r * g.day[y]); const u = g.cx[y] + x * g.w[y] * .5 * .972; U.push(s ? .5 + u * .5 : u * .5, 1 - t);
    }
    const b = M / 2 + 1; for (let s = 0; s < 2; s++) for (let y = 0; y < hang - 1; y++) for (let k = 0; k < M / 2; k++) { const i = (s * hang + y) * b + k; I.push(i, i + 1, i + b, i + 1, i + b + 1, i + b); }
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); ge.setIndex(I); ge.computeVertexNormals();
    /* nối pháp tuyến hai bên mép để không thấy đường ghép */
    const n = ge.attributes.normal; for (let y = 0; y < hang; y++) for (const [i, j] of [[y * b, (hang + y) * b + M / 2], [y * b + M / 2, (hang + y) * b]]) { const x = n.getX(i) + n.getX(j), yy = n.getY(i) + n.getY(j), l = Math.hypot(x, yy) || 1; n.setXYZ(i, x / l, yy / l, 0); n.setXYZ(j, x / l, yy / l, 0); }
    return ge;
  }
  const bongT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.45, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();

  /* bóng soi chỉ hiện trên mặt bàn */
  R.localClippingEnabled = true; const cat = new T.Plane(new T.Vector3(0, 1, 0), .62), ban = new T.Group(); C.add(ban); const K = D.chai.map((c, i) => {
    const t = anh(`img/da-${c.ma}.webp`, i > 0), vl = new T.MeshPhysicalMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .3, color: 0xffffff, roughness: .38, clearcoat: .8, clearcoatRoughness: .14, envMapIntensity: .5 }), o = new T.Group(), xoay = new T.Group(), ge = khoiChai(c); xoay.add(new T.Mesh(ge, vl));
    if (c.dang.voi) { const s = new T.Shape(c.dang.voi.map(([x, y]) => new T.Vector2(x, y))), gv = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .045, bevelSize: .012, bevelSegments: 4, curveSegments: 6 }); gv.translate(0, 0, -.06); xoay.add(new T.Mesh(gv, new T.MeshPhysicalMaterial({ color: 0xf6f3f5, roughness: .32, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: .55, emissive: 0xffffff, emissiveIntensity: .12 }))); }
    const guong = xoay.clone(); guong.scale.y = -1; guong.traverse((m) => { if (m.isMesh) { m.material = new T.MeshBasicMaterial({ map: m.material.map, color: m.material.map ? 0xe4dde1 : 0xe9e4e7, side: T.BackSide, clippingPlanes: [cat] }); m.renderOrder = -2; } });
    const bong = new T.Mesh(new T.PlaneGeometry(2.3, 1.7), new T.MeshBasicMaterial({ map: bongT, transparent: true, opacity: .5, depthWrite: false, color: new T.Color(c.dam).multiplyScalar(.5) })); bong.rotation.x = -Math.PI / 2; bong.position.set(.16, .012, .04); bong.renderOrder = 1;
    o.add(xoay, guong, bong); ban.add(o); return { o, xoay, guong, c, t };
  });

  /* bàn xoay hai tầng, mặt hơi trong để soi bóng chai */
  const vong = (r, h, b) => { const q = []; q.push(new T.Vector2(0, 0), new T.Vector2(r - b, 0)); for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 * i / 8; q.push(new T.Vector2(r - b + Math.sin(a) * b, -b + Math.cos(a) * b)); } q.push(new T.Vector2(r, -h)); return new T.LatheGeometry(q.reverse(), 96); };
  const matBan = new T.MeshPhysicalMaterial({ roughness: .26, clearcoat: .8, clearcoatRoughness: .12, envMapIntensity: .5, transparent: true, opacity: .84 }), matDe = new T.MeshPhysicalMaterial({ roughness: .4, clearcoat: .5, envMapIntensity: .5 });
  const mat = new T.Mesh(vong(1, .2, .05), matBan), de = new T.Mesh(vong(1, .3, .05), matDe); de.position.y = -.2; mat.renderOrder = -1; C.add(mat, de);
  const vien = new T.Mesh(new T.TorusGeometry(1, .006, 8, 128), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .15, metalness: .1, envMapIntensity: 1.2 })); vien.rotation.x = Math.PI / 2; vien.position.y = .004; C.add(vien);
  const bongDe = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: bongT, transparent: true, opacity: .42, depthWrite: false })); bongDe.rotation.x = -Math.PI / 2; bongDe.position.y = -.5; bongDe.renderOrder = -4; C.add(bongDe);

  /* hoa quả: mỗi thế giới một bộ. vào: bay từ hai bên vào khi chai tới trước; ra: bay đi */
  const bay = [];
  D.chai.forEach((c, i) => { const ts = [0, 1, 2, 3].map((k) => anh(`img/${c.hoa}-${k + 1}.webp`, true)); D.choHoa.forEach((h, k) => { const t = ts[h.a], s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, rotation: h.q })); s.renderOrder = h.z > 2.2 ? 5 : 0; C.add(s); bay.push({ s, i, h, t, k }); }); });
  /* giọt gel và bong bóng */
  const giotVl = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { mau: { value: new T.Color() } },
    vertexShader: 'varying vec3 n; varying vec3 e; void main(){ n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.); e = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'uniform vec3 mau; varying vec3 n; varying vec3 e; void main(){ vec3 m = normalize(n); float k = 1. - max(dot(m, e), 0.), f = pow(k, 2.6); float a = pow(max(dot(m, normalize(vec3(-.55, .62, .56))), 0.), 60.), b = pow(max(dot(m, normalize(vec3(.5, -.62, .6))), 0.), 9.) * .5; vec3 c = mix(mau * .82, vec3(1.), clamp(f * .9 + a + b, 0., 1.)); gl_FragColor = vec4(c, clamp(.1 + f * .72 + a + b * .55, 0., .96)); #include <colorspace_fragment>\n }'.replace('#include', '\n#include') }), giotG = new T.SphereGeometry(1, 28, 20), giot = D.choGiot.map((g) => { const m = new T.Mesh(giotG, giotVl); m.renderOrder = 4; C.add(m); return { m, g }; });

  let RK = 2, RX = 2, rongNhin = 2;
  function co() {
    W = san.clientWidth; H = san.clientHeight; R.setSize(W, H, false); const rong = W > 900, a = W / H; cam.aspect = a;
    /* khung nhìn: chân chai nằm ngay trên bảng thông tin */
    const bang = rong ? 0 : $('#bang').offsetHeight + 12, hd = H - bang, caoChai = rong ? hd * .64 : hd * .63, chan = rong ? H * .83 : H - bang - hd * .105, zT = 2.1, z0 = 2.92 * H / (caoChai * 2 * Math.tan(cam.fov * Math.PI / 360)) + zT; cam.userData = { z: z0, zT };
    rongNhin = (z0 - 0) * Math.tan(cam.fov * Math.PI / 360) * a; RX = kep(rongNhin * (rong ? .5 : .98), 1.5, 3.2); RK = Math.max(2.35, RX * .9); cam.userData.zT = RK;
    cam.userData.z = 2.92 * H / (caoChai * 2 * Math.tan(cam.fov * Math.PI / 360)) + RK; cam.userData.lechX = rong ? 170 : 0; cam.userData.chan = chan; cam.updateProjectionMatrix();
    const rb = RK + .82; mat.scale.set(rb, 1, rb); de.scale.set(rb + .32, 1, rb + .32); vien.scale.set(rb - .12, rb - .12, 1); bongDe.scale.set(rb * 3.1, rb * 2.6, 1);
  }
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  /* Chọn độ nét một lần, trước khi hiện. Không dựa vào số hình mỗi giây: iPhone tiết kiệm pin luôn chạy 30 hình/giây dù máy khoẻ */
  const thu = () => { const gl = R.getContext(), m = new Uint8Array(4), do1 = () => { const a = performance.now(); ve3(a, 0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, m); return performance.now() - a; }; do1(); if (Math.min(do1(), do1()) > 26 && R.getPixelRatio() > 1.4) { R.setPixelRatio(1.4); co(); } };
  const VT = new T.Vector3();
  ve3 = (t, dt) => {
    const lac = it ? 0 : Math.sin(t / 2600) * .26, u = cam.userData; chuotM = tron(chuotM, chuot, .06); cam.position.set(lac + chuotM * .9, 1.95, u.z); cam.lookAt(0, 1.2, 0); cam.updateMatrixWorld();
    /* dời khung để chân chai trước nằm đúng chỗ */
    VT.set(0, 0, RK).project(cam); const y = (1 - VT.y) / 2 * H; cam.setViewOffset(W, H, u.lechX, y + (cam.view && cam.view.enabled ? cam.view.offsetY : 0) - u.chan, W, H);
    const a = Math.floor(p), r = p - a, A = mau[gt(a)], B = mau[gt(a + 1)], e = r * r * (3 - 2 * r); matBan.color.copy(A.s).lerp(B.s, e); matDe.color.copy(A.s).lerp(B.s, e).multiplyScalar(.9); bongDe.material.color.copy(tam.copy(A.d).lerp(B.d, e)).multiplyScalar(.55); giotVl.uniforms.mau.value.copy(A.n).lerp(B.n, e); C.fog.color.copy(A.n).lerp(B.n, e); C.fog.near = u.z - RK * .75; C.fog.far = u.z + RK * 1.55; vien.rotation.z = -p * TAU / N;
    K.forEach((k, i) => { const d = xa(i, p), g = d * TAU / N; k.o.position.set(Math.sin(g) * RX, 0, Math.cos(g) * RK); const q = Math.sin(g) * .98 + (it ? 0 : Math.sin(t / 1900 + i) * .09) + (Math.abs(d) < .6 ? -v * .05 : 0); k.xoay.rotation.y = q; k.guong.rotation.y = q; const l = k.t.userData.luc, m = l ? kep((t - l) / 450) : 0; k.o.visible = !!l; k.o.scale.setScalar(i ? .86 + .14 * m * (2 - m) : 1); });
    bay.forEach(({ s, i, h, t: tx, k }) => { const d = xa(i, p), w = kep(1 - Math.abs(d) * 1.35), im = tx.image; s.visible = w > .001 && !!im; if (!s.visible) return; const m = w * w * (3 - 2 * w), ben = Math.sign(h.x) || 1, bien = rongNhin * (u.z - h.z) / u.z, nhip = it ? 0 : Math.sin(t / (1500 + k * 210) + k * 2); s.position.set(h.x * bien + ben * (1 - m) * 2.6 - d * 1.2, h.y + (1 - m) * (k % 2 ? 1.1 : -.7) + nhip * .06, h.z); const c = h.c * (.55 + .45 * m); s.scale.set(c * im.width / im.height, c, 1); s.material.opacity = kep(m * 1.6) * kep((t - tx.userData.luc) / 450); s.material.rotation = h.q + d * 1.7 * ben + nhip * .05; });
    giot.forEach(({ m, g }, k) => { const n = it ? 0 : t / 1000; m.position.set(g.x * rongNhin * (u.z - g.z) / u.z - Math.sin(p * TAU / N + k) * .25, g.y + Math.sin(n / (1.6 + k * .13) + k) * .11, g.z); const s = g.c * (1 + Math.sin(n * 1.3 + k * 1.7) * .04); m.scale.set(s, s * (1 + .05 * Math.sin(n * 2 + k)), s); });
    R.render(C, cam);
  };
  C.fog = new T.Fog(0xffffff, 8, 20); co(); new ResizeObserver(() => { const w = san.clientWidth, h = san.clientHeight; if (w !== W || h !== H) co(); }).observe(san);
  let con = 0; quan.onError = (u) => { if (u.includes('/da-')) { con = 1; ve3 = null; napChai(); } }; quan.onLoad = () => { if (con++ || !ve3) return; thu(); ve3(performance.now(), 0); requestAnimationFrame(() => { document.documentElement.classList.add('co-3d'); napNen(); }); };
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ve3 = null; napChai(); document.documentElement.classList.remove('co-3d'); });
}

/* ---------- Khung hình chung ---------- */
const ghi = (e, k, x) => { const c = e._s || (e._s = {}); if (c[k] !== x) { c[k] = x; e.style[k] = x; } };
let truoc = 0; const du = $$('.du-phong img'), thanh = $$('.nhu i');
function khung(t) {
  requestAnimationFrame(khung); if (!thay || document.hidden) { truoc = 0; return; } const dt = truoc ? Math.min(60, t - truoc) : 0; truoc = t;
  if (!keo) { for (let i = 0; i < 6; i++) { v += (-(p - dich) * 46 - v * 12.5) * dt / 6000; p += v * dt / 6000; } if (Math.abs(p - dich) + Math.abs(v) < .0004) { p = dich; v = 0; } }
  if (!ngung && !keo && t > tamNghi && p === dich) { dongHo += dt; if (dongHo > CHO) { dongHo = 0; dich = Math.round(dich) + 1; } }
  const g = gt(Math.round(p)); bao(g); thanh.forEach((e, i) => ghi(e, 'transform', `scaleX(${i === g ? (ngung || t < tamNghi ? 1 : kep(dongHo / CHO, .02).toFixed(2)) : 0})`));
  nen.forEach((e, i) => { const d = xa(i, p), o = i === g ? 1 : Math.max(sanNen ? .004 : 0, kep(1 - Math.abs(d))); ghi(e, 'opacity', o); ghi(e, 'visibility', o ? 'visible' : 'hidden'); ghi(e, 'transform', `translate3d(${(kep(d, -1, 1) * -9).toFixed(2)}%,0,0) scale(${(1.12 + Math.min(1, Math.abs(d)) * .12).toFixed(3)})`); ghi(e, 'zIndex', i === g ? 1 : 2); });
  chuNen.forEach((e, i) => { const d = xa(i, p); ghi(e, 'visibility', Math.abs(d) < .99 ? 'visible' : 'hidden'); ghi(e, 'transform', `translate3d(calc(-50% + ${(d * W * 1.12).toFixed(1)}px),0,0)`); });
  if (ve3) ve3(t, dt); else du.forEach((e, i) => { const d = xa(i, p); e.style.visibility = Math.abs(d) < 1.3 ? 'visible' : 'hidden'; e.style.transform = `translate3d(calc(-50% + ${d * W * .62}px),${Math.abs(d) * -34}px,0) scale(${1 - Math.min(1, Math.abs(d)) * .3})`; });
}
/* Ảnh chưa cần ngay thì tải sau: phông của ba chai kia khi bàn 3D đã hiện, ba ảnh chai phẳng khi máy không chạy được 3D */
const nap = (g) => $$('[data-src], [data-srcset]', g).forEach((e) => { if (e.dataset.srcset) { e.srcset = e.dataset.srcset; e.removeAttribute('data-srcset'); } if (e.dataset.src) { e.src = e.dataset.src; e.removeAttribute('data-src'); } });
let sanNen = false, daNen = false; const napNen = () => { if (daNen) return; daNen = true; nap($('.nen')); Promise.all($$('.nen img').map((i) => i.decode().catch(() => {}))).then(() => { sanNen = true; }); }, napChai = () => { nap($('.du-phong')); napNen(); };
setTimeout(() => { if (!document.documentElement.classList.contains('co-3d')) napChai(); }, 6000); san.addEventListener('pointerdown', () => { if (!document.documentElement.classList.contains('co-3d')) napChai(); }, { once: true });
W = san.clientWidth; H = san.clientHeight; new IntersectionObserver((L) => { thay = L[0].isIntersecting; }, { threshold: .05 }).observe(san);
requestAnimationFrame(khung); setTimeout(() => { $('#goi-vuot').hidden = true; }, 6500);
try { dungCanh(); } catch (e) { console.warn('Không dựng được 3D, dùng ảnh phẳng', e); ve3 = null; napChai(); }
