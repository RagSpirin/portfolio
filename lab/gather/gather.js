import * as THREE from 'three';
const root = document.documentElement, cv = document.getElementById('bg'), cn = document.getElementById('cn'), ct = document.getElementById('ct');
const fin = document.getElementById('fin'), fv = document.getElementById('fv'), stage = document.getElementById('stage');
const nav = [...document.querySelectorAll('.top .nv a')], secs = nav.map(a => document.querySelector(a.getAttribute('href')));
const cl = x => Math.min(1, Math.max(0, x)), ease = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 3), lerp = (a, b, t) => a + (b - a) * t;
const rnd = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// ── 재료 목록: 페이지의 항목 그대로 ──
const items = [], txt = el => (el ? el.textContent.trim() : '');
const art = sel => document.querySelectorAll(sel).forEach(el => { const box = el.querySelector('.shot') || el, im = el.querySelector('img'); items.push({el, box, name: txt(el.querySelector('h3')), sub: txt(el.querySelector('.ck')), src: im ? im.getAttribute('src') : '', at: () => { const r = el.getBoundingClientRect(); return r.top + Math.min(r.height * .45, 220); }}); });
art('#projects .ft, #projects .cd'); art('#skills .sk'); art('#career .cr');
document.querySelectorAll('#play .shelf, #media .shelf').forEach(sh => { const bs = [...sh.querySelectorAll('.cv button')]; bs.forEach((b, j) => items.push({el: b, box: b, name: b.getAttribute('aria-label'), src: b.querySelector('img').getAttribute('src'), at: () => sh.getBoundingClientRect().top + 60 + j * 14})); });
const N = items.length; ct.textContent = N;
items.forEach(it => { it.el.classList.add('it'); it.el.querySelectorAll('img').forEach(im => im.removeAttribute('loading')); });

// ── 뒤 공간 ──
let R = null; try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: false}); } catch (e) { root.classList.add('nogl'); }
const scene = new THREE.Scene(), CZ = 10, FOV = 40, cam = new THREE.PerspectiveCamera(FOV, 1, .1, 200); cam.position.z = CZ;
scene.background = new THREE.Color(0x050507); scene.fog = new THREE.Fog(0x050507, 14, 46);
let W = 1, H = 1, U = 1, wide = true;
function size() { W = innerWidth; H = innerHeight; wide = W > 1100; if (R) { R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(W, H, false); } cam.aspect = W / H; cam.updateProjectionMatrix(); U = 2 * CZ * Math.tan(FOV / 2 * Math.PI / 180) / H; }
// 가운데의 빛: 재료가 모일수록 밝아진다
const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,170,110,1)'); gr.addColorStop(.25, 'rgba(240,86,43,.5)'); gr.addColorStop(1, 'rgba(240,86,43,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: 0})); s.position.set(0, 0, -26); scene.add(s); return s; })();
const loader = new THREE.TextureLoader();
function textCard(a, b) { const c = document.createElement('canvas'); c.width = 900; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#f0562b'; g.fillRect(0, 0, 900, 300); g.fillStyle = '#fff'; g.textBaseline = 'top'; g.font = '700 44px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif'; g.fillText(b, 48, 48); let fs = 104; g.font = `800 ${fs}px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif`; while (g.measureText(a).width > 804 && fs > 40) { fs -= 4; g.font = `800 ${fs}px "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif`; } g.fillText(a, 44, 140); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// 끝의 한 장: 11 x 3 조각
const COLS = 11, ROWS = 3;
const vt = new THREE.VideoTexture(fv); vt.colorSpace = THREE.SRGBColorSpace; const poster = loader.load(fv.getAttribute('poster'), t => { t.colorSpace = THREE.SRGBColorSpace; });
const backM = new THREE.MeshBasicMaterial({map: poster, fog: false}); fv.addEventListener('playing', () => { backM.map = vt; backM.needsUpdate = true; });

const cards = []; let K = 0, target = 0, stepT = 0, goT = 0, going = false;
function spawn(i, now) {
  const it = items[i], r = it.box.getBoundingClientRect(), asp = it.src ? r.width / r.height : 3, w0 = Math.max(40, r.width) * U, h0 = it.src ? Math.max(30, r.height) * U : w0 / 3;
  const m = new THREE.MeshBasicMaterial({color: 0xffffff}); if (it.src) loader.load(it.src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const ia = t.image.width / t.image.height; if (ia > asp) { t.repeat.x = asp / ia; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = ia / asp; t.offset.y = (1 - t.repeat.y) * (asp > 1 ? .5 : .7); } m.map = t; m.needsUpdate = true; }); else m.map = textCard(it.name, it.sub);
  const g = new THREE.Group(), f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); g.add(f);
  const c = i % COLS, rw = Math.floor(i / COLS), bg = new THREE.PlaneGeometry(1, 1), uv = bg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (c + uv.getX(k)) / COLS, (ROWS - 1 - rw + uv.getY(k)) / ROWS);
  const b = new THREE.Mesh(bg, backM); b.rotation.y = Math.PI; b.position.z = -.004; g.add(b);
  const hT = !it.src ? 1.25 : asp > 1.2 ? 1.9 : 2.8, wT = hT * asp;
  const o = {g, f, b, i, c, rw, t0: now, from: new THREE.Vector3((r.left + r.width / 2 - W / 2) * U, -(r.top + r.height / 2 - H / 2) * U, 0), w0, h0, wT, hT,
    fx: rnd(i, 1), fy: (((i * .381966) % 1) * 2 - 1) * .9, txt: !it.src, z: -4 - rnd(i, 3) * 20, tilt: new THREE.Vector3((rnd(i, 4) - .5) * .5, (rnd(i, 5) - .5) * .9, (rnd(i, 6) - .5) * .3), sp: .6 + rnd(i, 7) * .8, side: i % 2 ? 1 : -1};
  g.position.copy(o.from); g.scale.set(w0, h0, 1); scene.add(g); cards.push(o);
  it.el.classList.remove('lift'); void it.el.offsetWidth; it.el.classList.add('lift');
}
const P = new THREE.Vector3(), HM = new THREE.Vector3();
// 카드가 머무는 자리: 넓은 화면은 본문 양옆, 좁은 화면은 본문 뒤 전체
function orbit(o, t, sy) { const k = (CZ - o.z) / CZ, hw = W / 2 * U * k, hh = H / 2 * U * k, inner = wide ? Math.min(.9, (430 + o.wT / k / U * .5) / (W / 2)) : 0;
  const fx = wide ? o.side * (inner + o.fx * Math.max(.06, 1.02 - inner)) : (o.fx * 2 - 1) * .9, fy = o.fy + Math.sin(t * .11 * o.sp + o.i * 1.7) * .09 + Math.sin(sy * .0007 + o.i) * .07;
  P.set(fx * hw + Math.sin(t * .2 + o.i) * .15, fy * hh, o.z); return P; }
function loop(ms) { requestAnimationFrame(loop); const t = ms / 1000, sy = scrollY;
  if (K < target && ms - stepT > 110) { stepT = ms; spawn(K, t); K++; cn.textContent = K; }
  if (!R || document.hidden) return;
  // 끝 장면의 자리: 화면판(DOM)의 위치를 그대로 따라간다
  const sr = stage.getBoundingClientRect(), wW = sr.width * U, wH = sr.height * U, wx = (sr.left + sr.width / 2 - W / 2) * U, wy = -(sr.top + sr.height / 2 - H / 2) * U, tw = wW / COLS, th = wH / ROWS;
  if (!going && K === N && sr.top < H * .55) { going = true; goT = t; }
  const e = going ? t - goT : 0, DIM = wide ? .62 : .17;
  for (const o of cards) {
    const a = out(cl((t - o.t0) / 1.6)), f = going ? ease(cl((e - .2 - o.i * .05) / 1.3)) : 0, fl = going ? ease(cl((e - 2.6 - (o.c + o.rw * 1.6) * .07) / .8)) : 0;
    orbit(o, t, sy); const arc = Math.sin(a * Math.PI);
    o.g.position.set(lerp(o.from.x, P.x, a) + o.side * arc * 1.6, lerp(o.from.y, P.y, a) + arc * .6, lerp(0, P.z, a) + arc * 2.2);
    let sw = lerp(o.w0, o.wT, a), sh = lerp(o.h0, o.hT, a), rx = o.tilt.x * a, ry = o.tilt.y * a + o.side * arc * 1.1, rz = o.tilt.z * a, br = lerp(1, DIM * (o.txt ? .55 : 1), cl((a - .35) / .65));
    if (f > 0) { HM.set(wx - wW / 2 + tw * (o.c + .5), wy + wH / 2 - th * (o.rw + .5), 0); o.g.position.lerp(HM, f); o.g.position.z += Math.sin(f * Math.PI) * 3 + Math.sin(fl * Math.PI) * 1.4; sw = lerp(sw, tw * .94, f); sh = lerp(sh, th * .96, f); rx *= 1 - f; ry = ry * (1 - f) + Math.PI * fl; rz *= 1 - f; br = lerp(br, 1, f); }
    o.g.scale.set(1, 1, 1); o.f.scale.set(sw, sh, 1); o.b.scale.set(tw, th, 1); o.g.rotation.set(rx, ry, rz); o.f.material.color.setScalar(br);
  }
  const k = K / N; glow.material.opacity = going ? .4 * (1 - cl((e - 2) / 1.5)) + .08 : .05 + k * .2; glow.scale.setScalar(10 + k * 26); glow.position.y = going ? lerp(0, wy, cl(e / 1.5)) : 0;
  if (going && e > 2.6 && fv.paused) fv.play().catch(() => {}); if (going && e > 4.6) fin.classList.add('done');
  R.render(scene, cam); }
function frame() { const line = innerHeight * .62; let k = target; while (k < N && items[k].at() < line) k++; target = k;
  let a = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
  if (!R && fin.getBoundingClientRect().top < innerHeight * .5) { fv.play().catch(() => {}); fin.classList.add('done'); } }
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); size(); frame(); requestAnimationFrame(loop);
