import * as THREE from 'three';
const root = document.documentElement, cv = document.getElementById('bg'), hud = [...document.querySelectorAll('#hud li')];
const fin = document.getElementById('fin'), fv = document.getElementById('fv'), reveal = document.getElementById('reveal'), stage = document.getElementById('stage');
const nav = [...document.querySelectorAll('.top .nv a')], secs = nav.map(a => document.querySelector(a.getAttribute('href')));
const cl = x => Math.min(1, Math.max(0, x)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t, back = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rnd = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
document.querySelectorAll('img[loading]').forEach(im => im.removeAttribute('loading'));
// 재료: 구역의 항목들. 읽는 선을 지나면 하나씩 그 단계의 부품이 된다
const items = [], gates = [...document.querySelectorAll('.gate')];
const art = (sel, s) => document.querySelectorAll(sel).forEach(el => items.push({el, s, at: () => { const r = el.getBoundingClientRect(); return r.top + Math.min(r.height * .45, 220); }}));
art('#skills .sk', 0); art('#career .cr', 1);
[['#play .shelf', 2], ['#media .shelf', 3]].forEach(([q, s]) => document.querySelectorAll(q).forEach(sh => [...sh.querySelectorAll('.cv button')].forEach((b, j) => items.push({el: b, s, at: () => sh.getBoundingClientRect().top + 60 + j * 16}))));
const CNT = [0, 0, 0, 0], TOT = [0, 0, 0, 0]; items.forEach(it => { it.k = TOT[it.s]++; it.el.classList.add('it'); });
const TH = [[.2, .36, .68, .8, 1], [.27, .5, .72, 1], [.24, .36, .48, .7, .83, 1]], th = (s, n) => n <= 0 ? 0 : TH[s] && TH[s].length === TOT[s] ? TH[s][n - 1] : n / TOT[s];

// ── 한 장면: 외줄타기 무대. 왼쪽 발판에서 오른쪽 발판까지 줄을 건넌다 ──
let R = null; try { R = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: false}); } catch (e) { root.classList.add('nogl', 'dk'); }
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 700), V = (x, y, z) => new THREE.Vector3(x, y, z);
const BG0 = new THREE.Color(0xd9d8d2), BG1 = new THREE.Color(0x0b0a0e); scene.background = BG0.clone();
const hemi = new THREE.HemisphereLight(0xffffff, 0x9a9890, 1.25), sun = new THREE.DirectionalLight(0xffffff, 1.15); sun.position.set(-6, 14, 10); scene.add(hemi, sun);
const tint = [];
function mat(base, final, o = {}) { const m = new THREE.MeshStandardMaterial({color: base, roughness: o.rough || .9, metalness: 0, flatShading: !!o.flat}); tint.push({m, base: new THREE.Color(base), col: new THREE.Color(final), em: o.em ? new THREE.Color(o.em) : null, metal: o.metal || 0, j: o.j}); return m; }
// 그래픽 단계에서 색이 들어가는 순서 j: 막 0, 바닥 1, 발판 2, 철골 3, 줄 4, 톱날 5, 불 고리 6, 캐릭터 7
const mFloor = mat(0xb9b8b2, 0x9a7650, {j: 1}), mCurb = mat(0xa3a29c, 0xe9b949, {j: 1, rough: .6}), mDeck = mat(0xa2a19b, 0x5a3826, {j: 2}), mSteel = mat(0x85847f, 0xece4d2, {j: 3, flat: true}), mRope = mat(0x8a8882, 0xe2b06e, {j: 4}),
  mSaw = mat(0x6d6c68, 0xdfe3e8, {j: 5, metal: .85, flat: true, rough: .45}), mRing = mat(0x62615d, 0xff7a2a, {j: 6, em: 0xff4a10}), mCap = mat(0x8b8a85, 0x8b8a85, {j: 7, rough: .7});
const add = (g, m, x, y, z, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const box = (w, h, d, m, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
const FR = 10.2, RY = 6.3, DT = 6.18, RZ = [-2.2, 0, 2.2], TX = 7.8, TOP = 13.2, HX0 = -6.9, HX1 = 6.9, RE = 5.5, HS = 1.3;
// 바닥
const floor = add(new THREE.CylinderGeometry(FR, FR, .4, 64), mFloor, 0, -.2, 0), curb = add(new THREE.TorusGeometry(FR, .3, 8, 72), mCurb, 0, .05, 0); curb.rotation.x = Math.PI / 2;
// 철골 탑 둘과 발판, 위의 보
const legs = [];
function tower(x) { const g = new THREE.Group(), h = TOP + .2, w = 2.2, b = .2, lv = 3.3;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) legs.push(box(b, h, b, mSteel, sx * w / 2, h / 2, sz * w / 2, g));
  for (let y = lv; y <= h; y += lv) for (const s of [-1, 1]) { box(w, b, b, mSteel, 0, y, s * w / 2, g); box(b, b, w, mSteel, s * w / 2, y, 0, g);
    const d = box(Math.hypot(w, lv), b * .7, b * .7, mSteel, 0, y - lv / 2, s * w / 2, g); d.rotation.z = Math.atan2(lv, w) * (Math.round(y / lv) % 2 ? 1 : -1); }
  g.position.set(x, 0, 0); scene.add(g); return g; }
const towers = [tower(-TX), tower(TX)];
const decks = [-1, 1].map(s => box(3.7, .36, 6.8, mDeck, s * 7.25, 6, 0));
const beam = box(TX * 2 + 2.4, .34, .34, mSteel, 0, TOP, 0);
// 전구 줄
const BN = 13, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshBasicMaterial({color: 0xffffff}), BN), BC0 = new THREE.Color(0x8a8985), BC1 = new THREE.Color(0xd9d2c0), BC2 = new THREE.Color(0xffd27a), bc = new THREE.Color(), BM = new THREE.Matrix4();
bulbs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < BN; i++) bulbs.setColorAt(i, BC0); bulbs.frustumCulled = false; scene.add(bulbs);
// 줄 셋: 꼬인 가닥이 보이게 사선 무늬와 요철을 입힌다
{ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.lineCap = 'butt';
  for (let k = -2; k < 4; k++) { const x = k * 32; g.strokeStyle = '#4a4640'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 64, 0); g.stroke(); g.strokeStyle = '#bdb6aa'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 9, 64); g.lineTo(x + 73, 0); g.stroke(); }
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(2, 30); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; mRope.map = tx; const bp = tx.clone(); bp.colorSpace = THREE.NoColorSpace; mRope.bumpMap = bp; mRope.bumpScale = 2.2; }
const RL = RE * 2 + .1, ropes = RZ.map(z => { const r = add(new THREE.CylinderGeometry(.13, .13, RL, 12), mRope, 0, RY, z); r.rotation.z = Math.PI / 2; return r; });
// 장치: 줄을 타고 오가는 톱날 셋, 가운데 줄의 불 고리
const shp = new THREE.Shape(); { const n = 14; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1.02 : .78; shp[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } shp.closePath(); }
const sawG = new THREE.ExtrudeGeometry(shp, {depth: .1, bevelEnabled: false}); sawG.translate(0, 0, -.05);
const SAW = [{z: 0, x: -2.5, a: .9, w: .9, p: 0}, {z: 2.2, x: 1.8, a: 2.3, w: .6, p: 1.3}, {z: -2.2, x: -1, a: 2.7, w: .5, p: 2.9}];
const saws = SAW.map(s => { const g = new THREE.Group(); g.position.set(s.x, RY + .28, s.z); scene.add(g); s.g = g; s.d = add(sawG, mSaw, 0, 0, 0, g); add(new THREE.CylinderGeometry(.2, .2, .3, 10), mSteel, 0, 0, 0, g).rotation.x = Math.PI / 2; return g; });
const RGX = 2.9, RGY = RY + 1.8, RGR = 2.15, ring = add(new THREE.TorusGeometry(RGR, .2, 10, 44), mRing, RGX, RGY, 0); ring.rotation.y = Math.PI / 2;
const hang = add(new THREE.CylinderGeometry(.045, .045, TOP - RGY - RGR, 5), mSteel, RGX, (TOP + RGY + RGR) / 2, 0);
// 캐릭터: 메커니즘 단계까지는 회색 캡슐, 그래픽 단계에서 곡예사가 된다
const H = new THREE.Group(); H.position.set(HX0, DT, 0); scene.add(H);
const cap = add(new THREE.CapsuleGeometry(.5, 1, 6, 16), mCap, 0, 1, 0, H);
const fm = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: o.r || .72, metalness: o.m || 0, flatShading: true});
const mSuit = fm(0xf0562b, {r: .6}), mWhite = fm(0xf4efe6), mSkin = fm(0xf0c9a8), mDark = fm(0x2a2630), mGold = fm(0xe9b949, {m: .5, r: .45}), mTight = fm(0xf4efe6);
const fig = new THREE.Group(); fig.scale.setScalar(.86); H.add(fig); const fparts = [], fp = (o, ord) => { o.userData.ord = ord; fparts.push(o); return o; };
const fl = [1, -1].map(s => { const l = new THREE.Group(); l.position.set(0, 1.05, s * .2); fig.add(l); fp(add(new THREE.CylinderGeometry(.18, .13, .95, 6), s > 0 ? mTight : mSuit, 0, -.48, 0, l), 0); fp(box(.44, .2, .26, mDark, .08, -.95, 0, l), 0); return l; });
const up = new THREE.Group(); up.position.set(0, 1.05, 0); fig.add(up);
fp(add(new THREE.CylinderGeometry(.44, .3, .86, 7), mSuit, 0, .47, 0, up), 1); fp(add(new THREE.CylinderGeometry(.33, .33, .13, 7), mGold, 0, .07, 0, up), 1);
[.34, .58].forEach(y => fp(add(new THREE.SphereGeometry(.055, 6, 5), mGold, .36 + (y - .34) * .2, y, 0, up), 1));
const armG = [1, -1].map(s => { const a = new THREE.Group(); a.position.set(0, .82, s * .47); up.add(a); const c = fp(add(new THREE.CylinderGeometry(.1, .09, .62, 5), mSuit, .17, -.25, 0, a), 2); c.rotation.z = .6; fp(add(new THREE.SphereGeometry(.14, 6, 5), mWhite, .36, -.5, 0, a), 2); return a; });
const pole = new THREE.Group(); pole.position.set(.36, .32, 0); up.add(pole); { const p = fp(add(new THREE.CylinderGeometry(.05, .05, 4.7, 6), mWhite, 0, 0, 0, pole), 2); p.rotation.x = Math.PI / 2; [1, -1].forEach(s => { const e = fp(add(new THREE.CylinderGeometry(.075, .075, .7, 6), mSuit, 0, 0, s * 2, pole), 2); e.rotation.x = Math.PI / 2; }); }
fp(add(new THREE.CylinderGeometry(.2, .58, .17, 10), mWhite, 0, .98, 0, up), 3);
const head = new THREE.Group(); head.position.set(0, 1.34, 0); up.add(head); fp(add(new THREE.IcosahedronGeometry(.33, 1), mSkin, 0, 0, 0, head), 4); [1, -1].forEach(s => fp(box(.05, .1, .06, mDark, .31, .04, s * .12, head), 4));
{ const h = fp(add(new THREE.ConeGeometry(.25, .62, 7), mSuit, -.05, .5, 0, head), 5); h.rotation.z = .16; fp(add(new THREE.SphereGeometry(.09, 6, 5), mGold, -.1, .83, 0, head), 5); }
// 뒤의 막과 바닥 (그래픽 단계에서 들어온다)
const mCur = new THREE.MeshStandardMaterial({color: 0xa01626, roughness: .85}), curG = new THREE.Group(); scene.add(curG);
{ const CR = 19, CZ = 6, A0 = -62, A1 = 150, n = 70, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.9, .9, 80, 10), mCur, n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = (A0 + (A1 - A0) * i / (n - 1)) * Math.PI / 180; M.makeTranslation(Math.cos(a) * CR, 38, CZ - Math.sin(a) * CR); im.setMatrixAt(i, M); } im.frustumCulled = false; curG.add(im);
  const bk = add(new THREE.CylinderGeometry(CR + .5, CR + .5, 80, 64, 1, true, (A0 + 90) * Math.PI / 180, (A1 - A0) * Math.PI / 180), mCur, 0, 38, CZ, curG); bk.material = mCur.clone(); bk.material.side = THREE.DoubleSide; mCur.userData.bk = bk.material; }
const CUR0 = new THREE.Color(0xa01626), CUR1 = new THREE.Color(0x7a0f1c);
const ground = add(new THREE.PlaneGeometry(700, 300), new THREE.MeshBasicMaterial({color: 0xd9d8d2}), 0, -.42, 20); ground.rotation.x = -Math.PI / 2; const GR1 = new THREE.Color(0x4d3b36), GR2 = new THREE.Color(0x100c0f);
scene.updateMatrixWorld(true);

// ── 스케치: 위의 물건들을 선으로 먼저 그린다 ──
const INK0 = new THREE.Color(0x15161a), INK1 = new THREE.Color(0xf4f1ea), sk = [];
const skMat = () => new THREE.MeshBasicMaterial({color: INK0.clone(), transparent: true, depthWrite: false});
function edges(meshes, r, from, to, key) { const segs = []; for (const m of meshes) { const e = new THREE.EdgesGeometry(m.geometry, 30), p = e.attributes.position; for (let i = 0; i < p.count; i += 2) segs.push([V().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld), V().fromBufferAttribute(p, i + 1).applyMatrix4(m.matrixWorld)]); }
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 5), skMat(), segs.length), q = new THREE.Quaternion(), M = new THREE.Matrix4(), u = V(0, 1, 0);
  segs.forEach(([a, b], i) => { const d = b.clone().sub(a), len = d.length(); q.setFromUnitVectors(u, d.normalize()); M.compose(a.clone().add(b).multiplyScalar(.5), q, V(1, len, 1)); im.setMatrixAt(i, M); }); im.frustumCulled = false; scene.add(im); sk.push({o: im, n: segs.length, from, to, key, inst: true}); }
function line(pts, r, from, to, key, closed) { const n = Math.max(2, pts.length * 2), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, !!closed, 'catmullrom', pts.length > 3 ? .5 : 0), n, r, 5, !!closed), l = new THREE.Mesh(g, skMat()); l.frustumCulled = false; scene.add(l); sk.push({o: l, n, from, to, key}); }
const circ = (c, r, pl, n = 44) => Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2, s = Math.sin(a) * r, k = Math.cos(a) * r; return pl === 'xy' ? V(c[0] + k, c[1] + s, c[2]) : pl === 'yz' ? V(c[0], c[1] + s, c[2] + k) : V(c[0] + k, c[1], c[2] + s); });
// 길: 줄을 따라 걷다가 톱날을 뛰어넘고 불 고리를 지난다
const jump = d => 2.7 * Math.max(0, 1 - (d / 2) * (d / 2)), hop = x => .12 * Math.max(0, 1 - Math.pow((x - RGX) / 1.3, 2));
line(circ([0, .03, 0], FR, 'xz', 56), .06, 0, .1, 'deck', true); RZ.forEach((z, i) => line([V(-RE, RY, z), V(RE, RY, z)], .06, .04 + i * .04, .14 + i * .03, 'rope'));
edges([...decks, ...legs, beam], .05, .2, .36, 'deck');
SAW.forEach((s, i) => line(circ([s.x, RY + .28, s.z], 1.05, 'xy'), .05, .36 + i * .07, .47 + i * .07, 'haz', true)); line(circ([RGX, RGY, 0], RGR, 'yz'), .055, .56, .68, 'haz', true);
{ const p = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); p.push(V(HX0 + c * .5 * HS, DT + (1 + s * .5 + (s >= 0 ? .5 : -.5)) * HS, 0)); } line(p, .055, .68, .8, 'hero', true); }
{ const p = []; for (let i = 0; i <= 60; i++) { const x = lerp(HX0 + .9, 5, i / 60); p.push(V(x, RY + .5 + jump(x - SAW[0].x) + hop(x), 0)); } line(p, .055, .8, .93, 'note'); line([V(4.4, RY + 1.05, 0), V(5.1, RY + .5, 0), V(4.4, RY - .05, 0)], .055, .92, .95, 'note');
  line([V(-1.6, TOP - .4, 0), V(HX1 - .9, DT + .1, 0)], .04, .94, .98, 'note'); line([V(-1.6, TOP - .4, 0), V(HX1 + .9, DT + .1, 0)], .04, .95, .99, 'note'); line(circ([HX1, DT + .08, 0], 1.25, 'xz', 28), .045, .96, 1, 'note', true); }
// 메커니즘: 닿는 범위를 보여 주는 판정 상자
const wire = (w, h, d) => new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({color: 0xf0562b, transparent: true, opacity: 0}));
const hitC = wire(1.15, 2.2, 1.15); hitC.position.y = 1.1; H.add(hitC); const hitS = SAW.map(s => { const w = wire(2.2, 2.2, .5); s.g.add(w); return w; });
// 연출: 불 고리의 불, 떠다니는 먼지, 톱날 불꽃, 조명과 빛줄기
const FN = 70, fpos = new Float32Array(FN * 3), fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
const fmat = new THREE.PointsMaterial({size: .36, color: 0xffa040, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending}); { const o = new THREE.Points(fgeo, fmat); o.frustumCulled = false; scene.add(o); }
const EN = 80, epos = new Float32Array(EN * 3), egeo = new THREE.BufferGeometry(); egeo.setAttribute('position', new THREE.BufferAttribute(epos, 3));
const emat = new THREE.PointsMaterial({size: .13, color: 0xffe6c0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending}); { const o = new THREE.Points(egeo, emat); o.frustumCulled = false; scene.add(o); }
const SN = 60, spos = new Float32Array(SN * 3), svel = new Float32Array(SN * 3), sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
const smat = new THREE.PointsMaterial({size: .24, color: 0xffe0a8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending}), sparks = new THREE.Points(sgeo, smat); sparks.frustumCulled = false; scene.add(sparks); let sT = -9, sSeed = 0, sG = 16;
function burst(x, y, z, t, pw = 1, g = 16) { sT = t; sSeed++; sG = g; for (let i = 0; i < SN; i++) { spos[i * 3] = x; spos[i * 3 + 1] = y; spos[i * 3 + 2] = z; const a = rnd(i, sSeed) * 6.283, b = rnd(i, sSeed + 9) * 1.3 + .15, v = (2.5 + rnd(i, sSeed + 5) * 7) * pw; svel[i * 3] = Math.cos(a) * Math.cos(b) * v; svel[i * 3 + 1] = Math.sin(b) * v; svel[i * 3 + 2] = Math.sin(a) * Math.cos(b) * v; } }
const spot = (col, pos, ang, pen) => { const l = new THREE.SpotLight(col, 0, 90, ang, pen, 1); l.position.set(...pos); scene.add(l, l.target); return l; };
const keyL = spot(0xfff1dc, [-4, 23, 15], .13, .55), spA = spot(0xffb060, [-4.6, TOP - .3, .6], .34, .7), spB = spot(0x5f7df0, [4.6, TOP - .3, .6], .34, .7); spA.target.position.set(-2, 0, 3.5); spB.target.position.set(2.5, 0, -2.5);
const fire = new THREE.PointLight(0xff6a20, 0, 22, 1.5); fire.position.set(RGX, RGY, 0); const up1 = new THREE.PointLight(0xff2a3a, 0, 46, 1.1), up2 = up1.clone(); up1.position.set(-11, 1.2, -7.5); up2.position.set(11, 1.2, -7.5); const up3 = up1.clone(); up3.position.set(15.5, 1.2, 9);
const rim = new THREE.DirectionalLight(0x8fa4ff, 0); rim.position.set(-7, 8, -9); scene.add(fire, up1, up2, up3, rim);
const shTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, '#666'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
const DOWN = V(0, -1, 0), sd = V();
function shaft(L, rad, len) { const g = new THREE.ConeGeometry(rad, len, 36, 1, true); g.translate(0, -len / 2, 0); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: L.color, map: shTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide})); o.position.copy(L.position); o.userData.len = len; scene.add(o); return o; }
const aim = (o, L) => { sd.copy(L.target.position).sub(L.position); const d = sd.length(); o.quaternion.setFromUnitVectors(DOWN, sd.normalize()); return d; };
const shK = shaft(keyL, 2.1, 30), shA = shaft(spA, 5.2, 15), shB = shaft(spB, 5.2, 15);
scene.updateMatrixWorld(true); aim(shA, spA); aim(shB, spB);

// 항목마다 선이 닿는 자리(장면 속 부품). null은 지금 캐릭터가 있는 자리
const TP = [[[-3.6, RY, 0], [7.25, 6, 0], [SAW[0].x, RY + .3, 0], [HX0, DT + 1.1, 0], [SAW[0].x, RY + 2.9, 0]],
  [[-TX, 9.5, 0], [SAW[1].x, RY + .3, 2.2], null, [RGX, RGY, 0]],
  [[6.5, 11, -11], [-7.25, 6, 0], [TX, 10.5, 0], [SAW[1].x, RY + .3, 2.2], [RGX, RGY, 0], null],
  [[-6, .1, 4], [7, 10, -11], [-7, 10, -11], [RGX, RGY, 0], null, [-3.3, TOP - .4, 0], [3.3, TOP - .4, 0], [-2, .1, 3.5], [2.5, .1, -2.5], [SAW[0].x, RY + .3, 0], null, [-TX, 10, 0], [RGX, RGY + RGR, 0], null]];
// ── 진행: 항목을 지난 만큼 그 단계가 올라간다. 한 번 올라간 것은 내려가지 않는다 ──
const P = [0, 0, 0, 0], PS = [0, 0, 0, 0];
let CW = 1, CH = 1, W = 1, Hh = 1, wide = true, pr = 0, rv = 0, rvS = 0, last = 0, figT = -1, prevD = 9, prevU = 0, landT = -9, hx = HX0, hy = DT;
const PAD = 24, GAP = 400, pv = new THREE.Vector3(), T = 9, pK = V(), pJ = V(), tp = V();
const dir = (yaw, pit) => V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit));
const KD = dir(-.3, .13), KL = V(0, 6.5, 0), JD = dir(-1.12, .27), JL = V(1.2, 6.9, 0);
function fitD(pts, ax, ay, d, look) { let lo = 6, hi = 500; cam.setViewOffset(CW, CH, 0, 0, CW, CH); for (let n = 0; n < 19; n++) { const D = (lo + hi) / 2; cam.position.copy(look).addScaledVector(d, D); cam.lookAt(look); cam.updateMatrixWorld(); const ok = pts.every(p => { pv.set(p[0], p[1], p[2]).project(cam); return pv.z < 1 && Math.abs(pv.x) <= ax && pv.y <= ay && pv.y >= -.92; }); if (ok) hi = D; else lo = D; } return hi; }
function size() { W = innerWidth; Hh = innerHeight; CW = W + PAD * 2; CH = Hh + PAD * 2; wide = W > 1100; if (R) { R.setPixelRatio(pr || 1); R.setSize(CW, CH, false); } cam.aspect = CW / CH;
  const top = 1 - 2 * (52 + PAD + 14) / CH;
  pK.copy(KL).addScaledVector(KD, fitD([[TX + 1.3, 0, 0], [-TX - 1.3, 0, 0], [TX + 1.3, TOP + .5, 0], [-TX - 1.3, TOP + .5, 0], [0, 0, FR], [-FR, 0, 3], [FR, 0, 3]], wide ? (W / 2 - GAP - 14) / (CW / 2) : .98, top, KD, KL));
  pJ.copy(JL).addScaledVector(JD, fitD([[-RE, DT, 3.6], [-RE, DT, -3.6], [HX0, DT + 3, 0], [TX, TOP + .4, 1.2], [TX, TOP + .4, -1.2], [-RE, 3.6, 0]], .9, top - .12, JD, JL)); }
function apply(t, dt) {
  const [p0, p1, p2, p3] = PS, e = ease(rvS);
  const pop = j => { const k = cl(p1 / .5 * 4.2 - j); return k > 0 ? back(k) : 0; }, m = ease(cl((p1 - .5) / .45)), c = j => ease(cl(p2 * 8.6 - j)), f = j => ease(cl(p3 * 6.4 - j)), dk = f(0);
  // 스케치 선: 그려지고, 실물이 서면 지워진다
  const gone = {deck: cl(pop(0)), rope: cl(pop(.8)), haz: cl(pop(2.5)), hero: cl(pop(3.2)), note: ease(cl((p2 - .05) * 5))};
  for (const o of sk) { const k = cl((p0 - o.from) / (o.to - o.from)), g = gone[o.key]; if (o.inst) o.o.count = Math.round(k * o.n); else o.o.geometry.setDrawRange(0, Math.round(k * o.n) * 30); o.o.visible = k > 0 && g < 1; o.o.material.opacity = (1 - g) * .92; o.o.material.color.copy(INK0).lerp(INK1, dk); }
  // 메커니즘: 회색 도형이 서고 움직이기 시작한다
  const kf = pop(0), z0 = x => Math.max(.001, x); floor.visible = curb.visible = kf > 0; floor.scale.set(z0(kf), 1, z0(kf)); curb.scale.setScalar(z0(kf));
  towers.forEach((g, i) => { const k = ease(cl(p1 / .5 * 4.2 - .1 - i * .25)); g.visible = k > 0; g.scale.set(1, z0(k), 1); }); decks.forEach((o, i) => { const k = pop(.35 + i * .25); o.visible = k > 0; o.scale.setScalar(z0(k)); });
  ropes.forEach((o, i) => { const k = ease(cl(p1 / .5 * 4.2 - .8 - i * .15)); o.visible = k > 0; o.scale.y = z0(k); o.position.x = -RL / 2 * (1 - k); });
  const kb = ease(cl(p1 / .5 * 4.2 - 1.3)); beam.visible = kb > 0; beam.scale.x = z0(kb);
  SAW.forEach((s, i) => { const k = pop(2.5 + i * .18); s.g.visible = k > 0; s.g.scale.setScalar(z0(k)); s.g.position.x = s.x + Math.sin(t * s.w + s.p) * s.a * m; s.d.rotation.z = -t * 5 * m; });
  const kr = pop(2.9); ring.visible = hang.visible = kr > 0; ring.scale.setScalar(z0(kr)); hang.scale.y = z0(cl(kr));
  // 한 판의 흐름: 발판에서 줄로 올라 걷고, 톱날을 뛰어넘고, 불 고리를 지나 건너편에서 인사한다
  const u = (t % T) / T, seg = (a, b) => cl((u - a) / (b - a)), full = m > .95 ? 1 : 0;
  const far = lerp(HX0, HX1, m), w = seg(.06, .8); hx = lerp(HX0, far, w); const sx = SAW[0].g.position.x, d = hx - sx, onRope = Math.abs(hx) < RE ? 1 : 0;
  const jy = jump(d) * m, hp2 = hop(hx) * m; hy = lerp(DT, RY + .12, cl((RE + .4 - Math.abs(hx)) / .5)) + jy + hp2;
  const walk = m > .02 && w > 0 && w < 1 ? 1 : 0, air = cl(jy / 1.2), bow = Math.sin(Math.PI * ease(seg(.85, .95))) * full, turn = ease(seg(.81, .85)) * (1 - seg(.96, 1)) * full;
  const life = m > .02 ? back(cl(u / .045)) * (1 - ease(seg(.965, 1))) : 1, kh = pop(3.2);
  H.visible = kh > 0; H.position.set(hx, hy, 0); H.scale.setScalar(z0(kh * life * HS)); H.rotation.set(Math.sin(t * 2.3) * .07 * m * onRope * (1 - air), -turn * Math.PI / 2, -air * .25);
  const ph = t * 9; fl[0].rotation.z = (Math.sin(ph) * .55 * walk) * (1 - air) + air * .9; fl[1].rotation.z = (-Math.sin(ph) * .55 * walk) * (1 - air) - air * .5;
  up.rotation.z = -bow * 1.15 + air * .2; up.position.y = 1.05 + Math.abs(Math.sin(ph)) * .04 * walk; pole.rotation.x = Math.sin(t * 2.3 + 1) * .1 * m + air * .3; head.rotation.z = bow * .3;
  // 회색 캡슐이 곡예사가 되는 순간
  if (figT < 0 && p2 * 8.6 > 7) figT = t; const ft = figT < 0 ? -1 : t - figT, kc = ft < 0 ? 1 : 1 - ease(cl(ft / .6));
  cap.visible = kc > .001; cap.scale.set(kc * (1 + (1 - kc) * .5), kc, kc * (1 + (1 - kc) * .5)); fig.visible = ft >= 0;
  if (ft >= 0 && ft < 3) for (const o of fparts) { const k = cl((ft - .1 - o.userData.ord * .2) / .5); o.scale.setScalar(z0(k > 0 ? back(k) : 0)); } else if (ft >= 3 && fparts[0].scale.x !== 1) fparts.forEach(o => o.scale.setScalar(1));
  // 판정 상자: 톱날과 캐릭터가 가까워지면 진해진다
  const near = Math.abs(d) < 2.4 ? 1 : 0, hk = m * (1 - c(7)); hitC.material.opacity = hk * (.3 + .65 * near); hitS.forEach((o, i) => { o.material.opacity = hk * (i ? .3 : .3 + .65 * near); });
  if (m > .5) { if (prevD < 0 && d >= 0 && w < 1 && w > 0) { landT = t; if (f(5) > 0) burst(sx, RY + .1, 0, t, .8); } if (full && e > .5 && prevU < .9 && u >= .9) burst(HX1, DT + 4, 0, t, 1.25, 7); } prevD = d; prevU = u;
  // 그래픽: 막, 바닥, 발판, 철골, 줄, 톱날, 불 고리, 캐릭터 순서로 들어온다
  const flare = Math.max(0, 1 - Math.abs(hx - RGX) / 1.6) * m;
  for (const o of tint) { const k = c(o.j); o.m.color.copy(o.base).lerp(o.col, k); o.m.metalness = o.metal * k; if (o.em) { o.m.emissive.copy(o.em); o.m.emissiveIntensity = k * .2 + f(2) * (1.5 + Math.sin(t * 9) * .25 + flare); } }
  const kcu = c(0); curG.visible = kcu > 0; curG.position.y = (1 - kcu) * 84; mCur.color.copy(CUR0).lerp(CUR1, dk); mCur.userData.bk.color.copy(mCur.color); ground.material.color.copy(BG0).lerp(GR1, c(1)).lerp(GR2, dk);
  const lit = cl(p3 * 6.4 - 4); for (let i = 0; i < BN; i++) { const on = cl(lit * BN * 1.2 - i) * (.72 + .28 * Math.sin(t * 5 + i * 1.7)); bc.copy(BC0).lerp(BC1, c(3)).lerp(BC2, on); bulbs.setColorAt(i, bc); BM.makeScale(kb, kb, kb).setPosition(-6.6 + i * 1.1, TOP - .42, 0); bulbs.setMatrixAt(i, BM); } bulbs.instanceColor.needsUpdate = true; bulbs.instanceMatrix.needsUpdate = true; bulbs.visible = kb > 0;
  // 연출: 어둠, 막을 비추는 붉은 빛, 불, 따라가는 조명과 빛줄기, 먼지, 불꽃
  hemi.intensity = 1.25 - .93 * dk; sun.intensity = 1.15 - .93 * dk; scene.background.copy(BG0).lerp(BG1, dk); up1.intensity = up2.intensity = 105 * f(1); up3.intensity = 90 * f(1); rim.intensity = 1.5 * f(1); fire.intensity = (40 + Math.sin(t * 11) * 8 + flare * 60) * f(2);
  keyL.target.position.set(hx, hy + 1.4, 0); keyL.intensity = 400 * f(3); spA.intensity = spB.intensity = 170 * f(3); spA.target.position.x = -2 + Math.sin(t * .5) * 1.6; spB.target.position.x = 2.5 + Math.sin(t * .4 + 2) * 1.6;
  keyL.target.updateMatrixWorld(); spA.target.updateMatrixWorld(); spB.target.updateMatrixWorld(); shK.scale.y = (aim(shK, keyL) + 4) / shK.userData.len; aim(shA, spA); aim(shB, spB); shK.material.opacity = f(3) * .13; shA.material.opacity = shB.material.opacity = f(3) * .16;
  for (let i = 0; i < FN; i++) { const a = rnd(i, 1) * 6.283, ph2 = (t * (1.1 + rnd(i, 2)) + rnd(i, 3)) % 1, r = RGR + .05; fpos[i * 3] = RGX + (rnd(i, 4) - .5) * .3; fpos[i * 3 + 1] = RGY + Math.sin(a) * r + ph2 * (.5 + flare * .6); fpos[i * 3 + 2] = Math.cos(a) * r + Math.sin(t * 7 + i) * .05; } fgeo.attributes.position.needsUpdate = true; fmat.opacity = f(2) * .9;
  for (let i = 0; i < EN; i++) { const ph2 = (t * (.03 + rnd(i, 1) * .04) + rnd(i, 2)) % 1; epos[i * 3] = (rnd(i, 3) - .5) * 18 + Math.sin(t * .4 + i) * .4; epos[i * 3 + 1] = ph2 * 13; epos[i * 3 + 2] = (rnd(i, 4) - .5) * 9; } egeo.attributes.position.needsUpdate = true; emat.opacity = f(4) * .8;
  const sa = t - sT; if (sa < 1.4) { for (let i = 0; i < SN * 3; i += 3) { spos[i] += svel[i] * dt; spos[i + 1] += svel[i + 1] * dt; spos[i + 2] += svel[i + 2] * dt; svel[i + 1] -= sG * dt; } sgeo.attributes.position.needsUpdate = true; } smat.opacity = sa < 1.4 ? f(5) * (1 - sa / 1.4) : 0;
  if (dk > .12 && !root.classList.contains('dk')) root.classList.add('dk');
  // 카메라: 읽는 동안은 옆에서, 끝에서는 캐릭터 뒤로 돌아가 줄 끝을 바라본다
  const shake = f(5) * Math.max(0, 1 - (t - landT) / .3) * .1;
  cam.position.lerpVectors(pK, pJ, e); cam.position.x += Math.sin(t * 71) * shake; cam.position.y += Math.cos(t * 83) * shake + Math.sin(t * .35) * .25 * e; tp.lerpVectors(KL, JL, e); cam.lookAt(tp);
}
// 넓은 화면에서는 장면을 가운데에서 갈라 본문 양옆에 그린다. 끝에서 둘이 합쳐진다
const gapNow = () => wide ? GAP * (1 - ease(rvS)) : 0;
function toScreen(p) { cam.setViewOffset(CW, CH, 0, 0, CW, CH); cam.updateMatrixWorld(); pv.set(p[0], p[1], p[2]).project(cam); let x = (pv.x * .5 + .5) * CW - PAD; const y = (-pv.y * .5 + .5) * CH - PAD, gp = gapNow(); if (gp > 1) x += (x < W / 2 ? -1 : 1) * gp; return [Math.min(W - 6, Math.max(6, x)), Math.min(Hh - 6, Math.max(58, y))]; }
// 항목에서 장면 속 부품으로 뻗는 선. 닿은 자리에서 그 부품이 생긴다
function pulse(it) { const r = it.el.getBoundingClientRect(); if (!R || r.bottom < 0 || r.top > Hh) return false;
  const [tx, ty] = toScreen(TP[it.s][it.k % TP[it.s].length] || [hx, hy + 1.5, 0]), sx = tx < r.left + r.width / 2 ? r.left : r.right, sy = Math.min(Math.max(Hh * .6, r.top + 10), r.bottom - 10), len = Math.hypot(tx - sx, ty - sy), an = Math.atan2(ty - sy, tx - sx);
  const l = document.createElement('i'); l.className = 'pl'; l.style.cssText = `left:${sx}px;top:${sy}px;width:${len}px`; document.body.append(l); const tr = `rotate(${an}rad)`;
  l.animate([{transform: tr + ' scaleX(0)', opacity: 1}, {transform: tr + ' scaleX(1)', opacity: 1, offset: .5, easing: 'ease-out'}, {transform: tr + ' scaleX(1)', opacity: 0}], {duration: 700, fill: 'forwards'}).onfinish = () => l.remove();
  const d = document.createElement('i'); d.className = 'pd'; d.style.cssText = `left:${tx}px;top:${ty}px`; document.body.append(d);
  d.animate([{transform: 'translate(-50%,-50%) scale(0)', opacity: 0}, {transform: 'translate(-50%,-50%) scale(0)', opacity: 1, offset: .44}, {transform: 'translate(-50%,-50%) scale(1)', opacity: 0}], {duration: 800, fill: 'forwards'}).onfinish = () => d.remove(); return true; }
let K = 0, target = 0, stepT = 0;
function use(it) { const s = it.s; CNT[s]++; P[s] = Math.max(P[s], th(s, CNT[s])); it.el.classList.add('used'); if (CNT[s] >= TOT[s]) gates[s] && gates[s].classList.add('done'); }
function trigger(i) { const it = items[i]; if (pulse(it)) setTimeout(use, 350, it); else use(it); }
function draw() { const gp = gapNow(); R.setScissorTest(false);
  if (gp < 1) { cam.setViewOffset(CW, CH, 0, 0, CW, CH); R.render(scene, cam); return; }
  R.setClearColor(scene.background, 1); R.clear(); R.setScissorTest(true);
  cam.setViewOffset(CW, CH, gp, 0, CW, CH); R.setScissor(0, 0, CW / 2 - gp, CH); R.render(scene, cam);
  cam.setViewOffset(CW, CH, -gp, 0, CW, CH); R.setScissor(CW / 2 + gp, 0, CW / 2 - gp, CH); R.render(scene, cam); }
function loop(ms) { requestAnimationFrame(loop); const t = ms / 1000, rdt = Math.min(.12, t - last), dt = Math.min(.05, rdt); last = t;
  if (K < target && ms - stepT > 130) { stepT = ms; trigger(K++); }
  for (let i = 0; i < 4; i++) { if (i && PS[i - 1] < 1) break; const was = PS[i]; PS[i] = Math.min(P[i], PS[i] + rdt / 1.5); if (was < 1 && PS[i] >= 1) { cv.classList.remove('pop'); void cv.offsetWidth; cv.classList.add('pop'); } }
  rvS += (rv - rvS) * Math.min(1, rdt * 1.8); if (Math.abs(rv - rvS) < .002) rvS = rv;
  const done = rv && PS[3] >= 1; if (done) fin.classList.add('done');
  let cur = -1; PS.forEach((p, i) => { if (p > 0) cur = i; }); if (done && rvS > .6) cur = 4; hud.forEach((li, i) => { li.classList.toggle('on', i === cur); li.classList.toggle('was', i < cur); const n = i < 4 && i === cur ? CNT[i] + '/' + TOT[i] : ''; if (li.dataset.n !== n) li.dataset.n = n; });
  if (!R || document.hidden) return; apply(t, dt); draw(); }
function frame() { const vh = innerHeight;
  const ln = vh * .62; let k = target; while (k < items.length && items[k].at() < ln) k++; target = k;
  rv = reveal.getBoundingClientRect().top < vh * .34 ? 1 : 0; if (rv) { P.fill(1); gates.forEach(g => g.classList.add('done')); }
  const atGate = gates.some(g => { const r = g.getBoundingClientRect(); return r.top < vh * .7 && r.bottom > vh * .45; }), bl = rv || atGate ? 0 : wide ? 1.2 : 5;
  root.style.setProperty('--blur', bl + 'px'); root.style.setProperty('--scr', rv ? 0 : 1);
  const p = Math.min(devicePixelRatio || 1, 2) * (bl >= 4 ? .5 : 1); if (p !== pr) { pr = p; size(); }
  let a = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .5) a = i; }); nav.forEach((n, i) => n.classList.toggle('on', i === a));
  if (!R && rv) fin.classList.add('done'); }
let tick = false; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; frame(); }); } }, {passive: true});
addEventListener('resize', () => { size(); frame(); }); frame(); size(); requestAnimationFrame(loop);
if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) fv.play().catch(() => {}); else fv.pause(); }), {threshold: .35}).observe(stage);
