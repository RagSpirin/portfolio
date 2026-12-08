import * as THREE from 'three';
const root = document.documentElement, cv = document.getElementById('bg'), cn = document.getElementById('cn'), ct = document.getElementById('ct');
const fin = document.getElementById('fin'), fv = document.getElementById('fv'), reveal = document.getElementById('reveal'), stage = document.getElementById('stage');
const nav = [...document.querySelectorAll('.top .nv a')], secs = nav.map(a => document.querySelector(a.getAttribute('href')));
const cl = x => Math.min(1, Math.max(0, x)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t, back = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ── 재료 목록: 페이지의 항목 그대로, 읽는 순서대로 ──
const items = [], txt = el => (el ? el.textContent.trim() : '');
const art = sel => document.querySelectorAll(sel).forEach(el => { const box = el.querySelector('.shot') || el, im = el.querySelector('img'); items.push({el, box, name: txt(el.querySelector('h3')), sub: txt(el.querySelector('.ck')), src: im ? im.getAttribute('src') : '', at: () => { const r = el.getBoundingClientRect(); return r.top + Math.min(r.height * .45, 220); }}); });
art('#skills .sk'); art('#career .cr');
document.querySelectorAll('#play .shelf, #media .shelf').forEach(sh => { const bs = [...sh.querySelectorAll('.cv button')]; bs.forEach((b, j) => items.push({el: b, box: b, name: b.getAttribute('aria-label'), sub: '', src: b.querySelector('img').getAttribute('src'), at: () => sh.getBoundingClientRect().top + 60 + j * 16})); });
const N = items.length; ct.textContent = N; { const n = document.getElementById('rvn'); if (n) n.textContent = N; }
items.forEach(it => { it.el.classList.add('it'); it.el.querySelectorAll('img').forEach(im => im.removeAttribute('loading')); });

// ── 뒤의 한 장면: 커튼콜 외줄타기 무대. 처음에는 캐릭터 하나뿐이다 ──
let R = null; try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: false}); } catch (e) { root.classList.add('nogl', 'dk'); }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .1, 400);
const GREY = new THREE.Color(0xb9b8b2), BG0 = new THREE.Color(0xd9d8d2), BG1 = new THREE.Color(0x0b0a0e), BG2 = new THREE.Color(0x170a0f);
scene.background = BG0.clone(); scene.fog = new THREE.Fog(BG0.clone(), 34, 150);
const hemi = new THREE.HemisphereLight(0xffffff, 0x9a9890, 1.25), sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(6, 12, 8); scene.add(hemi, sun);
const tint = []; // [재질, 마지막 색, 빛나는 색, 금속]
function mat(base, final, o = {}) { const m = new THREE.MeshStandardMaterial({color: base, roughness: .9, metalness: 0, flatShading: !!o.flat}); tint.push([m, new THREE.Color(final), o.em ? new THREE.Color(o.em) : null, o.metal || 0, new THREE.Color(base)]); return m; }
const mRope = mat(0x8a8882, 0xe2b06e), mDeck = mat(0xa2a19b, 0x6e4630), mSteel = mat(0x85847f, 0xb83a28, {flat: true}), mSaw = mat(0x6d6c68, 0xdfe3e8, {metal: .85, flat: true}), mRing = mat(0x62615d, 0xff7a2a, {em: 0xff4a10}), mFar = mat(0xc3c2bc, 0xa01626);
const mPlayer = new THREE.MeshStandardMaterial({color: 0xf0562b, roughness: .55, emissive: 0xf0562b, emissiveIntensity: .12});
const add = (g, m, x, y, z, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const floor = add(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({color: 0xf6f5ee, roughness: 1}), 0, -14, -40); floor.rotation.x = -Math.PI / 2;
// 캐릭터와 발 밑의 한 칸
const PZ = 4.4, PX = 4.5, RX = -4.5, RZ = -24, player = add(new THREE.CapsuleGeometry(.42, 1.05, 6, 14), mPlayer, PX, 1.05, PZ);
add(new THREE.BoxGeometry(1.7, .24, 1.7), new THREE.MeshStandardMaterial({color: 0xa9a8a2, roughness: .9}), PX, -.02, PZ);
// 뼈대: 줄 다섯, 출발대와 도착대, 철골 탑과 보, 뒤의 막
// 줄: 꼬인 가닥이 보이게 사선 무늬와 요철을 입힌다
{ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.lineCap = 'butt';
  for (let k = -2; k < 4; k++) { const x = k * 32; g.strokeStyle = '#4a4640'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 64, 0); g.stroke(); g.strokeStyle = '#bdb6aa'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 9, 64); g.lineTo(x + 73, 0); g.stroke(); }
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(2, 26); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; mRope.map = tx; const bp = tx.clone(); bp.colorSpace = THREE.NoColorSpace; mRope.bumpMap = bp; mRope.bumpScale = 2.2; }
const ropes = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].map(x => { const r = add(new THREE.CylinderGeometry(.2, .2, 62, 14), mRope, x, 0, -27); r.rotation.x = Math.PI / 2; return r; });
const decks = [add(new THREE.BoxGeometry(21, .7, 5), mDeck, 0, -.4, 6), add(new THREE.BoxGeometry(21, .7, 5), mDeck, 0, -.4, -60)];
const G1 = new THREE.Group(); scene.add(G1);
function tower(x, z) { const g = new THREE.Group(), h = 22, w = 1.6, b = .16;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(b, h, b), mSteel, sx * w / 2, h / 2, sz * w / 2, g);
  for (let y = 2; y <= h; y += 2.5) { for (const s of [-1, 1]) { add(new THREE.BoxGeometry(w, b, b), mSteel, 0, y, s * w / 2, g); add(new THREE.BoxGeometry(b, b, w), mSteel, s * w / 2, y, 0, g);
    const d = add(new THREE.BoxGeometry(Math.hypot(w, 2.5), b * .8, b * .8), mSteel, 0, y - 1.25, s * w / 2, g); d.rotation.z = Math.atan2(2.5, w) * (Math.round(y / 2.5) % 2 ? 1 : -1); } }
  g.position.set(x, -14, z); G1.add(g); return g; }
const towers = [[-11.5, -8], [11.5, -8], [-11.5, -30], [11.5, -30], [-11.5, -52], [11.5, -52]].map(p => tower(...p));
const beams = [-8, -30, -52].map(z => add(new THREE.BoxGeometry(24.6, .5, .5), mSteel, 0, 7.6, z, G1));
const farG = new THREE.Group(); farG.position.set(0, 4, -72); scene.add(farG);
add(new THREE.BoxGeometry(84, 40, 1), mFar, 0, 0, 0, farG); { const pg = new THREE.CylinderGeometry(.85, .85, 40, 10); for (let i = 0; i < 50; i++) add(pg, mFar, -41.6 + i * 1.7, 0, .7, farG); }
// 장치: 줄 위 톱날 여섯과 불 고리
const G2 = new THREE.Group(); scene.add(G2);
const shp = new THREE.Shape(); { const n = 14; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1.02 : .78; shp[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } shp.closePath(); }
const sawG = new THREE.ExtrudeGeometry(shp, {depth: .09, bevelEnabled: false}); sawG.translate(0, 0, -.045);
const SAWP = [[-7.5, -8], [1.5, -12], [-1.5, -18], [7.5, -24], [4.5, -36], [-7.5, -38]];
const saws = SAWP.map(([x, z]) => { const s = add(sawG, mSaw, x, .3, z, G2); s.rotation.y = Math.PI / 2; s.userData.z = z; return s; });
const ring = add(new THREE.TorusGeometry(2.3, .24, 10, 40), mRing, RX, 2.4, RZ, G2);
// 설계선: 아직 없는 것을 선으로 먼저 그려 둔다. 실물이 들어오면 지워진다
const GS = new THREE.Group(); scene.add(GS);
const sk = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
function line(pts, q, from, to, gone, r = .06) { const n = Math.max(2, pts.length * 2), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', pts.length > 3 ? .5 : 0), n, r, 5, false), m = new THREE.MeshBasicMaterial({color: 0x15161a, transparent: true, fog: false}), l = new THREE.Mesh(g, m); GS.add(l); sk.push({l, n, q, from, to, gone}); }
const circ = (c, r, plane) => Array.from({length: 57}, (_, i) => { const a = i / 52 * Math.PI * 2 + .4; return plane === 'yz' ? V(c[0], c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r) : plane === 'xz' ? V(c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r) : V(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]); });
{ const way = [[PX, 2], [PX, -11], [7.5, -13], [7.5, -18.5], [PX, -20], [PX, -31]], pts = [];
  for (let i = 0; i < way.length - 1; i++) { const [x0, z0] = way[i], [x1, z1] = way[i + 1], hop = x0 !== x1; for (let k = 0; k < 14; k++) { const u = k / 14; pts.push(V(x0 + (x1 - x0) * u, .2 + (hop ? Math.sin(u * Math.PI) * 1.3 : 0), z0 + (z1 - z0) * u)); } }
  pts.push(V(PX, .2, -31)); line(pts, 2, 0, .85, 'walk', .1); line([V(PX - .9, .2, -29.2), V(PX, .2, -31), V(PX + .9, .2, -29.2)], 2, .85, 1, 'walk', .1); }
[-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].forEach((x, i) => line([V(x, .05, 3.5), V(x, .05, -57.5)], 0, i * .14, i * .14 + .3, 'rope', .09));
[[8.5, 3.5], [-57.5, -62.5]].forEach(([za, zb], j) => [[-10.5, za, 10.5, za], [10.5, za, 10.5, zb], [10.5, zb, -10.5, zb], [-10.5, zb, -10.5, za]].forEach(([a, b, c2, d2], i) => line([V(a, .05, b), V(c2, .05, d2)], 1, j * .5 + i * .12, j * .5 + i * .12 + .14, 'deck', j ? .16 : .1)));
SAWP.forEach(([x, z], i) => { const q = 3, f = i * .15; return [0, 0, 0].length && (line(circ([x, .3, z], 1.38, 'yz'), q, f, f + .2, i), line([V(x, -.25, z), V(x, .85, z)], q, f + .18, f + .22, i), line([V(x, .3, z - .55), V(x, .3, z + .55)], q, f + .2, f + .25, i)); });
line(circ([RX, 2.4, RZ], 2.3, 'xy'), 4, 0, .35, 'ring', .1); line(circ([RX, 2.4, RZ], 2.8, 'xy'), 4, .25, .5, 'ring', .06);
line(circ([-4.5, .1, -14], 3.6, 'xz'), 4, .5, .75, 'la', .09); line(circ([4.5, .1, -40], 3.8, 'xz'), 4, .75, 1, 'lb', .1);
// 연출: 불 고리의 불씨
const FN = 90, fpos = new Float32Array(FN * 3), fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
const fmat = new THREE.PointsMaterial({size: .36, color: 0x9a9a9a, transparent: true, opacity: 0, depthWrite: false}), flame = new THREE.Points(fgeo, fmat); scene.add(flame);
const C0 = new THREE.Color(0x77797f), C1 = new THREE.Color(0xffa040), INK0 = new THREE.Color(0x15161a), INK1 = new THREE.Color(0xf4f1ea), FL0 = new THREE.Color(0xf6f5ee), FL1 = new THREE.Color(0x1b1a20);
// 조명과 빛줄기
const mk = (col, pos, tg, ang, pen) => { const l = new THREE.SpotLight(col, 0, 95, ang, pen, 1.2); l.position.set(...pos); l.target.position.set(...tg); scene.add(l, l.target); return l; };
const key = mk(0xfff4e6, [PX, 11, PZ + 3.5], [PX, 0, PZ], .2, .9), spotA = mk(0xffb060, [-13, 18, 4], [-4.5, 0, -14], .46, .6), spotB = mk(0x4f6de0, [14, 16, -22], [4.5, 0, -40], .55, .7);
const fire = new THREE.PointLight(0xff6a20, 0, 26, 1.6); fire.position.set(RX, 2.4, RZ);
const up1 = new THREE.PointLight(0xff2a3a, 0, 30, 1.2), up2 = up1.clone(); up1.position.set(-12, -8, -68); up2.position.set(12, -8, -68);
const rim = new THREE.DirectionalLight(0xffc890, 0); rim.position.set(0, 9, -50); rim.target.position.set(0, 0, 0); scene.add(fire, up1, up2, rim, rim.target);
const shTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.45, '#555'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
function shaft(L, rad, extra) { const p = L.position, q = L.target.position, len = p.distanceTo(q) + extra, g = new THREE.ConeGeometry(rad, len, 40, 1, true); g.translate(0, -len / 2, 0);
  const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: L.color, map: shTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false})); o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, -1, 0), q.clone().sub(p).normalize()); scene.add(o); return o; }
const shK = shaft(key, 2.4, 1), shA = shaft(spotA, 11, 16), shB = shaft(spotB, 13, 16);
// 들어오는 순간의 빛
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,190,140,.55)'); gr.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();

// ── 조각 33개: 항목 하나가 장면의 무엇이 되는지, 그리고 화면의 어디로 날아가는지 ──
const SP = ([x, z]) => [[x, -1.1, z - 1.4], [x, 1.7, z + 1.4]], RING = [[RX - 2.6, -.2, RZ], [RX + 2.6, 5, RZ]], EMB = [[RX - 2.6, 2.4, RZ], [RX + 2.6, 6, RZ]], LANE = x => [[x, 0, 3.5], [x, 0, -58]], TOW = s => [[s * 10.6, -12, -30], [s * 12.4, 8, -30]], ME = [[PX - .7, 0, PZ], [PX + .7, 2.1, PZ]];
const DKL = [[-10.5, 0, 3.5], [-1, 0, 8.5]], DKR = [[1, 0, 3.5], [10.5, 0, 8.5]], GOL = [[-10.5, 0, -57.5], [-1, 1, -62.5]], CUL = [[-18, -5, -72], [-3, 10, -72]], CUR = [[3, -5, -72], [18, 10, -72]], TA = [[-8, 0, -10.5], [-1, 3, -17.5]], TBb = [[1, 0, -36], [8, 3, -44]];
// 주요 역량 5 = 설계선, 개인 이력 4 = 뼈대, 플레이 스토리 6 = 장치와 움직임, 영화 6 = 색, 책 8 = 어둠과 조명
const TB = [LANE(-4.5), DKR, [[PX - .6, .2, -4], [8.1, 1.4, -31]], [[-9, -1, -6], [-6, 1.6, -19]], RING,
  LANE(4.5), GOL, TOW(-1), CUR,
  SP(SAWP[0]), SP(SAWP[3]), RING, SP(SAWP[1]), EMB, ME,
  LANE(-4.5), DKL, TOW(1), SP(SAWP[5]), RING, CUL,
  [[2, 4, -30], [12, 12, -30]], TA, TBb, RING, [[3, -10, -70], [16, 0, -70]], [[-12, -2, -50], [-2, 8, -50]], [[2, -2, -20], [10, 6, -20]], ME];
const KD = i => i < 5 ? 'sk' : i < 12 ? 'st' : i < 15 ? 'mo' : 'co', RND = new Set([4, 9, 10, 11, 12, 13, 18, 19, 22, 23, 24]);
const arr = Array(TB.length).fill(Infinity), fl = [];
let now = 0; const lin = (i, d) => cl((now - arr[i]) / d), v = (i, d = 1.4) => ease(lin(i, d));

const pv = new THREE.Vector3();
let CW = 1, CH = 1, W = 1, H = 1, wide = true, pr = 0, rv = 0, rvS = 0, camK = 1, soft = false, spin = 0, last = 0;
const PAD = 24, GAP = 400;
function size() { W = innerWidth; H = innerHeight; CW = W + PAD * 2; CH = H + PAD * 2; wide = W > 1100; if (R) { R.setPixelRatio(pr || 1); R.setSize(CW, CH, false); } cam.aspect = CW / CH; cam.fov = 46; fit(); }
// 무대 전체가 양옆 여백(좁은 화면은 화면 폭) 안에 들어오는 가장 가까운 거리를 찾는다
const FITP = [[12.6, 0, 9], [12.6, 8.2, -8], [12.6, 8.2, -62], [12.6, 0, -63], [PX, 2.4, PZ + 1.5]], DIR = [0, Math.sin(.66), Math.cos(.66)], LZ = -29;
function place(D) { cam.position.set(0, DIR[1] * D, LZ + DIR[2] * D); cam.lookAt(0, 0, LZ); }
function fit() { const ax = wide ? (W / 2 - GAP - 16) / (CW / 2) : .97, ay = 1 - 2 * (52 + PAD + 12) / CH; let lo = 20, hi = 400; cam.setViewOffset(CW, CH, 0, 0, CW, CH);
  for (let n = 0; n < 18; n++) { const D = (lo + hi) / 2; place(D); cam.updateMatrixWorld(); const ok = FITP.every(p => { pv.set(p[0], p[1], p[2]).project(cam); return Math.abs(pv.x) <= ax && pv.y <= ay && pv.y >= -.95; }); if (ok) hi = D; else lo = D; }
  camK = hi; }
function apply(t) {
  now = t;
  // 뼈대
  ropes.forEach((o, i) => { const k = ease(cl(lin(5, 1.5) * 1.7 - i * .12)); o.visible = k > 0; o.scale.y = Math.max(.001, k); o.position.z = 4 - 31 * k; });
  const kd = v(6, 1.3); decks.forEach((o, i) => { const k = ease(cl(lin(6, 1.3) * 1.5 - i * .5)); o.visible = k > 0; o.position.y = -.4 - (1 - k) * 13; });
  const kt = lin(7, 2); towers.forEach((g, i) => { const k = ease(cl(kt * 1.7 - i * .1)); g.scale.y = Math.max(.001, k); g.visible = k > 0; }); beams.forEach((o, i) => { const k = ease(cl(kt * 2.4 - 1.2 - i * .1)); o.scale.x = Math.max(.001, k); o.visible = k > 0; });
  const kf = v(8, 1.7); farG.visible = kf > 0; farG.position.y = 1 + (1 - kf) * 34;
  // 장치, 연출, 색
  const sawK = saws.map((s, i) => cl(lin(i < 3 ? 9 : 10, 1.4) * 3 - (i % 3))), ringK = v(11, 1.2);
  const d = [12, 12, 13, 13, 14, 14].map(q => v(q, 1.5)), c = Array.from({length: 14}, (_, q) => v(15 + q, 1.7));
  const dk = c[6], gone = {rope: cl(lin(5, 1.5) * 1.4), deck: kd, walk: d[4] * .75, ring: ringK, la: c[7], lb: c[8]};
  sk.forEach(o => { const k = cl((lin(o.q, 1.7) - o.from) / (o.to - o.from)); o.l.geometry.setDrawRange(0, Math.round(k * o.n) * 30); const g = typeof o.gone === 'number' ? cl(sawK[o.gone] * 1.6) : gone[o.gone]; o.l.material.opacity = (1 - g) * .9; o.l.material.color.copy(INK0).lerp(INK1, dk); o.l.visible = k > 0 && g < 1; });
  saws.forEach((s, i) => { const k = sawK[i], q = k > 0 ? back(k) : 0; s.scale.setScalar(Math.max(.001, q * 1.35)); s.visible = k > 0; s.rotation.x = spin * d[0] + i; s.position.z = s.userData.z + Math.sin(t * .9 + i * 1.3) * 1.7 * d[1]; });
  ring.visible = ringK > 0; ring.position.y = 2.4 + (1 - ringK) * 9; ring.scale.setScalar(Math.max(.001, ringK * (1 + Math.sin(t * 4) * .05 * d[3])));
  for (let i = 0; i < FN; i++) { const ph = (t * .55 + i * .618) % 1, an = i * 2.399, rr = 2.3 + Math.sin(i * 7.1) * .25; fpos[i * 3] = RX + Math.cos(an) * rr + Math.sin(t * 2 + i) * .12; fpos[i * 3 + 1] = 2.4 + Math.sin(an) * rr + ph * 1.7; fpos[i * 3 + 2] = RZ + Math.sin(i * 3.3) * .2; }
  fgeo.attributes.position.needsUpdate = true; fmat.opacity = d[2] * ringK * .95; fmat.color.copy(C0).lerp(C1, c[9]); flame.visible = d[2] > 0 && ringK > 0;
  tint.forEach(([m, col, em, metal, base], i) => { const e = c[i]; m.color.copy(base).lerp(col, e); m.metalness = metal * e * .7; m.roughness = .9 - .4 * e * (metal ? 1 : .3); if (em) { m.emissive.copy(em); m.emissiveIntensity = e * (.25 + .6 * dk); } });
  // 책 여덟 권: 어둠, 조명 둘, 불빛, 막 조명, 안개, 뒤에서 오는 빛, 주인공 빛
  hemi.intensity = 1.25 - .97 * dk; sun.intensity = 1.1 - .92 * dk; floor.material.color.copy(FL0).lerp(FL1, dk);
  scene.background.copy(BG0).lerp(BG1, dk).lerp(BG2, c[11]); scene.fog.color.copy(scene.background); const ev = ease(rvS); scene.fog.near = lerp(camK * .9, 34, ev); scene.fog.far = lerp(camK * 3.4, 150 - 24 * c[11], ev);
  spotA.intensity = 950 * c[7]; shA.material.opacity = .085 * c[7] * dk; spotB.intensity = 800 * c[8]; shB.material.opacity = .1 * c[8] * dk; fire.intensity = 170 * c[9] * (ring.visible ? 1 : 0);
  up1.intensity = up2.intensity = 700 * c[10]; rim.intensity = .55 * c[12]; key.intensity = 30 + 170 * dk + 150 * c[13]; shK.material.opacity = (.09 + .06 * c[13]) * dk;
  if (dk > .12 && !root.classList.contains('dk')) root.classList.add('dk');
  // 들어오는 순간마다 그 자리에서 한 번 번쩍인다
  for (const f of fl) { const a = (t - f.t0) / .9; f.s.visible = a > 0 && a < 1; if (f.s.visible) { f.s.material.opacity = (1 - a) * (1 - a) * .9; f.s.scale.setScalar(f.r * (.5 + a * 1.4)); } }
  // 캐릭터와 카메라
  const walk = (1 - Math.cos(t * .5)) / 2 * 13 * d[4];
  player.position.z = PZ - walk; player.position.y = 1.05 + Math.abs(Math.sin(t * 6)) * (.02 + .09 * d[4]); player.rotation.z = Math.sin(t * 1.7) * .06; key.target.position.z = PZ - walk; shK.position.z = PZ + 3.5 - walk * .6; key.position.z = PZ + 3.5 - walk * .6;
  // 읽는 동안은 위에서 내려다본 무대, 끝에서는 캐릭터 뒤로 내려온다
  const e = ev, sw = Math.sin(t * .35) * (.3 + 1.1 * d[5]);
  cam.position.set(lerp(sw * .4, sw + 1.5, e), lerp(DIR[1] * camK, 5, e), lerp(LZ + DIR[2] * camK, 15.5, e)); cam.lookAt(lerp(0, 1, e), lerp(0, .8, e), lerp(LZ, -16, e));
}
// 넓은 화면에서는 장면을 가운데에서 갈라 본문 양옆에 그린다. 끝에서 둘이 합쳐진다
const gapNow = () => wide ? GAP * (1 - ease(rvS)) : 0;
function draw() { const gp = gapNow(); R.setScissorTest(false);
  if (gp < 1) { cam.setViewOffset(CW, CH, 0, 0, CW, CH); R.render(scene, cam); return; }
  R.setClearColor(scene.background, 1); R.clear(); R.setScissorTest(true);
  cam.setViewOffset(CW, CH, gp, 0, CW, CH); R.setScissor(0, 0, CW / 2 - gp, CH); R.render(scene, cam);
  cam.setViewOffset(CW, CH, -gp, 0, CW, CH); R.setScissor(CW / 2 + gp, 0, CW / 2 - gp, CH); R.render(scene, cam); }

// ── 카드가 제자리에서 떠올라 장면 속 자기 자리로 날아가 그 물건이 된다 ──
function rectOf(i) { cam.setViewOffset(CW, CH, 0, 0, CW, CH); const P = TB[i].map(p => { pv.set(p[0], p[1], p[2]).project(cam); return [(pv.x * .5 + .5) * CW - PAD, (-pv.y * .5 + .5) * CH - PAD]; }), gp = gapNow(), mid = W / 2;
  if (gp > 1) { const side = P.every(q => q[0] <= mid) ? -1 : P.every(q => q[0] >= mid) ? 1 : i % 2 ? 1 : -1; P.forEach(q => { q[0] = (side < 0 ? Math.min(q[0], mid) : Math.max(q[0], mid)) + side * gp; }); }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(x0, -20); y0 = Math.max(y0, -20); x1 = Math.min(Math.max(x1, x0), W + 20); y1 = Math.min(Math.max(y1, y0), H + 20); return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: Math.max(7, x1 - x0), h: Math.max(7, y1 - y0)}; }
const T = (x, y, a, b, r) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${a.toFixed(4)},${b.toFixed(4)})`;
function fly(i) {
  const it = items[i], r = it.box.getBoundingClientRect(); if (!R || r.bottom < 0 || r.top > H || r.width < 8) return false;
  const q = rectOf(i), k = KD(i), w0 = r.width, h0 = r.height, el = document.createElement('div'), im = document.createElement('div'); el.className = 'fly ' + k; im.className = 'im';
  if (it.src) im.style.backgroundImage = 'url("' + it.src + '")'; else { el.classList.add('tx'); const s = document.createElement('small'); s.textContent = it.sub; im.append(s, it.name); }
  el.style.width = w0 + 'px'; el.style.height = h0 + 'px'; el.append(im); document.body.append(el);
  const sx = q.w / w0, sy = q.h / h0, x0 = r.left, y0 = r.top, x1 = q.x - w0 / 2, y1 = q.y - h0 / 2, rot = k === 'mo' ? 300 : 0, rd = RND.has(i) ? '50%' : '0%';
  const dist = Math.hypot(x1 - x0, y1 - y0), mx = lerp(x0, x1, .46), my = lerp(y0, y1, .46) - Math.min(150, 30 + dist * .16), ma = lerp(1, sx, .5), mb = lerp(1, sy, .5), bz = Math.min(26, 3.5 / Math.max(sx, sy, .05)), end = k === 'co' ? 2.2 : 1.25;
  el.animate([
    {offset: 0, transform: T(x0, y0, 1, 1, 0), opacity: 1, filter: 'blur(0px) brightness(1.8)', borderRadius: '0%'},
    {offset: .2, transform: T(x0, y0 - 14, 1.045, 1.045, 0), opacity: 1, filter: 'blur(0px) brightness(1.12)', borderRadius: '0%', easing: 'cubic-bezier(.6,0,.55,1)'},
    {offset: .6, transform: T(mx, my, ma, mb, rot * .45), opacity: 1, filter: 'blur(0px) brightness(1)', borderRadius: RND.has(i) ? '28%' : '0%', easing: 'cubic-bezier(.3,.3,.3,1)'},
    {offset: .87, transform: T(x1, y1, sx, sy, rot), opacity: 1, filter: `blur(${bz.toFixed(1)}px) brightness(1.5)`, borderRadius: rd},
    {offset: 1, transform: T(x1, y1, sx * end, sy * end, rot), opacity: 0, filter: `blur(${(bz * 2.2).toFixed(1)}px) brightness(2.6)`, borderRadius: rd}], {duration: 1000, fill: 'forwards'}).onfinish = () => el.remove();
  if (k !== 'co') im.animate([{opacity: 1}, {opacity: 1, offset: .22}, {opacity: 0, offset: k === 'sk' ? .62 : .8}, {opacity: 0}], {duration: 1000, fill: 'forwards'});
  return true;
}
let K = 0, target = 0, stepT = 0;
function trigger(i, t) { const flew = fly(i); arr[i] = t + (flew ? .8 : 0);
  const p = TB[i], cx = p.reduce((a, b) => a + b[0], 0) / p.length, cy = p.reduce((a, b) => a + b[1], 0) / p.length, cz = p.reduce((a, b) => a + b[2], 0) / p.length;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, fog: false, opacity: 0})); s.position.set(cx, cy, cz); s.visible = false; scene.add(s); fl.push({s, t0: arr[i], r: 5 + Math.abs(cz) * .16});
  const el = items[i].el; el.classList.remove('lift'); void el.offsetWidth; el.classList.add('lift'); }
function loop(ms) { requestAnimationFrame(loop); const t = ms / 1000;
  if (K < target && ms - stepT > 115) { stepT = ms; trigger(K, t); K++; cn.textContent = K; }
  if (rv && K === N && t - arr[N - 1] > .6) fin.classList.add('done');
  if (!R || document.hidden) return;
  const last0 = last, dt = Math.min(.05, t - last); last = t; spin += dt * 3.2; rvS += (rv - rvS) * Math.min(1, Math.min(.12, t - last0) * 1.8); if (Math.abs(rv - rvS) < .002) rvS = rv;
  apply(t); draw(); }
// ── 스크롤: 읽는 선을 지난 항목을 순서대로 넣고, 끝에 닿으면 흐림을 걷는다 ──
function frame() { const vh = innerHeight, ln = vh * .62; let k = target; while (k < N && items[k].at() < ln) k++; target = k;
  rv = reveal.getBoundingClientRect().top < vh * .34 ? 1 : 0; const top = scrollY < vh * .45;
  const bl = rv ? 0 : wide ? 2 : top ? 2.5 : 6;
  root.style.setProperty('--blur', bl + 'px'); root.style.setProperty('--scr', rv ? 0 : wide ? 1 : top ? .45 : .84);
  const p = Math.min(devicePixelRatio || 1, 2) * (bl >= 3 ? .5 : 1); if (p !== pr) { pr = p; size(); }
  let a = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
  if (!R && rv) fin.classList.add('done'); }
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); frame(); size(); requestAnimationFrame(loop);
if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) fv.play().catch(() => {}); else fv.pause(); }), {threshold: .35}).observe(stage);
